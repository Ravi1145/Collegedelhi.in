// Admin-only routes: leads CRM, team, settings, automations, dashboard, activity, SEO plan, backup.
import { z } from "zod"
import { query, isDup } from "./db.js"
import { authorize, hash } from "./auth.js"
import { col, fromDb, toDb, parseJson } from "./resources.js"
import { EVENTS, ACTIONS, OPS, smtpConfigured, sendMail, runAutomation, assertPublicUrl } from "./automation.js"
import { SETTING_DEFS, SETTING_KEYS } from "./settings.js"
import { uuidRe, wrap, ok, fail, pageOf, paging, one, byId, like, insert, update, log, istDayStart } from "./util.js"

const LEAD_STATUSES = ["new", "contacted", "interested", "applied", "enrolled", "lost"]
const AUTOMATION = {
  table: "automations",
  cols: [col("name"), col("event"), col("conditions", "conditions", "json", []), col("action"), col("config", "config", "json", {}), col("is_enabled", "isEnabled", "bool"),
    col("run_count", "runCount", "int"), col("last_run_at", "lastRunAt", "date")],
}
const csvCell = (v) => {
  let s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s   // stop spreadsheet formula injection from lead-supplied text
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const phoneOk = (p) => /^[6-9]\d{9}$/.test(p)
const normPhone = (s) => String(s || "").replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "")
const parseDay = (s, endOfDay) => {   // "YYYY-MM-DD" in IST → UTC Date
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return null
  const d = new Date(`${s}T00:00:00+05:30`)
  return Number.isNaN(d.getTime()) ? null : endOfDay ? new Date(d.getTime() + 864e5) : d
}

