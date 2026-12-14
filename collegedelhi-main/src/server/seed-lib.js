// Builds the starter content as SQL statements. Used by `npm run seed` (runs them) and `npm run build-sql` (writes a .sql file for phpMyAdmin).
// IDs are derived from the content (not random) so re-running never duplicates anything.
// Emails from the old public API are NOT imported (they were leaking publicly).
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { RESOURCES, toDb } from "./resources.js"
import { config } from "./config.js"
import alumniJson from "./seed-data/alumni.json" with { type: "json" }
import blogsJson from "./seed-data/blogs.json" with { type: "json" }
import collegesJson from "./seed-data/colleges.json" with { type: "json" }
import collegeBatchJson from "./seed-data/colleges-2026-12.json" with { type: "json" }
import coursesJson from "./seed-data/courses.json" with { type: "json" }
import examsJson from "./seed-data/exams.json" with { type: "json" }
import qnaJson from "./seed-data/qna.json" with { type: "json" }
import reviewsJson from "./seed-data/reviews.json" with { type: "json" }
import seoJson from "./seed-data/seo-keywords.json" with { type: "json" }

const DATA = {
  alumni: alumniJson, blogs: blogsJson, colleges: collegesJson, courses: coursesJson, exams: examsJson, qna: qnaJson, reviews: reviewsJson, "seo-keywords": seoJson,
}
const read = (n) => DATA[n]
const q = (c) => "`" + c + "`"

