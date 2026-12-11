// Automation engine: "when <event> happens, if <conditions> match, do <action>".
// Events are fired by the API (new lead, new review...) and by the scheduler (follow-up due, daily summary).
import dns from "node:dns/promises"
import net from "node:net"
import nodemailer from "nodemailer"
import { query } from "./db.js"
import { one, recalcRating, istDayStart, insert } from "./util.js"
import { parseJson } from "./resources.js"

export const EVENTS = {
  "lead.created": "A new lead arrives",
  "lead.repeat": "An existing lead enquires again",
  "lead.followup_due": "A lead's follow-up date arrives",
  "review.submitted": "A visitor submits a review",
  "qna.submitted": "A visitor asks a question",
  "alumni.submitted": "An alumnus submits a profile",
  "digest.daily": "Every morning (daily summary)",
}
export const ACTIONS = {
  email: { label: "Send an email", events: "*" },
  webhook: { label: "Call a webhook (Zapier, Make, Google Sheets, WhatsApp provider...)", events: "*" },
  assign: { label: "Assign to a counsellor (least busy)", events: ["lead.created", "lead.repeat"] },
  set_status: { label: "Set lead status", events: ["lead.created", "lead.repeat", "lead.followup_due"] },
  approve: { label: "Auto-approve the review", events: ["review.submitted"] },
}
export const OPS = ["eq", "neq", "contains", "in", "gte", "lte", "empty", "not_empty"]

// ───────── email ─────────
let transport
export const smtpConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
function mailer() {
  if (!smtpConfigured()) throw new Error("SMTP is not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS as environment variables)")
  const port = Number(process.env.SMTP_PORT || 465)
  transport ||= nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
  return transport
}
export async function sendMail(to, subject, text) {
  await mailer().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to.join(","), subject: subject.slice(0, 200), text })
}

export const renderTemplate = (tpl, data) =>
  String(tpl ?? "").replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => { const v = data[k]; return v == null ? "" : String(v).replace(/[\r\n]+/g, " ").slice(0, 500) })

export async function getSetting(key) {
  const r = await one("select value from site_settings where `key`=?", [key])
  return r ? parseJson(r.value, "") : ""
}

async function recipients(spec, entity) {
  const out = new Set()
  for (const raw of String(spec || "").split(",").map((s) => s.trim()).filter(Boolean)) {
    let list = [raw]
    if (raw === "notify") list = String(await getSetting("lead_notify_emails")).split(",")
    else if (raw === "digest") list = String(await getSetting("digest_emails")).split(",")
    else if (raw === "lead") list = [entity.email]
    else if (raw === "assigned") list = [(entity.assignedTo && (await one("select email from admins where id=? and is_active=1", [entity.assignedTo]))?.email) || ""]
    for (const e of list) if (/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(String(e).trim())) out.add(String(e).trim().toLowerCase())
  }
  return [...out].slice(0, 10)
}

// ───────── webhook (admin-configured URL; refuse internal addresses) ─────────
const privateIp = (ip) => {
  if (net.isIPv4(ip)) { const [a, b] = ip.split(".").map(Number); return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) }
  const v = ip.toLowerCase(); return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:")
}
export async function assertPublicUrl(raw) {
  let u
  try { u = new URL(raw) } catch { throw new Error("Webhook URL is not valid") }
  if (u.protocol !== "https:") throw new Error("Webhook URL must start with https://")
  const host = u.hostname.replace(/^\[|\]$/g, "")
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Webhook URL must be a public address")
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true })
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error("Webhook URL must be a public address")
  return u
}

// ───────── conditions ─────────
export function matches(conditions, e) {
  return (conditions || []).every((c) => {
    const v = e[c.field]; const s = String(v ?? "").toLowerCase(); const t = String(c.value ?? "").toLowerCase()
    switch (c.op) {
      case "eq": return s === t
      case "neq": return s !== t
      case "contains": return s.includes(t)
      case "in": return t.split(",").map((x) => x.trim()).includes(s)
      case "gte": return Number(v) >= Number(c.value)
      case "lte": return Number(v) <= Number(c.value)
      case "empty": return s === ""
      case "not_empty": return s !== ""
      default: return false
    }
  })
}