export function mountAdmin(app) {
  const leadsAuth = authorize("leads")
  const adminsAuth = authorize("admins")
  const settingsAuth = authorize("settings")
  const autoAuth = authorize("automation")

  // ───────── leads CRM ─────────
  const leadOut = (r) => ({ _id: r.id, name: r.name, phone: r.phone, email: r.email, course: r.course, college: r.college, city: r.city, stream: r.stream,
    examType: r.exam_type, examScore: r.exam_score, source: r.source, pageUrl: r.page_url, utmSource: r.utm_source, utmMedium: r.utm_medium, utmCampaign: r.utm_campaign,
    message: r.message, status: r.status, assignedTo: r.assigned_to, assignedName: r.assigned_name || "", followUpAt: r.follow_up_at, notes: r.notes || "",
    submissions: r.submissions, createdAt: r.created_at, lastSubmittedAt: r.last_submitted_at })
  const LEAD_SELECT = "select l.*, a.name as assigned_name from leads l left join admins a on a.id=l.assigned_to"

  function leadFilter(req) {
    const args = []; const w = ["1=1"]
    const q = req.query
    if (q.status && LEAD_STATUSES.includes(q.status)) { w.push("l.status=?"); args.push(q.status) }
    if (q.source) { w.push("l.source=?"); args.push(String(q.source)) }
    if (q.course) { w.push("l.course like ?"); args.push(like(q.course)) }
    if (q.assignedTo === "unassigned") w.push("l.assigned_to is null")
    else if (q.assignedTo === "mine") { w.push("l.assigned_to=?"); args.push(req.admin.id) }
    else if (q.assignedTo && uuidRe.test(q.assignedTo)) { w.push("l.assigned_to=?"); args.push(q.assignedTo) }
    if (q.followUp === "due") { w.push("l.follow_up_at is not null and l.follow_up_at <= now(3) and l.status not in ('enrolled','lost')") }
    const from = parseDay(q.from), to = parseDay(q.to, true)
    if (from) { w.push("l.created_at >= ?"); args.push(from) }
    if (to) { w.push("l.created_at < ?"); args.push(to) }
    if (q.search) { const s = like(q.search); w.push("(l.name like ? or l.phone like ? or l.email like ? or l.college like ?)"); args.push(s, s, s, s) }
    return { where: w.join(" and "), args }
  }

  app.get("/api/v1/admin/leads", leadsAuth, wrap(async (req, res) => {
    const { limit, page, offset } = pageOf(req)
    const { where, args } = leadFilter(req)
    const total = (await one(`select count(*) n from leads l where ${where}`, args)).n
    const { rows } = await query(`${LEAD_SELECT} where ${where} order by l.last_submitted_at desc limit ${limit} offset ${offset}`, args)
    ok(res, rows.map(leadOut), paging(total, page, limit))
  }))
  app.get("/api/v1/admin/leads/export.csv", leadsAuth, wrap(async (req, res) => {
    const { where, args } = leadFilter(req)
    const { rows } = await query(`${LEAD_SELECT} where ${where} order by l.created_at desc limit 10000`, args)
    const head = ["Received", "Name", "Phone", "Email", "Course", "College", "City", "Stream", "Exam", "Score", "Source", "Page", "UTM source", "UTM medium", "UTM campaign", "Status", "Assigned to", "Follow-up", "Times submitted", "Message", "Notes"]
    const lines = [head.join(",")].concat(rows.map((r) => [r.created_at, r.name, r.phone, r.email, r.course, r.college, r.city, r.stream, r.exam_type, r.exam_score, r.source, r.page_url,
      r.utm_source, r.utm_medium, r.utm_campaign, r.status, r.assigned_name, r.follow_up_at, r.submissions, r.message, r.notes].map(csvCell).join(",")))
    log(req, "export", "leads", "", `${rows.length} rows`)
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"` })
    res.send("﻿" + lines.join("\r\n"))
  }))
  app.get("/api/v1/admin/leads/:id", leadsAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const r = await one(`${LEAD_SELECT} where l.id=?`, [req.params.id])
    if (!r) return fail(res, 404, "Not found")
    const ev = (await query("select e.*, a.name as admin_name from lead_events e left join admins a on a.id=e.admin_id where e.lead_id=? order by e.created_at desc, e.id desc limit 100", [r.id])).rows
    ok(res, { ...leadOut(r), events: ev.map((e) => ({ id: e.id, kind: e.kind, text: e.text, by: e.admin_name || "", at: e.created_at })) })
  }))
  app.post("/api/v1/admin/leads", leadsAuth, wrap(async (req, res) => {
    const b = req.body || {}
    const name = String(b.name || "").trim(); const phone = normPhone(b.phone)
    if (name.length < 2) return fail(res, 400, "Name is required")
    if (!phoneOk(phone)) return fail(res, 400, "Enter a valid 10-digit mobile number")
    if (b.email && !z.string().email().safeParse(b.email).success) return fail(res, 400, "Email is not valid")
    const dup = await one("select id from leads where phone=?", [phone])
    if (dup) return res.status(409).json({ success: false, message: "A lead with this phone number already exists", id: dup.id })
    const id = await insert("leads", { name: name.slice(0, 120), phone, email: String(b.email || "").slice(0, 190), course: String(b.course || "").slice(0, 160), college: String(b.college || "").slice(0, 255),
      city: String(b.city || "").slice(0, 80), source: String(b.source || "manual").slice(0, 80), message: String(b.message || "").slice(0, 2000), assigned_to: req.admin.role === "counsellor" ? req.admin.id : null })
    await query("insert into lead_events(lead_id,admin_id,kind,text) values(?,?,?,?)", [id, req.admin.id, "created", "Added manually"])
    log(req, "create", "leads", id)
    res.status(201).json({ success: true, data: leadOut(await one(`${LEAD_SELECT} where l.id=?`, [id])) })
  }))

  async function applyLeadPatch(req, id, b) {
    const cur = await byId("leads", id)
    if (!cur) return { code: 404, message: "Not found" }
    const d = {}; const events = []
    if (b.status !== undefined) {
      if (!LEAD_STATUSES.includes(b.status)) return { code: 400, message: "Invalid status" }
      if (b.status !== cur.status) { d.status = b.status; events.push(["status", `Status ${cur.status} → ${b.status}`]); if (b.status !== "new") d.last_contacted_at = new Date() }
    }
    if (typeof b.notes === "string" && b.notes !== (cur.notes || "")) { d.notes = b.notes.slice(0, 8000); events.push(["note", "Notes updated"]) }
    if (b.assignedTo !== undefined) {
      if (b.assignedTo === null || b.assignedTo === "") { if (cur.assigned_to) { d.assigned_to = null; events.push(["assigned", "Unassigned"]) } }
      else {
        const a = uuidRe.test(b.assignedTo) ? await one("select id,name from admins where id=? and is_active=1", [b.assignedTo]) : null
        if (!a) return { code: 400, message: "Choose an active team member" }
        if (a.id !== cur.assigned_to) { d.assigned_to = a.id; events.push(["assigned", `Assigned to ${a.name}`]) }
      }
    }
    if (b.followUpAt !== undefined) {
      if (b.followUpAt === null || b.followUpAt === "") { if (cur.follow_up_at) { d.follow_up_at = null; d.follow_up_sent = 0; events.push(["followup", "Follow-up cleared"]) } }
      else {
        const t = new Date(b.followUpAt)
        if (Number.isNaN(t.getTime())) return { code: 400, message: "Follow-up date is not valid" }
        d.follow_up_at = t; d.follow_up_sent = 0; events.push(["followup", `Follow-up set for ${t.toISOString()}`])
      }
    }
    for (const [k, col2, max] of [["name", "name", 120], ["email", "email", 190], ["course", "course", 160], ["college", "college", 255], ["city", "city", 80]]) {
      if (typeof b[k] === "string" && b[k] !== cur[col2]) {
        if (k === "email" && b[k] && !z.string().email().safeParse(b[k]).success) return { code: 400, message: "Email is not valid" }
        if (k === "name" && b[k].trim().length < 2) return { code: 400, message: "Name is required" }
        d[col2] = b[k].trim().slice(0, max)
      }
    }
    if (!Object.keys(d).length) return { code: 200, id }
    await update("leads", id, d)
    for (const [kind, text] of events) await query("insert into lead_events(lead_id,admin_id,kind,text) values(?,?,?,?)", [id, req.admin.id, kind, text.slice(0, 1000)])
    return { code: 200, id }
  }
  app.patch("/api/v1/admin/leads/:id", leadsAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const r = await applyLeadPatch(req, req.params.id, req.body || {})
    if (r.code !== 200) return fail(res, r.code, r.message)
    ok(res, null)
  }))
  app.post("/api/v1/admin/leads-bulk", leadsAuth, wrap(async (req, res) => {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.filter((x) => uuidRe.test(x)).slice(0, 200) : []
    if (!ids.length) return fail(res, 400, "Select at least one lead")
    const patch = {}
    if (req.body.status !== undefined) patch.status = req.body.status
    if (req.body.assignedTo !== undefined) patch.assignedTo = req.body.assignedTo
    if (!Object.keys(patch).length) return fail(res, 400, "Choose a status or a team member")
    let n = 0
    for (const id of ids) { const r = await applyLeadPatch(req, id, patch); if (r.code === 400) return fail(res, 400, r.message); if (r.code === 200) n++ }
    log(req, "bulk-update", "leads", "", `${n} leads`)
    ok(res, { updated: n })
  }))
  app.delete("/api/v1/admin/leads/:id", adminsAuth, wrap(async (req, res) => {   // permanent: super admins only
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    await query("delete from lead_events where lead_id=?", [req.params.id])
    const r = await query("delete from leads where id=?", [req.params.id])
    if (!r.affected) return fail(res, 404, "Not found")
    log(req, "delete", "leads", req.params.id)
    ok(res, null)
  }))
  // team members a lead can be assigned to (names only; any role that handles leads)
  app.get("/api/v1/admin/team", leadsAuth, wrap(async (_req, res) => {
    const { rows } = await query("select id,name,email,role from admins where is_active=1 order by name")
    ok(res, rows.map((r) => ({ id: r.id, name: r.name || r.email, role: r.role })))
  }))

  // ───────── team (admin users) ─────────
  const userOut = (r) => ({ id: r.id, email: r.email, name: r.name, role: r.role, isActive: !!r.is_active, lastLoginAt: r.last_login_at, createdAt: r.created_at })
  const ROLES = ["super_admin", "editor", "counsellor"]
  async function otherActiveSupers(excludeId) { return (await one("select count(*) n from admins where role='super_admin' and is_active=1 and id<>?", [excludeId])).n }
  app.get("/api/v1/admin/users", adminsAuth, wrap(async (_req, res) => {
    const { rows } = await query("select * from admins order by created_at")
    ok(res, rows.map(userOut))
  }))
  app.post("/api/v1/admin/users", adminsAuth, wrap(async (req, res) => {
    const p = z.object({ email: z.string().trim().email().max(190), name: z.string().trim().max(120).default(""), role: z.enum(ROLES), password: z.string().min(10, "Use at least 10 characters").max(200) }).safeParse(req.body)
    if (!p.success) return fail(res, 400, p.error.issues[0]?.message || "Invalid input")
    try {
      const id = await insert("admins", { email: p.data.email.toLowerCase(), name: p.data.name, role: p.data.role, password_hash: await hash(p.data.password) })
      log(req, "create", "admins", id, p.data.role)
      res.status(201).json({ success: true, data: userOut(await byId("admins", id)) })
    } catch (e) { if (isDup(e)) return fail(res, 409, "That email already has an account"); throw e }
  }))
  app.patch("/api/v1/admin/users/:id", adminsAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const cur = await byId("admins", req.params.id)
    if (!cur) return fail(res, 404, "Not found")
    const b = req.body || {}; const d = {}
    if (typeof b.name === "string") d.name = b.name.trim().slice(0, 120)
    if (b.role !== undefined) { if (!ROLES.includes(b.role)) return fail(res, 400, "Invalid role"); d.role = b.role }
    if (b.isActive !== undefined) d.is_active = b.isActive ? 1 : 0
    const losesSuper = cur.role === "super_admin" && cur.is_active && ((d.role && d.role !== "super_admin") || d.is_active === 0)
    if (losesSuper && !(await otherActiveSupers(cur.id))) return fail(res, 400, "There must always be one active super admin")
    if (cur.id === req.admin.id && (d.is_active === 0 || (d.role && d.role !== cur.role))) return fail(res, 400, "You cannot change your own role or deactivate yourself")
    if (b.password !== undefined) {
      if (typeof b.password !== "string" || b.password.length < 10) return fail(res, 400, "Use at least 10 characters")
      d.password_hash = await hash(b.password)
    }
    if (d.password_hash || d.is_active === 0 || d.role) d.token_version = cur.token_version + 1   // sign them out everywhere
    await update("admins", cur.id, d)
    log(req, "update", "admins", cur.id, Object.keys(d).filter((k) => k !== "password_hash").join(","))
    ok(res, userOut(await byId("admins", cur.id)))
  }))

  // ───────── settings ─────────
  app.get("/api/v1/admin/settings", settingsAuth, wrap(async (_req, res) => {
    const { rows } = await query("select `key`, value from site_settings")
    const vals = Object.fromEntries(rows.map((r) => [r.key, parseJson(r.value, "")]))
    ok(res, { defs: SETTING_DEFS, values: Object.fromEntries(SETTING_DEFS.map((d) => [d.key, vals[d.key] ?? (d.type === "bool" ? false : "")])), smtp: smtpConfigured() })
  }))
  app.put("/api/v1/admin/settings", settingsAuth, wrap(async (req, res) => {
    const incoming = req.body?.values && typeof req.body.values === "object" ? req.body.values : {}
    let n = 0
    for (const [k, raw] of Object.entries(incoming)) {
      const def = SETTING_KEYS.get(k)
      if (!def) return fail(res, 400, `Unknown setting: ${k}`)
      const v = def.type === "bool" ? raw === true || raw === "true" : String(raw ?? "").trim().slice(0, def.type === "textarea" ? 2000 : 500)
      if (/_emails$/.test(k) && v && !v.split(",").every((e) => z.string().email().safeParse(e.trim()).success)) return fail(res, 400, `${def.label}: enter valid email addresses separated by commas`)
      if (/^social_|_link$/.test(k) && v && !/^(https?:\/\/|\/)/.test(v)) return fail(res, 400, `${def.label}: must start with https:// or /`)
      await query("insert into site_settings(`key`,value,is_public,updated_by) values(?,?,?,?) on duplicate key update value=values(value), is_public=values(is_public), updated_by=values(updated_by)", [k, JSON.stringify(v), def.public ? 1 : 0, req.admin.id])
      n++
    }
    log(req, "update", "settings", "", `${n} values`)
    ok(res, { saved: n })
  }))
  app.post("/api/v1/admin/settings/test-email", settingsAuth, wrap(async (req, res) => {
    const to = String(req.body?.to || "").trim()
    if (!z.string().email().safeParse(to).success) return fail(res, 400, "Enter a valid email address")
    try { await sendMail([to], "CollegeDelhi test email", "If you can read this, email sending from your CollegeDelhi admin works.") } catch (e) { return fail(res, 400, `Could not send: ${String(e.message).slice(0, 200)}`) }
    ok(res, null)
  }))

  // ───────── automations ─────────
  const cleanAutomation = (b) => {
    const out = { ...b }
    if (out.event !== undefined && !EVENTS[out.event]) return { error: "Choose a valid trigger" }
    if (out.action !== undefined && !ACTIONS[out.action]) return { error: "Choose a valid action" }
    if (out.event && out.action) { const a = ACTIONS[out.action].events; if (a !== "*" && !a.includes(out.event)) return { error: "That action does not work with that trigger" } }
    if (out.conditions !== undefined) {
      const c = Array.isArray(out.conditions) ? out.conditions : []
      if (c.length > 8 || c.some((x) => !x || !/^[A-Za-z]{1,40}$/.test(x.field || "") || !OPS.includes(x.op))) return { error: "A condition is not valid" }
      out.conditions = c.map((x) => ({ field: x.field, op: x.op, value: String(x.value ?? "").slice(0, 200) }))
    }
    if (out.config !== undefined) {
      const c = out.config && typeof out.config === "object" ? out.config : {}
      const s = (v, n) => String(v ?? "").slice(0, n)
      const act = out.action
      out.config = act === "email" ? { to: s(c.to, 300), subject: s(c.subject, 200), body: s(c.body, 4000) }
        : act === "webhook" ? { url: s(c.url, 500), secret: s(c.secret, 200) }
        : act === "assign" ? { adminIds: Array.isArray(c.adminIds) ? c.adminIds.filter((x) => uuidRe.test(x)).slice(0, 50) : [] }
        : act === "set_status" ? { status: s(c.status, 20) }
        : act === "approve" ? { minRating: Math.min(5, Math.max(1, Number(c.minRating) || 4)) }
        : {}
      if (act === "webhook" && !/^https:\/\/[^\s]+$/.test(out.config.url)) return { error: "Webhook URL must start with https://" }
      if (act === "set_status" && !LEAD_STATUSES.includes(out.config.status)) return { error: "Choose a status" }
      if (act === "email" && !out.config.to) return { error: "Say who the email goes to" }
    }
    return { out }
  }
  app.get("/api/v1/admin/automations/meta", autoAuth, (_req, res) => ok(res, { events: EVENTS, actions: ACTIONS, ops: OPS, smtp: smtpConfigured(),
    leadFields: ["name", "phone", "email", "course", "college", "city", "stream", "examType", "examScore", "source", "pageUrl", "utmSource", "message", "status"],
    reviewFields: ["rating", "title", "comment", "collegeName", "userName", "course"] }))
  app.get("/api/v1/admin/automations", autoAuth, wrap(async (_req, res) => {
    const { rows } = await query("select * from automations order by created_at")
    ok(res, rows.map((r) => fromDb(AUTOMATION, r)))
  }))
  app.get("/api/v1/admin/automation-runs", autoAuth, wrap(async (req, res) => {
    const { limit, page, offset } = pageOf(req, 100)
    const args = []; let w = "1=1"
    if (req.query.automationId && uuidRe.test(req.query.automationId)) { w += " and r.automation_id=?"; args.push(req.query.automationId) }
    const total = (await one(`select count(*) n from automation_runs r where ${w}`, args)).n
    const { rows } = await query(`select r.*, a.name from automation_runs r left join automations a on a.id=r.automation_id where ${w} order by r.created_at desc, r.id desc limit ${limit} offset ${offset}`, args)
    ok(res, rows.map((r) => ({ id: r.id, automation: r.name || "(deleted)", event: r.event, entityId: r.entity_id, ok: !!r.ok, message: r.message, at: r.created_at })), paging(total, page, limit))
  }))
  app.post("/api/v1/admin/automations", autoAuth, wrap(async (req, res) => {
    const b = req.body || {}
    if (!String(b.name || "").trim()) return fail(res, 400, "Give the automation a name")
    const c = cleanAutomation({ ...b, conditions: b.conditions ?? [], config: b.config ?? {} })
    if (c.error) return fail(res, 400, c.error)
    if (!c.out.event || !c.out.action) return fail(res, 400, "Choose a trigger and an action")
    const d = toDb(AUTOMATION, c.out); d.name = String(b.name).trim().slice(0, 160); d.created_by = req.admin.id
    delete d.run_count; delete d.last_run_at
    const id = await insert("automations", d)
    log(req, "create", "automations", id, d.name)
    res.status(201).json({ success: true, data: fromDb(AUTOMATION, await byId("automations", id)) })
  }))
  app.put("/api/v1/admin/automations/:id", autoAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const cur = await byId("automations", req.params.id)
    if (!cur) return fail(res, 404, "Not found")
    const merged = { event: cur.event, action: cur.action, ...req.body }
    const c = cleanAutomation(merged)
    if (c.error) return fail(res, 400, c.error)
    const d = toDb(AUTOMATION, c.out)
    delete d.run_count; delete d.last_run_at
    if (typeof d.name === "string") d.name = d.name.trim().slice(0, 160)
    await update("automations", cur.id, d)
    log(req, "update", "automations", cur.id)
    ok(res, fromDb(AUTOMATION, await byId("automations", cur.id)))
  }))
  app.delete("/api/v1/admin/automations/:id", autoAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const r = await query("delete from automations where id=?", [req.params.id])
    if (!r.affected) return fail(res, 404, "Not found")
    log(req, "delete", "automations", req.params.id)
    ok(res, null)
  }))
  // Dry run with a sample lead. Only email and webhook (they change nothing in your data).
  app.post("/api/v1/admin/automations/:id/test", autoAuth, wrap(async (req, res) => {
    if (!uuidRe.test(req.params.id)) return fail(res, 404, "Not found")
    const a = await byId("automations", req.params.id)
    if (!a) return fail(res, 404, "Not found")
    if (!["email", "webhook"].includes(a.action)) return fail(res, 400, "Testing is available for email and webhook actions")
    const sample = { id: "", name: "Test Lead", phone: "9999999999", email: "", course: "MBA", college: "Sample College", city: "Delhi", stream: "MBA", examType: "CAT", examScore: "90 percentile", source: "test", pageUrl: "/test", message: "This is a test", status: "new", rating: 5, comment: "Test review", userName: "Test" }
    let okFlag = 1, msg
    try { msg = await runAutomation(a, sample, a.event) } catch (e) { okFlag = 0; msg = String(e.message || e) }
    await query("insert into automation_runs(automation_id,event,entity_id,ok,message) values(?,?,?,?,?)", [a.id, a.event, "test", okFlag, `TEST: ${msg}`.slice(0, 500)])
    if (!okFlag) return fail(res, 400, msg)
    ok(res, { message: msg })
  }))

  // ───────── activity log ─────────
  app.get("/api/v1/admin/activity", adminsAuth, wrap(async (req, res) => {
    const { limit, page, offset } = pageOf(req, 100)
    const total = (await one("select count(*) n from activity_log")).n
    const { rows } = await query(`select l.*, a.name as admin_name, a.email as admin_email from activity_log l left join admins a on a.id=l.admin_id order by l.id desc limit ${limit} offset ${offset}`)
    ok(res, rows.map((r) => ({ id: r.id, who: r.admin_name || r.admin_email || "system", action: r.action, entity: r.entity, entityId: r.entity_id, detail: r.detail, at: r.created_at })), paging(total, page, limit))
  }))

  // ───────── SEO keyword plan ─────────
  app.get("/api/v1/admin/seo-keywords", settingsAuth, wrap(async (req, res) => {
    const args = []; let w = "1=1"
    if (req.query.status) { w += " and status=?"; args.push(String(req.query.status)) }
    if (req.query.cluster) { w += " and cluster=?"; args.push(String(req.query.cluster)) }
    if (req.query.search) { w += " and keyword like ?"; args.push(like(req.query.search)) }
    const { rows } = await query(`select * from seo_keywords where ${w} order by priority, cluster, keyword`, args)
    ok(res, rows)
  }))
  app.post("/api/v1/admin/seo-keywords", settingsAuth, wrap(async (req, res) => {
    const b = req.body || {}
    const keyword = String(b.keyword || "").trim().slice(0, 190)
    if (keyword.length < 3) return fail(res, 400, "Keyword is required")
    if (b.intent && !["informational", "commercial", "transactional", "navigational"].includes(b.intent)) return fail(res, 400, "Invalid intent")
    try {
      const r = await query("insert into seo_keywords(keyword,cluster,intent,target_page,status,priority,needs) values(?,?,?,?,?,?,?)",
        [keyword, String(b.cluster || "").slice(0, 120), b.intent || "informational", String(b.targetPage || "").slice(0, 255), ["existing", "to_build", "built"].includes(b.status) ? b.status : "to_build", [1, 2, 3].includes(Number(b.priority)) ? Number(b.priority) : 3, String(b.needs || "").slice(0, 500)])
      res.status(201).json({ success: true, data: await one("select * from seo_keywords where id=?", [r.insertId]) })
    } catch (e) { if (isDup(e)) return fail(res, 409, "That keyword is already in the plan"); throw e }
  }))
  app.patch("/api/v1/admin/seo-keywords/:id", settingsAuth, wrap(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id)) return fail(res, 404, "Not found")
    const sets = []; const args = []
    for (const [k, c, kind] of [["status", "status"], ["monthlySearches", "monthly_searches", "int"], ["currentPosition", "current_position", "num"], ["clicks28d", "clicks_28d", "int"], ["impressions28d", "impressions_28d", "int"], ["targetPage", "target_page"], ["needs", "needs"]]) {
      if (!(k in req.body)) continue
      let v = req.body[k]
      if (k === "status" && !["existing", "to_build", "built"].includes(v)) return fail(res, 400, "Invalid status")
      if (kind && v !== null && v !== "") { v = Number(v); if (!Number.isFinite(v) || v < 0) return fail(res, 400, `Invalid ${k}`) } else if (kind) v = null
      args.push(v); sets.push(`${c}=?`)
    }
    if (!sets.length) return fail(res, 400, "Nothing to update")
    args.push(id)
    const r = await query(`update seo_keywords set ${sets.join(",")} where id=?`, args)
    if (!r.affected && !(await one("select id from seo_keywords where id=?", [id]))) return fail(res, 404, "Not found")
    ok(res, await one("select * from seo_keywords where id=?", [id]))
  }))
  app.delete("/api/v1/admin/seo-keywords/:id", settingsAuth, wrap(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id)) return fail(res, 404, "Not found")
    await query("delete from seo_keywords where id=?", [id])
    ok(res, null)
  }))

  // ───────── dashboard ─────────
  app.get("/api/v1/admin/stats", authorize("any"), wrap(async (_req, res) => {
    const n = async (sql, p = []) => (await one(sql, p)).n
    const today = istDayStart(0), d14 = istDayStart(-13)
    const perDay = (await query("select date_format(created_at + interval 330 minute, '%Y-%m-%d') d, count(*) n from leads where created_at >= ? group by d order by d", [d14])).rows
    const dayMap = new Map(perDay.map((r) => [r.d, r.n]))
    const days = Array.from({ length: 14 }, (_, i) => { const t = new Date(d14.getTime() + i * 864e5 + 330 * 60e3).toISOString().slice(0, 10); return { date: t, leads: dayMap.get(t) || 0 } })
    ok(res, {
      leads: {
        total: await n("select count(*) n from leads"), new: await n("select count(*) n from leads where status='new'"), today: await n("select count(*) n from leads where created_at >= ?", [today]),
        unassigned: await n("select count(*) n from leads where assigned_to is null and status in ('new','contacted','interested')"),
        followUpsDue: await n("select count(*) n from leads where follow_up_at is not null and follow_up_at <= now(3) and status not in ('enrolled','lost')"),
        byStatus: Object.fromEntries((await query("select status, count(*) n from leads group by status")).rows.map((r) => [r.status, r.n])),
        bySource: (await query("select source, count(*) n from leads group by source order by n desc limit 8")).rows,
        byCourse: (await query("select course, count(*) n from leads where course<>'' group by course order by n desc limit 8")).rows,
        perDay: days,
      },
      colleges: { published: await n("select count(*) n from colleges where status='published'"), draft: await n("select count(*) n from colleges where status='draft'") },
      courses: { published: await n("select count(*) n from courses where status='published'") },
      exams: { published: await n("select count(*) n from exams where status='published'") },
      blogs: { published: await n("select count(*) n from blogs where status='published'"), scheduled: await n("select count(*) n from blogs where status='draft' and publish_at is not null") },
      pending: { qna: await n("select count(*) n from qna where approval='pending'"), reviews: await n("select count(*) n from reviews where approval='pending'"), alumni: await n("select count(*) n from alumni where approval='pending'") },
      automation: { enabled: await n("select count(*) n from automations where is_enabled=1"), failedToday: await n("select count(*) n from automation_runs where ok=0 and created_at >= ?", [today]) },
      smtp: smtpConfigured(),
    })
  }))

  // ───────── backup ─────────
  app.get("/api/v1/admin/backup.json", settingsAuth, wrap(async (req, res) => {
    const tables = ["colleges", "courses", "exams", "blogs", "qna", "reviews", "alumni", "leads", "lead_events", "blocks", "listing_pages", "redirects", "page_seo", "seo_keywords", "automations", "site_settings", "media", "slug_history"]
    const out = { exportedAt: new Date().toISOString(), note: "Admin password hashes are not included." }
    for (const t of tables) out[t] = (await query(`select * from \`${t}\``)).rows
    out.admins = (await query("select id,email,name,role,is_active,created_at from admins")).rows
    log(req, "backup", "all", "")
    res.set("Content-Disposition", `attachment; filename="collegedelhi-backup-${new Date().toISOString().slice(0, 10)}.json"`)
    res.json(out)
  }))
}
