import fs from "node:fs"
import path from "node:path"
import { createApp } from "./mini-express.js"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { query, initDb, isDup } from "./db.js"
import { config } from "./config.js"
import { RESOURCES, SUBMISSIONS, toDb, fromDb, parseJson } from "./resources.js"
import { authorize, issueCookies, clearCookies, adminFromRefresh, loginLimiter, clearTries, hash } from "./auth.js"
import { uuidRe, wrap, ok, fail, pageOf, paging, slugify, one, byId, like, insert, update, log, rateLimit, recalcRating } from "./util.js"
import { fire, leadEntity, startScheduler } from "./automation.js"
import { mountCms } from "./cms.js"
import { mountAdmin } from "./admin.js"
import { bootstrapAdmin } from "./bootstrap.js"
import { contentStatements, collegeBatchStatements, COLLEGE_BATCH } from "./seed-lib.js"

const SUB_SEARCH = { qna: ["question", "asked_by", "college"], reviews: ["comment", "user_name", "college_name", "title"], alumni: ["name", "company", "college_name"] }
const STATUSES = ["draft", "published", "archived"]

// First start only: load starter content once (never again, and never if content already exists), copy starter images,
// and create the first admin when SEED_ADMIN_PASSWORD is set.
async function seedOnFirstStart() {
  const marker = await query("select 1 from site_settings where `key`='_seeded' limit 1")
  if (marker.rows.length) return
  const has = await query("select 1 from colleges limit 1")
  if (!has.rows.length) {
    const statements = contentStatements()
    for (const s of statements) await query(s.sql, s.params)
    console.log(`[seed] first start: ${statements.length} starter statements applied`)
  }
  await query("insert into site_settings (`key`, value, is_public) values ('_seeded', '\"1\"', 0)")
}
// One-time: add newer colleges to a database that was already seeded. A failure must not stop the site from starting.
async function addCollegeBatch() {
  try {
    const done = await query("select 1 from site_settings where `key`=? limit 1", [COLLEGE_BATCH])
    if (done.rows.length) return
    for (const s of collegeBatchStatements()) await query(s.sql, s.params)
    await query("insert into site_settings (`key`, value, is_public) values (?, '\"1\"', 0)", [COLLEGE_BATCH])
    console.log("[seed] new colleges added")
  } catch (e) { console.warn("[seed] could not add new colleges:", e.message) }
}
function copyStarterImages() {
  const bundled = path.resolve(process.cwd(), "seed-uploads")
  if (path.resolve(config.uploadDir) === bundled || !fs.existsSync(bundled)) return
  try { fs.cpSync(bundled, config.uploadDir, { recursive: true, force: false, errorOnExist: false }) } catch (e) { console.warn("[uploads] could not copy starter images:", e.message) }
}

