// Site-management features: media library, homepage/site blocks, listing pages, redirects, per-page SEO, public settings.
import fs from "node:fs"
import path from "node:path"
import { randomBytes } from "node:crypto"
import multer from "multer"
import { query, isDup } from "./db.js"
import { config } from "./config.js"
import { authorize } from "./auth.js"
import { col, fromDb, toDb, parseJson, RESOURCES } from "./resources.js"
import { uuidRe, wrap, ok, fail, pageOf, paging, slugify, one, byId, like, insert, update, log } from "./util.js"

const STATUSES = ["draft", "published", "archived"]

export const DEFS = {
  blocks: { table: "blocks", searchCols: ["title", "subtitle", "type"], order: "type, sort_order, created_at",
    cols: [col("type"), col("title"), col("subtitle"), col("body"), col("image_url", "imageUrl"), col("link_url", "linkUrl"), col("link_label", "linkLabel"),
      col("extra", "extra", "json", {}), col("sort_order", "sortOrder", "int"), col("status"), col("starts_at", "startsAt", "date"), col("ends_at", "endsAt", "date")] },
  listing_pages: { table: "listing_pages", searchCols: ["slug", "title", "h1"], order: "updated_at desc", soft: true,
    cols: [col("slug"), col("title"), col("h1"), col("intro"), col("body"), col("filters", "filters", "json", {}), col("pinned_ids", "pinnedIds", "json", []), col("sort_by", "sortBy"),
      col("max_items", "maxItems", "int"), col("faqs", "faqs", "json", []), col("meta_title"), col("meta_desc"), col("noindex", "noindex", "bool"), col("status")] },
  redirects: { table: "redirects", searchCols: ["from_path", "to_path"], order: "created_at desc",
    cols: [col("from_path", "fromPath"), col("to_path", "toPath"), col("code", "code", "int"), col("is_active", "isActive", "bool"), col("hits", "hits", "int")] },
  page_seo: { table: "page_seo", searchCols: ["path", "title"], order: "path",
    cols: [col("path"), col("title"), col("description"), col("og_image", "ogImage"), col("noindex", "noindex", "bool")] },
}

// ───────── listing pages: pick colleges from filters ─────────
const SORTS = {
  featured: "is_featured desc, nirf_rank is null, nirf_rank asc, name asc",
  rating: "rating desc, review_count desc, name asc",
  nirf: "nirf_rank is null, nirf_rank asc, name asc",
  fees_low: "fees_min is null, fees_min asc, name asc",
  fees_high: "fees_max is null, fees_max desc, name asc",
  placement: "avg_placement is null, avg_placement desc, name asc",
  name: "name asc",
}
const FILTER_KEYS = ["city", "type", "stream", "course", "exam", "minRating", "maxFees", "minPlacement", "nameContains", "featuredOnly"]
export const cleanFilters = (f) => Object.fromEntries(Object.entries(f && typeof f === "object" ? f : {}).filter(([k, v]) => FILTER_KEYS.includes(k) && v !== "" && v != null && v !== false))

export async function resolveListing(page) {
  const f = parseJson(page.filters, {})
  const where = ["status='published'"]; const args = []
  for (const k of ["city", "type", "stream"]) if (f[k]) { where.push(`${k}=?`); args.push(String(f[k])) }
  if (f.course) { where.push("(courses_fees like ? or specializations like ? or stream like ?)"); const s = like(f.course); args.push(s, s, s) }
  if (f.exam) { where.push("entrance_exams like ?"); args.push(like(f.exam)) }
  if (f.nameContains) { where.push("name like ?"); args.push(like(f.nameContains)) }
  if (Number(f.minRating) > 0) { where.push("rating >= ?"); args.push(Number(f.minRating)) }
  if (Number(f.maxFees) > 0) { where.push("fees_min is not null and fees_min <= ?"); args.push(Number(f.maxFees)) }
  if (Number(f.minPlacement) > 0) { where.push("avg_placement >= ?"); args.push(Number(f.minPlacement)) }
  if (f.featuredOnly) where.push("is_featured=1")
  const max = Math.min(Math.max(Number(page.max_items) || 30, 1), 100)
  const pinnedIds = parseJson(page.pinned_ids, []).filter((x) => typeof x === "string" && uuidRe.test(x)).slice(0, max)
  let pinned = []
  if (pinnedIds.length) {
    const { rows } = await query(`select * from colleges where status='published' and id in (${pinnedIds.map(() => "?").join(",")})`, pinnedIds)
    pinned = pinnedIds.map((id) => rows.find((r) => r.id === id)).filter(Boolean)
  }
  const room = max - pinned.length
  let rest = []
  if (room > 0) {
    const ex = pinned.length ? ` and id not in (${pinned.map(() => "?").join(",")})` : ""
    rest = (await query(`select * from colleges where ${where.join(" and ")}${ex} order by ${SORTS[page.sort_by] || SORTS.featured} limit ${room}`, [...args, ...pinned.map((p) => p.id)])).rows
  }
  return [...pinned, ...rest].map((r) => fromDb(RESOURCES.colleges, r))
}