// ───────── actions ─────────
async function leadEvent(leadId, kind, text) { await query("insert into lead_events(lead_id,kind,text) values(?,?,?)", [leadId, kind, text.slice(0, 1000)]) }

const RUNNERS = {
  async email(cfg, e, event) {
    const to = await recipients(cfg.to || "notify", e)
    if (!to.length) throw new Error("No valid recipient (check the 'to' field and the notification emails in Settings)")
    const data = { ...e, event }
    await sendMail(to, renderTemplate(cfg.subject || "CollegeDelhi: {{event}}", data), renderTemplate(cfg.body || defaultBody(event), data))
    return `emailed ${to.length} recipient(s)`
  },
  async webhook(cfg, e, event) {
    const u = await assertPublicUrl(cfg.url)
    const r = await fetch(u, { method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "content-type": "application/json", ...(cfg.secret ? { "x-collegedelhi-secret": String(cfg.secret) } : {}) },
      body: JSON.stringify({ event, at: new Date().toISOString(), data: publicEntity(e) }) })
    if (!r.ok) throw new Error(`Webhook answered ${r.status}`)
    return `webhook ${r.status}`
  },
  async assign(cfg, e) {
    if (!e.id || e.assignedTo) return "already assigned"
    const ids = Array.isArray(cfg.adminIds) && cfg.adminIds.length ? cfg.adminIds.filter((x) => typeof x === "string") : null
    const { rows } = await query(
      `select a.id, a.name, (select count(*) from leads l where l.assigned_to=a.id and l.status in ('new','contacted','interested')) as open_leads
       from admins a where a.is_active=1 and a.role='counsellor' order by open_leads asc, a.created_at asc`)
    const pick = rows.find((r) => !ids || ids.includes(r.id))
    if (!pick) throw new Error("No active counsellor to assign to")
    await query("update leads set assigned_to=? where id=? and assigned_to is null", [pick.id, e.id])
    await leadEvent(e.id, "assigned", `Auto-assigned to ${pick.name || "counsellor"}`)
    e.assignedTo = pick.id
    return `assigned to ${pick.name}`
  },
  async set_status(cfg, e) {
    if (!["new", "contacted", "interested", "applied", "enrolled", "lost"].includes(cfg.status)) throw new Error("Invalid status")
    await query("update leads set status=? where id=?", [cfg.status, e.id])
    await leadEvent(e.id, "status", `Automation set status to ${cfg.status}`)
    return `status → ${cfg.status}`
  },
  async approve(cfg, e) {
    if (!e.id) throw new Error("Nothing to approve")
    const min = Number(cfg.minRating || 4)
    if (Number(e.rating) < min) return `skipped (rating below ${min})`
    if (/https?:\/\/|www\.|@\w+\.\w+/i.test(`${e.comment} ${e.title}`)) return "skipped (contains a link or email)"
    await query("update reviews set approval='approved' where id=? and approval='pending'", [e.id])
    await recalcRating(e.collegeId)
    return "review approved"
  },
}
const defaultBody = (event) => event.startsWith("lead")
  ? "New lead on CollegeDelhi\n\nName: {{name}}\nPhone: {{phone}}\nEmail: {{email}}\nInterest: {{course}} {{college}}\nCity: {{city}}\nSource: {{source}}\nPage: {{pageUrl}}\nMessage: {{message}}"
  : "{{event}}\n\n{{name}} {{userName}} {{question}} {{comment}}"
// What leaves the server in a webhook: no internal ids beyond the entity id.
const publicEntity = (e) => Object.fromEntries(Object.entries(e).filter(([k]) => !["passwordHash"].includes(k)))

export async function runAutomation(a, e, event) {
  const cfg = parseJson(a.config, {})
  const allowed = ACTIONS[a.action]?.events
  if (!allowed || (allowed !== "*" && !allowed.includes(event))) throw new Error(`'${a.action}' cannot run on '${event}'`)
  return RUNNERS[a.action](cfg, e, event)
}