export function detId(kind, key) {
  const h = createHash("sha1").update(`${kind}:${key}`).digest("hex")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`
}

// data:image/...;base64 → file in the uploads folder; the row keeps only the URL
function saveImage(dataUri, slug) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/s.exec(dataUri || "")
  if (!m) return dataUri && /^https?:\/\//.test(dataUri) ? dataUri : ""
  const dir = path.join(config.uploadDir, "colleges")
  fs.mkdirSync(dir, { recursive: true })
  const ext = m[1] === "jpeg" ? "jpg" : m[1]
  fs.writeFileSync(path.join(dir, `${slug}.${ext}`), Buffer.from(m[2], "base64"))
  return `/uploads/colleges/${slug}.${ext}`
}

function stmt(table, row, mode) {
  const cols = Object.keys(row)
  const head = `${mode === "ignore" ? "insert ignore" : "insert"} into ${q(table)} (${cols.map(q).join(",")}) values (${cols.map(() => "?").join(",")})`
  const upd = mode === "upsert" ? ` on duplicate key update ${cols.filter((c) => c !== "id" && c !== "slug").map((c) => `${q(c)}=values(${q(c)})`).join(",")}` : ""
  return { sql: head + upd, params: cols.map((c) => row[c]) }
}

// Colleges added after the first seed. Insert-only: a slug that already exists (or was edited in admin) is left alone.
export const COLLEGE_BATCH = "_colleges_2026_12"
export function collegeBatchStatements() {
  return collegeBatchJson.map((c) => {
    const d = toDb(RESOURCES.colleges, { ...c })
    d.slug = c.slug
    d.id = detId("colleges", c.slug)
    return stmt(RESOURCES.colleges.table, d, "ignore")
  })
}

export function contentStatements() {
  const out = []
  const content = (name, rows, prep) => {
    const def = RESOURCES[name]
    for (const raw of rows) {
      const body = prep ? prep(raw) : { ...raw }
      const d = toDb(def, body)
      d.slug = String(body.slug || "").toLowerCase()
      d.id = detId(name, d.slug)
      out.push(stmt(def.table, d, "upsert"))
    }
  }
  const httpOnly = (v) => (/^https?:\/\//.test(v || "") ? v : "")
  const colleges = read("colleges")
  content("colleges", colleges, (c) => ({ ...c, status: "published", logo_base64: saveImage(c.logo_base64, c.slug), image_filename: httpOnly(c.image_filename) }))
  content("courses", read("courses"), (c) => ({ ...c, status: c.status === "published" ? "published" : "draft", image_filename: httpOnly(c.image_filename) }))
  content("exams", read("exams"), (c) => ({ ...c, status: c.status === "published" ? "published" : "draft" }))
  content("blogs", read("blogs"), (b) => ({ ...b, status: b.approvalStatus === "approved" ? "published" : "draft" }))

  const bySlug = new Map(colleges.map((c) => [String(c.slug).toLowerCase(), c]))
  const byName = new Map(colleges.map((c) => [String(c.name).toLowerCase(), c]))
  const appr = (a) => (["approved", "rejected", "pending"].includes(a) ? a : "pending")
  const date = (v) => { const d = v ? new Date(v) : null; return d && !Number.isNaN(d.getTime()) ? d : null }
  const J = (v) => JSON.stringify(v || [])

  for (const x of read("qna")) {
    out.push(stmt("qna", { id: detId("qna", x.question), question: x.question, answer: x.answer || "", asked_by: x.askedBy || "", is_alumni: x.isAlumni ? 1 : 0, batch: x.batch || "", verified: x.verified ? 1 : 0,
      college_slug: x.collegeSlug || "", college: x.college || "", stream: x.stream || "", tags: J(x.tags), helpful: x.helpful || 0, answered_by: x.answeredBy || "", answered_at: date(x.answeredAt), approval: appr(x.approvalStatus) }, "ignore"))
  }
  for (const r of read("reviews")) {
    const c = bySlug.get(String(r.collegeSlug || "").toLowerCase())
    out.push(stmt("reviews", { id: detId("review", `${r.collegeSlug}|${r.userName}|${r.comment}`), college_id: c ? detId("colleges", String(c.slug).toLowerCase()) : null, college_slug: r.collegeSlug || "", college_name: r.collegeName || "",
      user_name: r.userName || "", rating: Math.min(5, Math.max(1, r.rating || 5)), title: r.title || "", comment: r.comment || "", pros: J(r.pros), cons: J(r.cons), course: r.course || "", year: r.year || "", approval: appr(r.approvalStatus) }, "ignore"))
  }
  out.push({ sql: `update colleges c set c.rating=coalesce((select round(avg(r.rating),1) from reviews r where r.college_id=c.id and r.approval='approved'), c.rating),
    c.review_count=(select count(*) from reviews r where r.college_id=c.id and r.approval='approved') where exists (select 1 from reviews r where r.college_id=c.id)`, params: [] })
  for (const a of read("alumni")) {
    const c = byName.get(String(a.collegeName || "").toLowerCase())
    out.push(stmt("alumni", { id: detId("alumni", `${a.name}|${a.collegeName}|${a.company}`), name: a.name, college_id: c ? detId("colleges", String(c.slug).toLowerCase()) : null, college_name: a.collegeName || "",
      graduation_year: a.graduationYear || null, job_role: a.currentRole || "", company: a.company || "", location: a.location || "", message: a.message || "", approval: appr(a.approvalStatus) }, "ignore"))
  }
  for (const k of read("seo-keywords"))
    out.push(stmt("seo_keywords", { keyword: k.keyword, cluster: k.cluster, intent: k.intent, target_page: k.page, status: k.status, priority: k.priority, needs: k.needs || "" }, "upsert"))

  // Starter automations. They ship switched OFF: turn them on in Admin > Automations once email (SMTP) is set up.
  const auto = (key, name, event, action, config) => out.push(stmt("automations", { id: detId("automation", key), name, event, conditions: "[]", action, config: JSON.stringify(config), is_enabled: 0 }, "ignore"))
  auto("new-lead-email", "New lead alert (email)", "lead.created", "email", { to: "notify", subject: "New lead: {{name}} ({{course}})" })
  auto("assign-new-leads", "Auto-assign new leads to the least busy counsellor", "lead.created", "assign", { adminIds: [] })
  auto("followup-reminder", "Follow-up reminder", "lead.followup_due", "email", { to: "assigned,notify", subject: "Follow-up due: {{name}}", body: "Follow up with {{name}} ({{phone}}) about {{course}} {{college}}." })
  auto("daily-summary", "Daily summary", "digest.daily", "email", { to: "digest", subject: "CollegeDelhi daily summary {{date}}",
    body: "Leads yesterday: {{leadsYesterday}}\nNew leads waiting: {{leadsNew}}\nFollow-ups due: {{followUpsDue}}\nReviews waiting for approval: {{reviewsPending}}\nQuestions waiting for answers: {{questionsPending}}" })
  return out
}