// ───────── uploads ─────────
const MAX_BYTES = 5 * 1024 * 1024
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1, fields: 6 } })
// Trust the file's own bytes, not its name or the browser's claimed type. SVG is refused on purpose (it can carry scripts).
export function sniffImage(b) {
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" }
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" }
  if (b.length > 6 && b.toString("latin1", 0, 4) === "GIF8") return { ext: "gif", mime: "image/gif" }
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" }
  return null
}

export function mountCms(app) {
  const content = authorize("content")
  const pub = (_req, res, next) => { res.set("Cache-Control", "public, max-age=30"); next() }

  // ───────── public ─────────
  app.get("/api/site-settings", pub, wrap(async (_req, res) => {
    const { rows } = await query("select `key`, value from site_settings where is_public=1")
    ok(res, Object.fromEntries(rows.map((r) => [r.key, parseJson(r.value, "")])))
  }))
  app.get("/api/blocks", pub, wrap(async (req, res) => {
    const args = []; let w = "status='published' and (starts_at is null or starts_at <= now(3)) and (ends_at is null or ends_at >= now(3))"
    if (req.query.type) { w += " and type=?"; args.push(String(req.query.type)) }
    const { rows } = await query(`select * from blocks where ${w} order by type, sort_order, created_at limit 200`, args)
    ok(res, rows.map((r) => fromDb(DEFS.blocks, r)))
  }))
  app.get("/api/listing-pages", pub, wrap(async (_req, res) => {
    const { rows } = await query("select slug,title,h1,noindex,updated_at from listing_pages where status='published' order by title")
    ok(res, rows.map((r) => ({ slug: r.slug, title: r.title, h1: r.h1, noindex: !!r.noindex, updatedAt: r.updated_at })))
  }))
  app.get("/api/listing-pages/:slug", pub, wrap(async (req, res) => {
    const p = await one("select * from listing_pages where slug=? and status='published'", [req.params.slug])
    if (!p) return fail(res, 404, "Not found")
    ok(res, { ...fromDb(DEFS.listing_pages, p), colleges: await resolveListing(p) })
  }))
  app.get("/api/redirects", pub, wrap(async (_req, res) => {
    const { rows } = await query("select from_path, to_path, code from redirects where is_active=1 order by from_path limit 5000")
    ok(res, rows.map((r) => ({ from: r.from_path, to: r.to_path, code: r.code })))
  }))
  app.post("/api/redirects/hit", wrap(async (req, res) => {   // the site calls this after it applied a redirect (best effort counter)
    await query("update redirects set hits=hits+1 where from_path=?", [String(req.body?.from || "").slice(0, 400)]).catch(() => {})
    ok(res, null)
  }))
  app.get("/api/page-seo", pub, wrap(async (req, res) => {
    const r = await one("select * from page_seo where path=?", [String(req.query.path || "")])
    ok(res, r ? fromDb(DEFS.page_seo, r) : null)
  }))

  // ───────── admin: generic CRUD for the CMS tables ─────────
  const validate = (name, body, isNew) => {
    if (name === "blocks") { if (isNew && !/^[a-z][a-z0-9_]{1,39}$/.test(body.type || "")) return "Block type is required (lowercase letters, numbers, underscore)" }
    if (name === "listing_pages") { if (isNew && !String(body.title || "").trim()) return "Title is required" }
    if (name === "redirects") {
      for (const k of ["fromPath", "toPath"]) if (k in body || isNew) {
        const v = String(body[k] || "").trim()
        if (k === "fromPath" && !/^\/[^\s?#]*$/.test(v)) return "'From' must be a path starting with / (no domain, query or #)"
        if (k === "toPath" && !(/^\/[^\s]*$/.test(v) || /^https:\/\/[^\s]+$/.test(v))) return "'To' must be a path starting with / or a full https:// URL"
      }
      if (body.fromPath && body.fromPath === body.toPath) return "A redirect cannot point to itself"
      if (body.code != null && ![301, 302, 307, 308].includes(Number(body.code))) return "Code must be 301, 302, 307 or 308"
    }
    if (name === "page_seo" && (isNew || "path" in body) && !/^\/[^\s?#]*$/.test(String(body.path || ""))) return "Path must start with / (no domain, query or #)"
    if (body.status && !STATUSES.includes(body.status)) return "Invalid status"
    return ""
  }
  for (const [name, def] of Object.entries(DEFS)) {
    const base = `/api/admin/${name.replace("_", "-")}`
    const hasStatus = def.cols.some((c) => c.db === "status")
    const shape = (name, body, isNew) => {
      const b = { ...body }
      if (name === "listing_pages") {
        if ("slug" in b) b.slug = slugify(b.slug || b.title || "")
        else if (isNew) b.slug = slugify(b.title || "")
        if ("filters" in b) b.filters = cleanFilters(typeof b.filters === "string" ? parseJson(b.filters, {}) : b.filters)
        if ("sortBy" in b && !SORTS[b.sortBy]) b.sortBy = "featured"
        if ("maxItems" in b) b.maxItems = Math.min(Math.max(Number(b.maxItems) || 30, 1), 100)
      }
      if (name === "redirects") { if ("code" in b) b.code = Number(b.code) || 301; delete b.hits }
      if (name === "blocks" && "sortOrder" in b) b.sortOrder = Number(b.sortOrder) || 0
      return b
    }
    app.get(base, content, wrap(async (req, res) => {
      const { limit, page, offset } = pageOf(req)
      const args = []; let w = "1=1"
      if (hasStatus && req.query.status) { w += " and status=?"; args.push(String(req.query.status)) }
      if (name === "blocks" && req.query.type) { w += " and type=?"; args.push(String(req.query.type)) }
      if (req.query.search) { const s = like(req.query.search); w += " and (" + def.searchCols.map((c) => `${c} like ?`).join(" or ") + ")"; args.push(...def.searchCols.map(() => s)) }
      const total = (await one(`select count(*) n from ${def.table} where ${w}`, args)).n
      const { rows } = await query(`select * from ${def.table} where ${w} order by ${def.order} limit ${limit} offset ${offset}`, args)
      ok(res, rows.map((r) => fromDb(def, r)), paging(total, page, limit))
    }))
    app.get(`${base}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const r = await byId(def.table, req.params.id)
      if (!r) return fail(res, 404, "Not found")
      ok(res, fromDb(def, r))
    }))
    app.post(base, content, wrap(async (req, res) => {
      const body = shape(name, req.body, true)
      const bad = validate(name, body, true)
      if (bad) return fail(res, 400, bad)
      const d = toDb(def, body)
      if (name === "listing_pages") { if (!d.slug) return fail(res, 400, "Slug is required"); d.created_by = req.admin.id }
      try {
        const id = await insert(def.table, d)
        log(req, "create", name, id)
        res.status(201).json({ success: true, data: fromDb(def, await byId(def.table, id)) })
      } catch (e) { if (isDup(e)) return fail(res, 409, "That slug/path already exists"); throw e }
    }))
    app.put(`${base}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const cur = await byId(def.table, req.params.id)
      if (!cur) return fail(res, 404, "Not found")
      const body = shape(name, req.body)
      const bad = validate(name, body, false)
      if (bad) return fail(res, 400, bad)
      const d = toDb(def, body)
      if (name === "listing_pages" && "slug" in d && !d.slug) return fail(res, 400, "Slug is required")
      try {
        await update(def.table, cur.id, d)
        log(req, "update", name, cur.id)
        ok(res, fromDb(def, await byId(def.table, cur.id)))
      } catch (e) { if (isDup(e)) return fail(res, 409, "That slug/path already exists"); throw e }
    }))
    app.delete(`${base}/:id`, content, wrap(async (req, res) => {
      if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
      const r = def.soft
        ? await query(`update ${def.table} set status='archived' where id=?`, [req.params.id])
        : await query(`delete from ${def.table} where id=?`, [req.params.id])
      if (!r.affected) return fail(res, 404, "Not found")
      log(req, def.soft ? "archive" : "delete", name, req.params.id)
      ok(res, null)
    }))
  }
  // Preview which colleges a listing page would show right now (works for drafts too)
  app.get("/api/admin/listing-pages/:id/preview", content, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const p = await byId("listing_pages", req.params.id)
    if (!p) return fail(res, 404, "Not found")
    ok(res, (await resolveListing(p)).map((c) => ({ _id: c._id, name: c.name, city: c.city, rating: c.rating, nirf_rank: c.nirf_rank })))
  }))
  app.post("/api/admin/listing-pages/preview", content, wrap(async (req, res) => {   // preview unsaved filters
    const b = req.body || {}
    const colleges = await resolveListing({ filters: JSON.stringify(cleanFilters(b.filters)), pinned_ids: JSON.stringify(Array.isArray(b.pinnedIds) ? b.pinnedIds : []), sort_by: b.sortBy, max_items: b.maxItems })
    ok(res, colleges.map((c) => ({ _id: c._id, name: c.name, city: c.city, rating: c.rating, nirf_rank: c.nirf_rank })))
  }))

  // ───────── admin: media library ─────────
  app.get("/api/admin/media", content, wrap(async (req, res) => {
    const { limit, page, offset } = pageOf(req, 100)
    const args = []; let w = "1=1"
    if (req.query.folder) { w += " and folder=?"; args.push(String(req.query.folder)) }
    if (req.query.search) { w += " and (original_name like ? or alt like ?)"; const s = like(req.query.search); args.push(s, s) }
    const total = (await one(`select count(*) n from media where ${w}`, args)).n
    const { rows } = await query(`select * from media where ${w} order by created_at desc limit ${limit} offset ${offset}`, args)
    ok(res, rows.map((m) => ({ _id: m.id, url: m.url, name: m.original_name, mime: m.mime, size: m.size_bytes, alt: m.alt, folder: m.folder, createdAt: m.created_at })), paging(total, page, limit))
  }))
  app.post("/api/admin/media", content, (req, res, next) => upload.single("file")(req, res, (err) => {
    if (err) return fail(res, 400, err.code === "LIMIT_FILE_SIZE" ? "Image is larger than 5 MB" : "Upload failed")
    next()
  }), wrap(async (req, res) => {
    const f = req.file
    if (!f) return fail(res, 400, "Choose an image to upload")
    const kind = sniffImage(f.buffer)
    if (!kind) return fail(res, 400, "Only PNG, JPG, WebP or GIF images are allowed")
    const folder = slugify(req.body.folder || "general").slice(0, 40) || "general"
    const dir = path.join(config.uploadDir, "media", folder)
    fs.mkdirSync(dir, { recursive: true })
    const base = slugify(path.parse(f.originalname || "image").name).slice(0, 40) || "image"
    const filename = `${base}-${randomBytes(5).toString("hex")}.${kind.ext}`
    fs.writeFileSync(path.join(dir, filename), f.buffer, { flag: "wx" })
    const url = `/uploads/media/${folder}/${filename}`
    const id = await insert("media", { url, filename, original_name: String(f.originalname || "").slice(0, 255), mime: kind.mime, size_bytes: f.size, alt: String(req.body.alt || "").slice(0, 255), folder, uploaded_by: req.admin.id })
    log(req, "upload", "media", id, filename)
    res.status(201).json({ success: true, data: { _id: id, url, name: f.originalname, mime: kind.mime, size: f.size, alt: req.body.alt || "", folder } })
  }))
  app.patch("/api/admin/media/:id", content, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    if (typeof req.body.alt !== "string") return fail(res, 400, "Nothing to update")
    const n = await update("media", req.params.id, { alt: req.body.alt.slice(0, 255) })
    if (!n && !(await byId("media", req.params.id))) return fail(res, 404, "Not found")
    ok(res, null)
  }))
  app.delete("/api/admin/media/:id", content, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const m = await byId("media", req.params.id)
    if (!m) return fail(res, 404, "Not found")
    const file = path.resolve(config.uploadDir, "." + m.url.replace(/^\/uploads/, ""))
    if (file.startsWith(path.resolve(config.uploadDir) + path.sep)) fs.rmSync(file, { force: true })   // never delete outside the uploads folder
    await query("delete from media where id=?", [m.id])
    log(req, "delete", "media", m.id, m.filename)
    ok(res, null)
  }))
}