// Fire an event. Never throws: automation problems must not break the request that triggered them.
export async function fire(event, entity) {
  try {
    const { rows } = await query("select * from automations where event=? and is_enabled=1 order by created_at", [event])
    for (const a of rows) {
      if (!matches(parseJson(a.conditions, []), entity)) continue
      let okFlag = 1; let msg = ""
      try { msg = await runAutomation(a, entity, event) } catch (err) { okFlag = 0; msg = String(err.message || err) }
      await query("update automations set run_count=run_count+1, last_run_at=now(3) where id=?", [a.id]).catch(() => {})
      await query("insert into automation_runs(automation_id,event,entity_id,ok,message) values(?,?,?,?,?)", [a.id, event, String(entity.id || ""), okFlag, msg.slice(0, 500)]).catch(() => {})
    }
  } catch (err) { console.error("[automation]", err.message) }
}

// Lead row → camelCase object used by automations and the admin.
export const leadEntity = (r) => ({ id: r.id, name: r.name, phone: r.phone, email: r.email, course: r.course, college: r.college, city: r.city, stream: r.stream,
  examType: r.exam_type, examScore: r.exam_score, source: r.source, pageUrl: r.page_url, utmSource: r.utm_source, utmMedium: r.utm_medium, utmCampaign: r.utm_campaign,
  message: r.message, status: r.status, assignedTo: r.assigned_to, submissions: r.submissions })

// ───────── scheduler ─────────
const PUBLISHABLE = ["colleges", "courses", "exams", "blogs"]
export async function tick(now = new Date()) {
  // 1. scheduled publishing
  for (const t of PUBLISHABLE) {
    const extra = t === "blogs" ? ", published_at=coalesce(published_at, ?)" : ""
    await query(`update ${t} set status='published', publish_at=null${extra} where status='draft' and publish_at is not null and publish_at <= ?`, t === "blogs" ? [now, now] : [now])
  }
  // 2. follow-up reminders
  const due = (await query("select * from leads where follow_up_at is not null and follow_up_at <= ? and follow_up_sent=0 and status not in ('enrolled','lost') limit 50", [now])).rows
  for (const l of due) {
    await query("update leads set follow_up_sent=1 where id=?", [l.id])
    await leadEvent(l.id, "reminder", "Follow-up is due")
    await fire("lead.followup_due", leadEntity(l))
  }
  // 3. daily summary, once per IST day, from 9am IST
  const ist = new Date(now.getTime() + 330 * 60e3)
  const today = ist.toISOString().slice(0, 10)
  if (ist.getUTCHours() >= 9 && (await getSetting("_digest_date")) !== today) {
    await query("insert into site_settings(`key`,value,is_public) values('_digest_date',?,0) on duplicate key update value=values(value)", [JSON.stringify(today)])
    const n = async (sql, p = []) => (await one(sql, p)).n
    const y0 = istDayStart(-1, now), t0 = istDayStart(0, now)
    await fire("digest.daily", { id: today, date: today,
      leadsYesterday: await n("select count(*) n from leads where created_at >= ? and created_at < ?", [y0, t0]),
      leadsNew: await n("select count(*) n from leads where status='new'"),
      followUpsDue: await n("select count(*) n from leads where follow_up_at is not null and follow_up_at <= ? and status not in ('enrolled','lost')", [now]),
      reviewsPending: await n("select count(*) n from reviews where approval='pending'"),
      questionsPending: await n("select count(*) n from qna where approval='pending'"),
      name: "Daily summary",
      message: "" })
  }
}

let timer
export function startScheduler(everyMs = 60e3) {
  if (timer) return
  const run = () => tick().catch((e) => console.error("[scheduler]", e.message))
  timer = setInterval(run, everyMs); timer.unref?.()
  setTimeout(run, 5000).unref?.()
}
export const stopScheduler = () => { clearInterval(timer); timer = undefined }
export { insert }