export async function buildApp({ scheduler = false, seed = true } = {}) {
  await initDb()
  fs.mkdirSync(config.uploadDir, { recursive: true })
  if (seed) {
    copyStarterImages()
    await seedOnFirstStart()
    await addCollegeBatch()
    await bootstrapAdmin({ log: console.log, requirePassword: true })
  }
  const app = createApp()
  app.use((req, res, next) => {
    res.set({ "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY" })
    next()
  })

  // CSRF guard for cookie auth: a state-changing browser request must come from this site itself or an allowed origin.
  app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next()
    const o = req.get("origin")
    if (o) {
      let own = false
      try { own = new URL(o).host === (req.get("x-forwarded-host") || req.get("host")) } catch { /* malformed origin */ }
      if (!own && !config.origins.includes(o)) return fail(res, 403, "Origin not allowed")
    }
    next()
  })

  app.get("/api/v1/health", wrap(async (_req, res) => {
    await query("select 1")
    res.json({ success: true, status: "ok" })
  }))

  // ───────── auth ─────────
  const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(200) })
  const me = (a) => ({ id: a.id, email: a.email, name: a.name, role: a.role })
  app.post("/api/v1/auth/login", loginLimiter, wrap(async (req, res) => {
    const p = loginSchema.safeParse(req.body)
    if (!p.success) return fail(res, 400, "Email and password required")
    const a = await one("select * from admins where email=?", [p.data.email])
    // compare even when the user is missing so timing doesn't reveal which emails exist
    const good = await bcrypt.compare(p.data.password, a?.password_hash || "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali")
    if (!a || !a.is_active || !good) return fail(res, 401, "Invalid email or password")
    clearTries(req)
    await query("update admins set last_login_at=now(3) where id=?", [a.id])
    issueCookies(res, a)
    ok(res, me(a))
  }))
  app.post("/api/v1/auth/refresh", wrap(async (req, res) => {
    const a = await adminFromRefresh(req)
    if (!a) { clearCookies(res); return fail(res, 401, "Session expired") }
    issueCookies(res, a)
    ok(res, me(a))
  }))
  app.post("/api/v1/auth/logout", wrap(async (req, res) => {
    const a = await adminFromRefresh(req)
    if (a) await query("update admins set token_version=token_version+1 where id=?", [a.id])   // revokes every session
    clearCookies(res)
    ok(res, null)
  }))
  app.get("/api/v1/auth/me", authorize("content"), (req, res) => ok(res, req.admin))
  app.get("/api/v1/auth/whoami", authorize("any"), (req, res) => ok(res, me(req.admin)))   // every role, including counsellors
  app.post("/api/v1/auth/password", authorize("any"), wrap(async (req, res) => {
    const p = z.object({ current: z.string().min(1).max(200), next: z.string().min(10, "Use at least 10 characters").max(200) }).safeParse(req.body)
    if (!p.success) return fail(res, 400, p.error.issues[0]?.message || "Invalid input")
    const a = await byId("admins", req.admin.id)
    if (!(await bcrypt.compare(p.data.current, a.password_hash))) return fail(res, 400, "Current password is wrong")
    await query("update admins set password_hash=?, token_version=token_version+1 where id=?", [await hash(p.data.next), a.id])
    const fresh = await byId("admins", a.id)
    issueCookies(res, fresh)   // keep this session, revoke all others
    log(req, "password", "admins", a.id)
    ok(res, null)
  }))

  // ───────── public content ─────────
  const pub = (_req, res, next) => { res.set("Cache-Control", "public, max-age=30"); next() }
  for (const [name, def] of Object.entries(RESOURCES)) {
    app.get(`/api/v1/${name}`, pub, wrap(async (req, res) => {
      const { limit, page, offset } = pageOf(req)
      const where = [`${def.statusCol} = ?`]; const args = [def.publicStatus]
      if (req.query.search) { const s = like(req.query.search); where.push("(" + def.searchCols.map((c) => `${c} like ?`).join(" or ") + ")"); args.push(...def.searchCols.map(() => s)) }
      for (const f of ["city", "stream", "type", "category", "level"]) {
        if (req.query[f] && def.cols.some((c) => c.db === f)) { where.push(`${f} = ?`); args.push(String(req.query[f])) }
      }
      if (name === "colleges" && req.query.featured === "true") where.push("is_featured = 1")
      const w = where.join(" and ")
      const total = (await one(`select count(*) n from ${def.table} where ${w}`, args)).n
      const { rows } = await query(`select * from ${def.table} where ${w} order by ${def.orderPublic} limit ${limit} offset ${offset}`, args)
      ok(res, rows.map((r) => fromDb(def, r)), paging(total, page, limit))
    }))
    app.get(`/api/v1/${name}/:key`, pub, wrap(async (req, res) => {
      const k = req.params.key
      const isId = uuidRe.test(k)
      let r = await one(`select * from ${def.table} where ${isId ? "id" : "slug"}=? and ${def.statusCol}=?`, [k, def.publicStatus])
      if (!r && !isId) {
        // renamed slug → tell the site where it lives now
        const h = await one(`select r.slug from slug_history s join ${def.table} r on r.id=s.entity_id where s.entity=? and s.old_slug=? and r.${def.statusCol}=?`, [def.slugHistory, k, def.publicStatus])
        if (h) return res.status(301).json({ success: false, redirect: h.slug })
      }
      if (!r) return fail(res, 404, "Not found")
      if (name === "blogs") query("update blogs set views=views+1 where id=?", [r.id]).catch(() => {})
      ok(res, fromDb(def, r))
    }))
  }

  // ───────── public submissions (moderated) ─────────
  const submitLimit = rateLimit(15, 60 * 60e3, "submit")
  for (const [name, def] of Object.entries(SUBMISSIONS)) {
    app.get(`/api/v1/${name}`, pub, wrap(async (req, res) => {
      const { limit, page, offset } = pageOf(req)
      const where = ["approval='approved'"]; const args = []
      if (req.query.collegeSlug && def.cols.some((c) => c.db === "college_slug")) { where.push("college_slug=?"); args.push(String(req.query.collegeSlug)) }
      const w = where.join(" and ")
      const total = (await one(`select count(*) n from ${def.table} where ${w}`, args)).n
      const { rows } = await query(`select * from ${def.table} where ${w} order by created_at desc limit ${limit} offset ${offset}`, args)
      const data = rows.map((r) => fromDb(def, r))
      const extra = paging(total, page, limit)
      if (name === "reviews") { extra.reviews = data; extra.avg = data.length ? +(data.reduce((s, r) => s + r.rating, 0) / data.length).toFixed(1) : 0 }
      ok(res, data, extra)
    }))
    app.post(`/api/v1/${name}`, submitLimit, wrap(async (req, res) => {
      const thanks = () => res.status(201).json({ success: true, message: "Thanks! It will appear after review." })   // never echo the stored row
      if (req.body?.hp) return thanks()   // honeypot field: real visitors never fill it
      const p = def.publicWrite.safeParse(req.body)
      if (!p.success) return fail(res, 400, p.error.issues[0]?.message || "Invalid input")
      const body = { ...p.data }
      if (name === "reviews") {
        const c = await one("select id,name,slug from colleges where slug=? and status='published'", [body.collegeSlug])
        if (!c) return fail(res, 404, "College not found")
        body.collegeId = c.id; body.collegeName = c.name
      }
      const id = await insert(def.table, toDb(def, body))
      const row = await byId(def.table, id)
      fire(`${name === "reviews" ? "review" : name}.submitted`, { ...fromDb(def, row, { includePrivate: true }), id, name: row.user_name || row.asked_by || row.name || "" })
      thanks()
    }))
  }

  // ───────── leads (public form) ─────────
  const leadSchema = z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().transform((s) => s.replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "")).refine((s) => /^[6-9]\d{9}$/.test(s), "Enter a valid 10-digit mobile number"),
    email: z.string().trim().email().max(120).optional().or(z.literal("")).default(""),
    course: z.string().trim().max(120).optional().default(""),
    college: z.string().trim().max(160).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
    stream: z.string().trim().max(80).optional().default(""),
    examType: z.string().trim().max(60).optional().default(""),
    examScore: z.string().trim().max(60).optional().default(""),
    source: z.string().trim().max(80).optional().default("website"),
    pageUrl: z.string().trim().max(500).optional().default(""),
    utmSource: z.string().trim().max(120).optional().default(""),
    utmMedium: z.string().trim().max(120).optional().default(""),
    utmCampaign: z.string().trim().max(160).optional().default(""),
    message: z.string().trim().max(1000).optional().default(""),
  })
  const leadLimit = rateLimit(20, 60 * 60e3, "lead")
  app.post("/api/v1/leads", leadLimit, wrap(async (req, res) => {
    const thanks = async () => {
      const t = await one("select value from site_settings where `key`='lead_thanks_message'")
      res.status(201).json({ success: true, message: (t && parseJson(t.value, "")) || "Thanks! Our counsellor will call you shortly." })
    }
    if (req.body?.hp) return thanks()   // honeypot
    // The website form sends a few fields under other names; map them onto the columns we store.
    const b = req.body && typeof req.body === "object" ? { ...req.body } : {}
    const str = (v) => (typeof v === "string" ? v : "")
    b.college = str(b.college) || str(b.collegeInterest)
    b.pageUrl = str(b.pageUrl) || str(b.sourceUrl)
    b.utmSource = str(b.utmSource) || str(b.utm_source); b.utmMedium = str(b.utmMedium) || str(b.utm_medium); b.utmCampaign = str(b.utmCampaign) || str(b.utm_campaign)
    const extras = [b.careerGoal && str(b.careerGoal).slice(0, 200), b.preferredContact && `Contact via: ${str(b.preferredContact)}`, b.preferredTime && `Best time: ${str(b.preferredTime)}`].filter(Boolean)
    b.message = [str(b.message), extras.join(" · ")].filter(Boolean).join("\n").slice(0, 1000)
    for (const k of ["stream", "examType", "examScore", "course", "city", "source"]) b[k] = str(b[k])
    const p = leadSchema.safeParse(b)
    if (!p.success) return fail(res, 400, p.error.issues[0]?.message || "Invalid input")
    const l = p.data
    const cols = { name: l.name, phone: l.phone, email: l.email, course: l.course, college: l.college, city: l.city, stream: l.stream, exam_type: l.examType, exam_score: l.examScore,
      source: l.source, page_url: l.pageUrl, utm_source: l.utmSource, utm_medium: l.utmMedium, utm_campaign: l.utmCampaign, message: l.message }
    // One lead per phone: repeat enquiries merge into the existing row instead of creating duplicates.
    const merge = async (existing) => {
      const keep = (k) => (cols[k] !== "" ? cols[k] : existing[k])
      await query("update leads set submissions=submissions+1, last_submitted_at=now(3), email=?, course=?, college=?, stream=?, exam_type=?, exam_score=?, message=? where id=?",
        [keep("email"), keep("course"), keep("college"), keep("stream"), keep("exam_type"), keep("exam_score"), keep("message"), existing.id])
      await query("insert into lead_events(lead_id,kind,text) values(?,?,?)", [existing.id, "repeat", `Enquired again from ${cols.source}${cols.page_url ? ` (${cols.page_url})` : ""}`.slice(0, 1000)])
      fire("lead.repeat", { ...leadEntity({ ...existing, ...cols, status: existing.status }), id: existing.id })
    }
    const existing = await one("select * from leads where phone=?", [l.phone])
    if (existing) await merge(existing)
    else {
      let id
      try { id = await insert("leads", cols) } catch (e) {
        if (!isDup(e)) throw e
        await merge(await one("select * from leads where phone=?", [l.phone]))   // lost a race with a simultaneous submit
      }
      if (id) {
        await query("insert into lead_events(lead_id,kind,text) values(?,?,?)", [id, "created", `Lead received from ${cols.source}`])
        fire("lead.created", leadEntity(await byId("leads", id)))
      }
    }
    // Same response either way, so the endpoint can't be used to check whether a phone number is already registered.
    await thanks()
  }))

  // ───────── admin: content CRUD (colleges, courses, exams, blogs) ─────────
  const content = authorize("content")
  const saveErr = (res, e) => { if (isDup(e)) return fail(res, 409, "That slug is already used"); throw e }
  for (const [name, def] of Object.entries(RESOURCES)) {
    app.get(`/api/v1/admin/${name}`, content, wrap(async (req, res) => {
      const { limit, page, offset } = pageOf(req)
      const args = []; let w = "1=1"
      if (req.query.status) { args.push(String(req.query.status)); w += ` and ${def.statusCol}=?` }
      if (req.query.search) { const s = like(req.query.search); w += " and (" + def.searchCols.map((c) => `${c} like ?`).join(" or ") + ")"; args.push(...def.searchCols.map(() => s)) }
      const total = (await one(`select count(*) n from ${def.table} where ${w}`, args)).n
      const { rows } = await query(`select * from ${def.table} where ${w} order by updated_at desc limit ${limit} offset ${offset}`, args)
      ok(res, rows.map((r) => fromDb(def, r)), paging(total, page, limit))
    }))
    app.get(`/api/v1/admin/${name}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const r = await byId(def.table, req.params.id)
      if (!r) return fail(res, 404, "Not found")
      ok(res, fromDb(def, r))
    }))
    app.post(`/api/v1/admin/${name}`, content, wrap(async (req, res) => {
      const body = { ...req.body }
      const title = body.name || body.title
      if (!title) return fail(res, 400, "Name is required")
      body.slug = slugify(body.slug || title)
      if (!body.slug) return fail(res, 400, "Slug is required")
      if (!body.status) body.status = "draft"
      if (!STATUSES.includes(body.status)) return fail(res, 400, "Invalid status")
      if (name === "colleges") {   // the same college under another slug splits its ranking
        const key = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "")
        const { rows } = await query("select slug, name from colleges where lower(city)=lower(?) and status<>'archived'", [String(body.city || "")])
        const twin = rows.find((r) => key(r.name) === key(title))
        if (twin) return fail(res, 409, `${twin.name} already exists in this city (/colleges/${twin.slug}). Edit that record instead.`)
      }
      const d = toDb(def, body); d.created_by = req.admin.id
      if (name === "blogs" && d.status === "published" && !d.published_at) d.published_at = new Date()
      try {
        const id = await insert(def.table, d)
        log(req, "create", name, id, title)
        res.status(201).json({ success: true, data: fromDb(def, await byId(def.table, id)) })
      } catch (e) { saveErr(res, e) }
    }))
    app.put(`/api/v1/admin/${name}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const cur = await byId(def.table, req.params.id)
      if (!cur) return fail(res, 404, "Not found")
      const body = { ...req.body }
      if (body.slug !== undefined) body.slug = slugify(body.slug)
      if (body.slug === "") return fail(res, 400, "Slug is required")
      if (body.status && !STATUSES.includes(body.status)) return fail(res, 400, "Invalid status")
      const d = toDb(def, body)
      if (def.dataCol) d[def.dataCol] = JSON.stringify({ ...parseJson(cur[def.dataCol], {}), ...parseJson(d[def.dataCol], {}) })
      if (name === "blogs" && d.status === "published" && !cur.published_at) d.published_at = new Date()
      if (d.status === "published") d.publish_at = null   // published now: a leftover schedule would be meaningless
      try {
        await update(def.table, cur.id, d)
        if (d.slug && d.slug.toLowerCase() !== cur.slug.toLowerCase())
          await query("insert ignore into slug_history(entity,entity_id,old_slug) values(?,?,?)", [def.slugHistory, cur.id, cur.slug])
        log(req, "update", name, cur.id, cur.name || cur.title)
        ok(res, fromDb(def, await byId(def.table, cur.id)))
      } catch (e) { saveErr(res, e) }
    }))
    app.delete(`/api/v1/admin/${name}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      // soft delete: archived rows disappear from the site but can be restored
      const r = await query(`update ${def.table} set ${def.statusCol}='archived' where id=?`, [req.params.id])
      if (!r.affected) return fail(res, 404, "Not found")
      log(req, "archive", name, req.params.id)
      ok(res, null)
    }))
  }

  // ───────── admin: moderation (+ admins can add or fix entries themselves) ─────────
  const moderate = authorize("moderate")
  for (const [name, def] of Object.entries(SUBMISSIONS)) {
    app.get(`/api/v1/admin/${name}`, moderate, wrap(async (req, res) => {
      const { limit, page, offset } = pageOf(req)
      const args = []; let w = "1=1"
      if (req.query.approval) { w += " and approval=?"; args.push(String(req.query.approval)) }
      if (req.query.collegeSlug && def.cols.some((c) => c.db === "college_slug")) { w += " and college_slug=?"; args.push(String(req.query.collegeSlug)) }
      if (req.query.search) { const s = like(req.query.search); w += " and (" + SUB_SEARCH[name].map((c) => `${c} like ?`).join(" or ") + ")"; args.push(...SUB_SEARCH[name].map(() => s)) }
      const total = (await one(`select count(*) n from ${def.table} where ${w}`, args)).n
      const { rows } = await query(`select * from ${def.table} where ${w} order by created_at desc limit ${limit} offset ${offset}`, args)
      ok(res, rows.map((r) => fromDb(def, r, { includePrivate: true })), paging(total, page, limit))
    }))
    // Admin-created entries (real testimonials/Q&A you collected elsewhere). Approved straight away.
    app.post(`/api/v1/admin/${name}`, moderate, wrap(async (req, res) => {
      const body = { ...req.body }
      if (name === "reviews") {
        const rating = Number(body.rating)
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail(res, 400, "Rating must be 1 to 5")
        const c = await one("select id,name,slug from colleges where slug=?", [slugify(body.collegeSlug || "")])
        if (!c) return fail(res, 400, "Choose an existing college slug")
        body.collegeId = c.id; body.collegeName = c.name; body.collegeSlug = c.slug
        if (!String(body.comment || "").trim()) return fail(res, 400, "Review text is required")
      }
      if (name === "qna" && !String(body.question || "").trim()) return fail(res, 400, "Question is required")
      if (name === "alumni" && !String(body.name || "").trim()) return fail(res, 400, "Name is required")
      const d = toDb(def, body)
      d.approval = ["pending", "approved", "rejected"].includes(body.approvalStatus) ? body.approvalStatus : "approved"
      const id = await insert(def.table, d)
      if (name === "reviews") await recalcRating(d.college_id)
      log(req, "create", name, id)
      res.status(201).json({ success: true, data: fromDb(def, await byId(def.table, id), { includePrivate: true }) })
    }))
    app.put(`/api/v1/admin/${name}/:id`, moderate, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const cur = await byId(def.table, req.params.id)
      if (!cur) return fail(res, 404, "Not found")
      const body = { ...req.body }
      if (name === "reviews" && body.rating !== undefined) {
        const rating = Number(body.rating)
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail(res, 400, "Rating must be 1 to 5")
      }
      const d = toDb(def, body)
      delete d.college_id; delete d.college_name; delete d.college_slug
      if (name === "reviews") { delete d.college_slug }
      if (["pending", "approved", "rejected"].includes(body.approvalStatus)) d.approval = body.approvalStatus
      await update(def.table, cur.id, d)
      if (name === "reviews") await recalcRating(cur.college_id)
      log(req, "update", name, cur.id)
      ok(res, fromDb(def, await byId(def.table, cur.id), { includePrivate: true }))
    }))
    app.patch(`/api/v1/admin/${name}/:id`, moderate, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const d = {}
      if (req.body.approvalStatus) {
        if (!["pending", "approved", "rejected"].includes(req.body.approvalStatus)) return fail(res, 400, "Invalid status")
        d.approval = req.body.approvalStatus
      }
      if (name === "qna" && typeof req.body.answer === "string") {
        d.answer = req.body.answer.slice(0, 4000); d.answered_at = new Date(); d.answered_by = req.admin.name || req.admin.email
      }
      if (!Object.keys(d).length) return fail(res, 400, "Nothing to update")
      const cur = await byId(def.table, req.params.id)
      if (!cur) return fail(res, 404, "Not found")
      await update(def.table, cur.id, d)
      if (name === "reviews") await recalcRating(cur.college_id)
      log(req, "moderate", name, cur.id, d.approval || "answer")
      ok(res, fromDb(def, await byId(def.table, cur.id), { includePrivate: true }))
    }))
    app.post(`/api/v1/admin/${name}/bulk`, moderate, wrap(async (req, res) => {
      const ids = Array.isArray(req.body.ids) ? req.body.ids.filter((x) => uuidRe.test(x)).slice(0, 200) : []
      if (!ids.length || !["approved", "rejected", "pending"].includes(req.body.approvalStatus)) return fail(res, 400, "Choose items and a status")
      if (name === "qna" && req.body.approvalStatus === "approved") {
        const empty = await one(`select count(*) n from qna where id in (${ids.map(() => "?").join(",")}) and (answer is null or answer='')`, ids)
        if (empty.n) return fail(res, 400, "Some questions have no answer yet. Answer them before approving.")
      }
      await query(`update ${def.table} set approval=? where id in (${ids.map(() => "?").join(",")})`, [req.body.approvalStatus, ...ids])
      if (name === "reviews") for (const r of (await query(`select distinct college_id from reviews where id in (${ids.map(() => "?").join(",")})`, ids)).rows) await recalcRating(r.college_id)
      log(req, "bulk-moderate", name, "", `${ids.length} → ${req.body.approvalStatus}`)
      ok(res, { updated: ids.length })
    }))
    app.delete(`/api/v1/admin/${name}/:id`, moderate, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const cur = await byId(def.table, req.params.id)
      await query(`delete from ${def.table} where id=?`, [req.params.id])
      if (name === "reviews" && cur) await recalcRating(cur.college_id)   // removing a review changes the college's rating
      log(req, "delete", name, req.params.id)
      ok(res, null)
    }))
  }

  mountCms(app)
  mountAdmin(app)

  if (scheduler) startScheduler()
  return app
}
