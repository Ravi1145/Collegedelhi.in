// Integration tests against a real MySQL/MariaDB database.
// Run:  TEST_DATABASE_URL=mysql://user:pass@127.0.0.1:3306/cd_test npm test     (the database is emptied first: use a throwaway one)
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import os from "node:os"
import fs from "node:fs"
import path from "node:path"
import mysql from "mysql2/promise"

const URL_ = process.env.TEST_DATABASE_URL
if (!URL_) { console.log("TEST_DATABASE_URL is not set: skipping database tests"); process.exit(0) }
if (!/test|tmp|scratch/i.test(new URL(URL_).pathname)) throw new Error("Refusing to wipe a database whose name does not contain 'test', 'tmp' or 'scratch'")

// empty the test database
{
  const u = new URL(URL_)
  const c = await mysql.createConnection({ host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.slice(1) })
  const [t] = await c.query("show tables")
  for (const r of t) await c.query(`drop table \`${Object.values(r)[0]}\``)
  await c.end()
}
process.env.DATABASE_URL = URL_
process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "cd-uploads-"))
process.env.NODE_ENV = "test"
process.env.CORS_ORIGINS = "http://localhost:3000"
const { buildApp } = await import("../app.js")
const { listen } = await import("./adapter.js")
const { query, closeDb } = await import("../db.js")
const { hash, POLICY } = await import("../auth.js")
const { tick, matches, renderTemplate, assertPublicUrl } = await import("../automation.js")
const { sniffImage } = await import("../cms.js")
const { splitSql } = await import("../db.js")

let server, base
const jar = {}   // per-role cookie jars
let who = "super"
const call = async (method, p, body, { cookies = true, headers = {} } = {}) => {
  const r = await fetch(base + p, {
    method,
    headers: { "content-type": "application/json", ...(cookies && jar[who] ? { cookie: jar[who] } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  })
  const set = r.headers.getSetCookie?.() || []
  if (set.length && cookies) jar[who] = set.map((s) => s.split(";")[0]).join("; ")
  return { status: r.status, json: await r.json().catch(() => null), headers: r.headers }
}
const login = async (role, email, password) => {
  who = role
  const r = await call("POST", "/api/v1/auth/login", { email, password }, { cookies: false })
  assert.equal(r.status, 200, `login ${email}`)
  jar[role] = r.headers.getSetCookie().map((s) => s.split(";")[0]).join("; ")
}
const waitFor = async (fn, ms = 4000) => { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v; await new Promise((r) => setTimeout(r, 50)) } return null }
const row = async (sql, p) => (await query(sql, p)).rows[0]
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64")

before(async () => {
  server = await listen(await buildApp({ seed: false }))
  base = `http://localhost:${server.address().port}`
  for (const [email, name, role, pw] of [["a@t.test", "Anita Admin", "super_admin", "pw-for-tests-1"], ["c@t.test", "Chandan", "counsellor", "pw-for-tests-2"], ["c2@t.test", "Charu", "counsellor", "pw-for-tests-3"], ["e@t.test", "Esha", "editor", "pw-for-tests-4"]])
    await query("insert into admins(id,email,name,password_hash,role) values(uuid(),?,?,?,?)", [email, name, await hash(pw), role])
  await query(`insert into colleges(id,slug,name,status,city,type,stream,rating,fees_min,avg_placement,is_featured,nirf_rank,courses_fees,entrance_exams,highlights) values
    (uuid(),'pub-college','Pub College','published','Delhi','Private','Management',4.5,300000,900000,1,5,'[{"program":"MBA"}]','["CAT"]','[{"title":"x","value":"y"}]'),
    (uuid(),'other-college','Other College','published','Noida','Private','Engineering',3.5,150000,500000,0,null,'[{"program":"B.Tech"}]','["JEE"]','[]'),
    (uuid(),'draft-college','Draft College','draft','Delhi','Private','Management',0,0,null,0,null,'[]','[]','[]')`)
  await login("super", "a@t.test", "pw-for-tests-1")
  await login("counsellor", "c@t.test", "pw-for-tests-2")
  await login("editor", "e@t.test", "pw-for-tests-4")
  who = "super"
})
after(async () => { server.close(); await closeDb() })

test("health", async () => assert.equal((await call("GET", "/api/v1/health")).json.status, "ok"))

test("public colleges list hides drafts and returns _id", async () => {
  const { json } = await call("GET", "/api/v1/colleges", null, { cookies: false })
  assert.ok(json.data.length === 2 && json.data.every((c) => c._id && c.slug !== "draft-college"))
  assert.equal((await call("GET", "/api/v1/colleges/draft-college", null, { cookies: false })).status, 404)
  assert.equal(json.data[0].slug, "pub-college")   // featured + ranked first
})

test("column types: numbers, booleans and JSON come back as real types", async () => {
  const { json } = await call("GET", "/api/v1/colleges/pub-college", null, { cookies: false })
  const c = json.data
  assert.equal(typeof c.rating, "number"); assert.equal(c.rating, 4.5)
  assert.equal(typeof c.avg_placement, "number"); assert.equal(c.isFeatured, true)
  assert.deepEqual(c.entrance_exams, ["CAT"]); assert.deepEqual(c.highlights, [{ title: "x", value: "y" }]); assert.deepEqual(c.hostel_info, {})
  assert.equal(c.about, "")   // NULL long text reads as empty string
})

test("search and filters are case-insensitive", async () => {
  assert.equal((await call("GET", "/api/v1/colleges?search=PUB", null, { cookies: false })).json.total, 1)
  assert.equal((await call("GET", "/api/v1/colleges?city=noida", null, { cookies: false })).json.total, 1)
  assert.equal((await call("GET", "/api/v1/colleges?search=%25", null, { cookies: false })).json.total, 0)   // % is literal, not a wildcard
})

test("admin routes need a session", async () => {
  for (const p of ["/api/v1/admin/colleges", "/api/v1/admin/leads", "/api/v1/admin/qna", "/api/v1/admin/stats", "/api/v1/admin/users", "/api/v1/admin/settings", "/api/v1/admin/automations", "/api/v1/admin/media", "/api/v1/admin/blocks", "/api/v1/admin/listing-pages", "/api/v1/admin/redirects", "/api/v1/admin/activity", "/api/v1/admin/backup.json"])
    assert.equal((await call("GET", p, null, { cookies: false })).status, 401, p)
})

test("every policy action is a known role list", () => {
  for (const [k, v] of Object.entries(POLICY)) assert.ok(Array.isArray(v) && v.length, k)
})

test("cross-origin writes are blocked, same-origin and allowed origins pass", async () => {
  assert.equal((await call("POST", "/api/v1/leads", { name: "Evil", phone: "9876500000" }, { cookies: false, headers: { origin: "https://evil.example" } })).status, 403)
  assert.equal((await call("POST", "/api/v1/leads", { name: "Same Origin", phone: "9876500001" }, { cookies: false, headers: { origin: base } })).status, 201)
  assert.equal((await call("POST", "/api/v1/leads", { name: "Local Site", phone: "9876500002" }, { cookies: false, headers: { origin: "http://localhost:3000" } })).status, 201)
})

test("lead dedupe merges, keeps timeline, stores exam fields, honeypot drops bots", async () => {
  const a = await call("POST", "/api/v1/leads", { name: "Test One", phone: "+91 98765 43210", course: "MBA", examType: "CAT", examScore: "92 percentile", stream: "MBA", utm_source: "google", sourceUrl: "/mba-cutoffs-delhi", collegeInterest: "FMS" }, { cookies: false })
  const b = await call("POST", "/api/v1/leads", { name: "Test One", phone: "9876543210", message: "again" }, { cookies: false })
  assert.equal(a.status, 201); assert.deepEqual(a.json, b.json)
  const rows = (await query("select * from leads where phone='9876543210'")).rows
  assert.equal(rows.length, 1); assert.equal(rows[0].submissions, 2)
  assert.equal(rows[0].exam_type, "CAT"); assert.equal(rows[0].utm_source, "google"); assert.equal(rows[0].page_url, "/mba-cutoffs-delhi"); assert.equal(rows[0].college, "FMS"); assert.equal(rows[0].message, "again")
  assert.equal(rows[0].course, "MBA")   // blank repeat fields do not erase earlier data
  assert.equal((await query("select * from lead_events where lead_id=?", [rows[0].id])).rows.length, 2)
  assert.equal((await call("POST", "/api/v1/leads", { name: "X", phone: "123" }, { cookies: false })).status, 400)
  const before = (await row("select count(*) n from leads")).n
  assert.equal((await call("POST", "/api/v1/leads", { name: "Bot", phone: "9000000001", hp: "x" }, { cookies: false })).status, 201)
  assert.equal((await row("select count(*) n from leads")).n, before)
})

test("login rejects bad password, accepts good, sets httpOnly cookies, cookies are SameSite=Lax", async () => {
  assert.equal((await call("POST", "/api/v1/auth/login", { email: "a@t.test", password: "nope" }, { cookies: false })).status, 401)
  const r = await fetch(base + "/api/v1/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "A@T.TEST", password: "pw-for-tests-1" }) })   // email is case-insensitive
  assert.equal(r.status, 200)
  const sc = r.headers.getSetCookie()
  assert.ok(sc.length === 2 && sc.every((s) => /HttpOnly/i.test(s) && /SameSite=Lax/i.test(s)))
})

test("admin can create, rename (slug history redirect) and archive a college", async () => {
  const c = await call("POST", "/api/v1/admin/colleges", { name: "New U", status: "published", city: "Delhi", isFeatured: true, highlights: [{ title: "a", value: "b" }] })
  assert.equal(c.status, 201)
  const id = c.json.data._id
  assert.equal((await call("POST", "/api/v1/admin/colleges", { name: "New U", status: "published" })).status, 409)   // duplicate slug
  assert.equal((await call("GET", "/api/v1/colleges/new-u", null, { cookies: false })).status, 200)
  await call("PUT", `/api/v1/admin/colleges/${id}`, { slug: "new-u-renamed" })
  const old = await call("GET", "/api/v1/colleges/new-u", null, { cookies: false })
  assert.equal(old.status, 301); assert.equal(old.json.redirect, "new-u-renamed")
  const got = await call("GET", `/api/v1/admin/colleges/${id}`)
  assert.deepEqual(got.json.data.highlights, [{ title: "a", value: "b" }]); assert.equal(got.json.data.isFeatured, true)
  assert.equal((await call("DELETE", `/api/v1/admin/colleges/${id}`)).status, 200)
  assert.equal((await call("GET", "/api/v1/colleges/new-u-renamed", null, { cookies: false })).status, 404)
})

test("courses keep extra fields in the data column and merge on update", async () => {
  const c = await call("POST", "/api/v1/admin/courses", { name: "MBA", status: "published", duration: "2 years", eligibility: "Graduation", avgSalary: "varies" })
  assert.equal(c.status, 201)
  const id = c.json.data._id
  await call("PUT", `/api/v1/admin/courses/${id}`, { careers: ["Analyst"] })
  const g = (await call("GET", "/api/v1/courses/mba", null, { cookies: false })).json.data
  assert.equal(g.eligibility, "Graduation"); assert.deepEqual(g.careers, ["Analyst"]); assert.equal(g.duration, "2 years")
})

test("scheduled posts publish themselves when their time comes", async () => {
  const past = new Date(Date.now() - 60e3).toISOString(); const future = new Date(Date.now() + 3600e3).toISOString()
  const a = await call("POST", "/api/v1/admin/blogs", { title: "Due Post", status: "draft", publishAt: past, content: "<p>x</p>" })
  const b = await call("POST", "/api/v1/admin/blogs", { title: "Later Post", status: "draft", publishAt: future })
  assert.equal((await call("GET", "/api/v1/blogs/due-post", null, { cookies: false })).status, 404)
  await tick()
  const due = await call("GET", "/api/v1/blogs/due-post", null, { cookies: false })
  assert.equal(due.status, 200); assert.ok(due.json.data.publishedAt)
  assert.equal((await call("GET", "/api/v1/blogs/later-post", null, { cookies: false })).status, 404)
  assert.equal(a.status, 201); assert.equal(b.status, 201)
})

test("public submissions are pending and never leak email", async () => {
  const s = await call("POST", "/api/v1/qna", { question: "Is placement good at Pub College?", askedBy: "Riya", askedByEmail: "riya@x.test" }, { cookies: false })
  assert.equal(s.status, 201)
  assert.equal((await call("GET", "/api/v1/qna", null, { cookies: false })).json.data.length, 0)
  const adm = await call("GET", "/api/v1/admin/qna?approval=pending")
  assert.equal(adm.json.data[0].askedByEmail, "riya@x.test")
  await call("PATCH", `/api/v1/admin/qna/${adm.json.data[0]._id}`, { approvalStatus: "approved", answer: "Yes." })
  const after = await call("GET", "/api/v1/qna", null, { cookies: false })
  assert.equal(after.json.data.length, 1)
  assert.ok(!JSON.stringify(after.json).includes("riya@x.test"))
  assert.equal((await call("POST", "/api/v1/qna", { question: "x".repeat(20), askedBy: "a", approval: "approved" }, { cookies: false })).status, 400)   // strict schema
})

test("reviews: approval, edit, admin-created and delete all keep the college rating right", async () => {
  const pr = await call("POST", "/api/v1/reviews", { collegeSlug: "pub-college", userName: "A", rating: 3, comment: "Decent campus and faculty." }, { cookies: false }); assert.equal(pr.status, 201, JSON.stringify(pr.json))
  const list = await call("GET", "/api/v1/admin/reviews?approval=pending")
  const rid = list.json.data[0]._id
  await call("PATCH", `/api/v1/admin/reviews/${rid}`, { approvalStatus: "approved" })
  let c = await row("select rating,review_count from colleges where slug='pub-college'")
  assert.equal(Number(c.rating), 3); assert.equal(c.review_count, 1)
  await call("PUT", `/api/v1/admin/reviews/${rid}`, { rating: 5, comment: "Edited by admin after checking." })
  c = await row("select rating from colleges where slug='pub-college'"); assert.equal(Number(c.rating), 5)
  const made = await call("POST", "/api/v1/admin/reviews", { collegeSlug: "pub-college", userName: "Real Student", rating: 4, comment: "Collected from a student by phone." })
  assert.equal(made.status, 201); assert.equal(made.json.data.approvalStatus, "approved")
  c = await row("select rating,review_count from colleges where slug='pub-college'"); assert.equal(Number(c.rating), 4.5); assert.equal(c.review_count, 2)
  assert.equal((await call("POST", "/api/v1/admin/reviews", { collegeSlug: "nope", userName: "x", rating: 4, comment: "x" })).status, 400)
  await call("DELETE", `/api/v1/admin/reviews/${rid}`)
  c = await row("select rating,review_count from colleges where slug='pub-college'"); assert.equal(Number(c.rating), 4); assert.equal(c.review_count, 1)
  const bulk = await call("POST", "/api/v1/reviews", { collegeSlug: "pub-college", userName: "B", rating: 2, comment: "Not great for me, honestly." }, { cookies: false })
  const p = (await call("GET", "/api/v1/admin/reviews?approval=pending")).json.data
  assert.equal((await call("POST", "/api/v1/admin/reviews/bulk", { ids: p.map((x) => x._id), approvalStatus: "approved" })).json.data.updated, p.length)
  assert.equal(bulk.status, 201)
})

test("counsellor can work leads but cannot touch content, team, settings or automations", async () => {
  who = "counsellor"
  assert.equal((await call("GET", "/api/v1/admin/leads")).status, 200)
  assert.equal((await call("GET", "/api/v1/admin/team")).status, 200)
  assert.equal((await call("GET", "/api/v1/auth/whoami")).json.data.role, "counsellor")
  for (const p of ["/api/v1/admin/colleges", "/api/v1/admin/users", "/api/v1/admin/settings", "/api/v1/admin/automations", "/api/v1/admin/activity", "/api/v1/admin/blocks", "/api/v1/admin/backup.json", "/api/v1/admin/qna"])
    assert.equal((await call("GET", p)).status, 403, p)
  assert.equal((await call("DELETE", "/api/v1/admin/leads/00000000-0000-4000-8000-000000000000")).status, 403)
  who = "editor"
  assert.equal((await call("GET", "/api/v1/admin/colleges")).status, 200)
  assert.equal((await call("GET", "/api/v1/admin/leads")).status, 403)
  assert.equal((await call("GET", "/api/v1/admin/settings")).status, 403)
  who = "super"
})

test("leads CRM: assign, follow-up, status history, bulk, filters, manual add", async () => {
  const lead = await row("select id from leads where phone='9876543210'")
  const team = (await call("GET", "/api/v1/admin/team")).json.data
  const chandan = team.find((t) => t.name === "Chandan")
  const when = new Date(Date.now() + 86400e3).toISOString()
  assert.equal((await call("PATCH", `/api/v1/admin/leads/${lead.id}`, { status: "contacted", assignedTo: chandan.id, followUpAt: when, notes: "Called, wants FMS" })).status, 200)
  const d = (await call("GET", `/api/v1/admin/leads/${lead.id}`)).json.data
  assert.equal(d.status, "contacted"); assert.equal(d.assignedName, "Chandan"); assert.ok(d.followUpAt)
  assert.ok(d.events.some((e) => e.kind === "status" && /new → contacted/.test(e.text)))
  assert.ok(d.events.some((e) => e.kind === "assigned") && d.events.some((e) => e.kind === "note"))
  assert.equal((await call("PATCH", `/api/v1/admin/leads/${lead.id}`, { assignedTo: "00000000-0000-4000-8000-000000000000" })).status, 400)
  assert.equal((await call("PATCH", `/api/v1/admin/leads/${lead.id}`, { status: "bogus" })).status, 400)
  assert.equal((await call("GET", `/api/v1/admin/leads?assignedTo=${chandan.id}`)).json.total, 1)
  assert.ok((await call("GET", "/api/v1/admin/leads?assignedTo=unassigned")).json.total >= 1)
  assert.equal((await call("GET", "/api/v1/admin/leads?search=9876543210")).json.total, 1)
  const today = new Date(Date.now() + 330 * 60e3).toISOString().slice(0, 10)   // the admin filters by the IST calendar day
  assert.ok((await call("GET", `/api/v1/admin/leads?from=${today}&to=${today}`)).json.total >= 1)
  const man = await call("POST", "/api/v1/admin/leads", { name: "Walk In", phone: "9811122233", source: "walk-in", course: "BBA" })
  assert.equal(man.status, 201)
  assert.equal((await call("POST", "/api/v1/admin/leads", { name: "Walk In", phone: "9811122233" })).status, 409)
  const bulk = await call("POST", "/api/v1/admin/leads-bulk", { ids: [man.json.data._id, lead.id], status: "interested" })
  assert.equal(bulk.json.data.updated, 2)
  assert.equal((await row("select status from leads where id=?", [man.json.data._id])).status, "interested")
  assert.equal((await call("POST", "/api/v1/admin/leads-bulk", { ids: [], status: "lost" })).status, 400)
})

test("leads CSV export neutralises spreadsheet formulas and respects filters", async () => {
  await call("POST", "/api/v1/leads", { name: "=HYPERLINK(\"http://evil\")", phone: "9822233344", message: "hi, \"there\"" }, { cookies: false })
  const r = await fetch(base + "/api/v1/admin/leads/export.csv", { headers: { cookie: jar.super } })
  assert.equal(r.status, 200); assert.match(r.headers.get("content-type"), /text\/csv/)
  const text = await r.text()
  assert.ok(text.includes("'=HYPERLINK")); assert.ok(!/(^|,)=HYPERLINK/m.test(text))
  assert.ok(text.includes('"hi, ""there"""'))
  assert.equal((await fetch(base + "/api/v1/admin/leads/export.csv")).status, 401)
})

test("only super admins delete leads for good", async () => {
  const l = await row("select id from leads where phone='9822233344'")
  assert.equal((await call("DELETE", `/api/v1/admin/leads/${l.id}`)).status, 200)
  assert.equal(await row("select id from leads where id=?", [l.id]), undefined)
  assert.equal((await row("select count(*) n from lead_events where lead_id=?", [l.id])).n, 0)
})

test("team: create, duplicate, guard the last super admin, password reset signs the user out", async () => {
  const mk = await call("POST", "/api/v1/admin/users", { email: "new@t.test", name: "New", role: "editor", password: "long-enough-pass" })
  assert.equal(mk.status, 201); assert.ok(!JSON.stringify(mk.json).includes("password_hash"))
  assert.equal((await call("POST", "/api/v1/admin/users", { email: "NEW@t.test", role: "editor", password: "long-enough-pass" })).status, 409)
  assert.equal((await call("POST", "/api/v1/admin/users", { email: "w@t.test", role: "editor", password: "short" })).status, 400)
  const users = (await call("GET", "/api/v1/admin/users")).json.data
  const me = users.find((u) => u.email === "a@t.test")
  assert.equal((await call("PATCH", `/api/v1/admin/users/${me.id}`, { isActive: false })).status, 400)   // cannot lock yourself/last super out
  assert.equal((await call("PATCH", `/api/v1/admin/users/${me.id}`, { role: "editor" })).status, 400)
  // newly created editor can sign in, then a reset kicks them out
  const l = await fetch(base + "/api/v1/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "new@t.test", password: "long-enough-pass" }) })
  const cookie = l.headers.getSetCookie().map((s) => s.split(";")[0]).join("; ")
  assert.equal((await fetch(base + "/api/v1/admin/colleges", { headers: { cookie } })).status, 200)
  await call("PATCH", `/api/v1/admin/users/${mk.json.data.id}`, { password: "another-long-pass" })
  assert.equal((await fetch(base + "/api/v1/admin/colleges", { headers: { cookie } })).status, 401)
  await call("PATCH", `/api/v1/admin/users/${mk.json.data.id}`, { isActive: false })
  assert.equal((await fetch(base + "/api/v1/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "new@t.test", password: "another-long-pass" }) })).status, 401)
})

test("changing your own password keeps this session and revokes others", async () => {
  who = "counsellor"
  const other = jar.counsellor
  const r = await fetch(base + "/api/v1/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "c2@t.test", password: "pw-for-tests-3" }) })
  const c2 = r.headers.getSetCookie().map((s) => s.split(";")[0]).join("; ")
  jar.c2 = c2; who = "c2"
  assert.equal((await call("POST", "/api/v1/auth/password", { current: "wrong", next: "a-new-long-password" })).status, 400)
  assert.equal((await call("POST", "/api/v1/auth/password", { current: "pw-for-tests-3", next: "short" })).status, 400)
  const before = jar.c2
  assert.equal((await call("POST", "/api/v1/auth/password", { current: "pw-for-tests-3", next: "a-new-long-password" })).status, 200)
  assert.notEqual(jar.c2, before)   // fresh cookies issued
  assert.equal((await call("GET", "/api/v1/auth/whoami")).status, 200)
  assert.equal((await fetch(base + "/api/v1/auth/whoami", { headers: { cookie: before } })).status, 401)
  jar.counsellor = other; who = "super"
})

test("settings: validation, public/private split, SMTP flag", async () => {
  const g = (await call("GET", "/api/v1/admin/settings")).json.data
  assert.ok(g.defs.length > 10); assert.equal(typeof g.smtp, "boolean")
  assert.equal((await call("PUT", "/api/v1/admin/settings", { values: { nope: "x" } })).status, 400)
  assert.equal((await call("PUT", "/api/v1/admin/settings", { values: { lead_notify_emails: "not-an-email" } })).status, 400)
  assert.equal((await call("PUT", "/api/v1/admin/settings", { values: { social_facebook: "javascript:alert(1)" } })).status, 400)
  const s = await call("PUT", "/api/v1/admin/settings", { values: { contact_phone: "+91 99999 00000", announcement_enabled: true, announcement_text: "Admissions open", lead_notify_emails: "boss@t.test, ops@t.test", lead_thanks_message: "We'll call you soon." } })
  assert.equal(s.json.data.saved, 5)
  const pub = (await call("GET", "/api/v1/site-settings", null, { cookies: false })).json.data
  assert.equal(pub.contact_phone, "+91 99999 00000"); assert.equal(pub.announcement_enabled, true)
  assert.equal(pub.lead_notify_emails, undefined)   // private settings never reach the website
  const t = await call("POST", "/api/v1/leads", { name: "Thanks Msg", phone: "9833344455" }, { cookies: false })
  assert.equal(t.json.message, "We'll call you soon.")
  assert.equal((await call("POST", "/api/v1/admin/settings/test-email", { to: "nope" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/settings/test-email", { to: "me@t.test" })).status, 400)   // SMTP not configured in tests
})

test("media: only real images, size capped, deletable, never outside the uploads folder", async () => {
  const send = async (buf, name, extra = {}) => {
    const fd = new FormData(); fd.append("file", new Blob([buf]), name); for (const [k, v] of Object.entries(extra)) fd.append(k, v)
    const r = await fetch(base + "/api/v1/admin/media", { method: "POST", headers: { cookie: jar.super }, body: fd })
    return { status: r.status, json: await r.json() }
  }
  const up = await send(PNG, "My Logo!.png", { folder: "Colleges Logos", alt: "Logo" })
  assert.equal(up.status, 201); assert.match(up.json.data.url, /^\/uploads\/media\/colleges-logos\/my-logo-[0-9a-f]{10}\.png$/)
  // the file is served by the site's /uploads route (not this router); here we check it landed in the uploads folder
  assert.ok(fs.existsSync(path.join(process.env.UPLOAD_DIR, up.json.data.url.replace(/^\/uploads\//, ""))))
  assert.equal((await send(Buffer.from("<svg onload=alert(1)></svg>"), "x.svg")).status, 400)
  assert.equal((await send(Buffer.from("<?php echo 1;"), "shell.png")).status, 400)   // name says png, bytes say otherwise
  assert.equal((await send(Buffer.concat([PNG, Buffer.alloc(5.5 * 1024 * 1024)]), "big.png")).status, 400)
  const noFile = await fetch(base + "/api/v1/admin/media", { method: "POST", headers: { cookie: jar.super } })
  assert.equal(noFile.status, 400)
  assert.equal((await fetch(base + "/api/v1/admin/media", { method: "POST", body: new FormData() })).status, 401)
  const list = (await call("GET", "/api/v1/admin/media")).json
  assert.equal(list.total, 1)
  assert.equal((await call("PATCH", `/api/v1/admin/media/${up.json.data._id}`, { alt: "Better alt" })).status, 200)
  assert.equal((await call("DELETE", `/api/v1/admin/media/${up.json.data._id}`)).status, 200)
  assert.equal((await fetch(base + up.json.data.url)).status, 404)
  // a tampered row must not let delete escape the uploads folder
  const outside = path.join(os.tmpdir(), "cd-outside.txt"); fs.writeFileSync(outside, "keep me")
  await query("insert into media(id,url,filename) values('11111111-1111-4111-8111-111111111111','/uploads/../../cd-outside.txt','x')")
  await call("DELETE", "/api/v1/admin/media/11111111-1111-4111-8111-111111111111")
  assert.ok(fs.existsSync(outside)); fs.rmSync(outside)
  assert.deepEqual(sniffImage(Buffer.from("GIF89a....")), { ext: "gif", mime: "image/gif" })
})

test("site blocks: public sees only published blocks inside their date window", async () => {
  const mk = (b) => call("POST", "/api/v1/admin/blocks", b)
  assert.equal((await mk({ type: "Bad Type" })).status, 400)
  await mk({ type: "hero", title: "Live", status: "published", sortOrder: 2, extra: { cta: "Apply" } })
  await mk({ type: "hero", title: "First", status: "published", sortOrder: 1 })
  await mk({ type: "hero", title: "Hidden draft", status: "draft" })
  await mk({ type: "hero", title: "Expired", status: "published", endsAt: new Date(Date.now() - 1000).toISOString() })
  await mk({ type: "hero", title: "Future", status: "published", startsAt: new Date(Date.now() + 3600e3).toISOString() })
  const { json } = await call("GET", "/api/v1/blocks?type=hero", null, { cookies: false })
  assert.deepEqual(json.data.map((b) => b.title), ["First", "Live"])
  assert.deepEqual(json.data[1].extra, { cta: "Apply" })
  const all = (await call("GET", "/api/v1/admin/blocks?type=hero")).json
  assert.equal(all.total, 5)
  assert.equal((await call("DELETE", `/api/v1/admin/blocks/${all.data[0]._id}`)).status, 200)
})

test("listing pages: filters pick colleges, pinned go first, drafts stay hidden, preview works", async () => {
  const cols = (await call("GET", "/api/v1/admin/colleges?limit=50")).json.data
  const other = cols.find((c) => c.slug === "other-college")
  const mk = await call("POST", "/api/v1/admin/listing-pages", { title: "Best MBA Colleges in Delhi", status: "draft", filters: { city: "Delhi", course: "MBA", junk: "x", minRating: "" }, faqs: [{ question: "q", answer: "a" }], sortBy: "rating" })
  assert.equal(mk.status, 201); assert.equal(mk.json.data.slug, "best-mba-colleges-in-delhi"); assert.deepEqual(mk.json.data.filters, { city: "Delhi", course: "MBA" })
  assert.equal((await call("GET", "/api/v1/listing-pages/best-mba-colleges-in-delhi", null, { cookies: false })).status, 404)   // draft
  const pv = await call("GET", `/api/v1/admin/listing-pages/${mk.json.data._id}/preview`)
  assert.deepEqual(pv.json.data.map((c) => c.name), ["Pub College"])
  await call("PUT", `/api/v1/admin/listing-pages/${mk.json.data._id}`, { status: "published", pinnedIds: [other._id] })
  const page = (await call("GET", "/api/v1/listing-pages/best-mba-colleges-in-delhi", null, { cookies: false })).json.data
  assert.deepEqual(page.colleges.map((c) => c.name), ["Other College", "Pub College"])   // pinned first, then filtered
  assert.deepEqual(page.faqs, [{ question: "q", answer: "a" }])
  assert.deepEqual((await call("GET", "/api/v1/listing-pages", null, { cookies: false })).json.data.map((p) => p.slug), ["best-mba-colleges-in-delhi"])
  const live = await call("POST", "/api/v1/admin/listing-pages/preview", { filters: { exam: "JEE" }, sortBy: "name" })
  assert.deepEqual(live.json.data.map((c) => c.name), ["Other College"])
  assert.equal((await call("POST", "/api/v1/admin/listing-pages", { title: "Best MBA Colleges in Delhi" })).status, 409)
  assert.equal((await call("PUT", `/api/v1/admin/listing-pages/${mk.json.data._id}`, { title: "Renamed title only" })).json.data.slug, "best-mba-colleges-in-delhi")   // slug is not silently rewritten
  assert.equal((await call("DELETE", `/api/v1/admin/listing-pages/${mk.json.data._id}`)).status, 200)
  assert.equal((await call("GET", "/api/v1/listing-pages/best-mba-colleges-in-delhi", null, { cookies: false })).status, 404)
})

test("redirects and page SEO: validation and public lists", async () => {
  assert.equal((await call("POST", "/api/v1/admin/redirects", { fromPath: "old", toPath: "/new" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/redirects", { fromPath: "/old", toPath: "javascript:alert(1)" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/redirects", { fromPath: "/same", toPath: "/same" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/redirects", { fromPath: "/old", toPath: "/new", code: 200 })).status, 400)
  const ok1 = await call("POST", "/api/v1/admin/redirects", { fromPath: "/old", toPath: "/new", code: 301, isActive: true })
  assert.equal(ok1.status, 201)
  assert.equal((await call("POST", "/api/v1/admin/redirects", { fromPath: "/old", toPath: "/other" })).status, 409)
  await call("POST", "/api/v1/admin/redirects", { fromPath: "/off", toPath: "https://example.com/x", isActive: false })
  assert.deepEqual((await call("GET", "/api/v1/redirects", null, { cookies: false })).json.data, [{ from: "/old", to: "/new", code: 301 }])
  await call("POST", "/api/v1/redirects/hit", { from: "/old" }, { cookies: false })
  assert.equal((await row("select hits from redirects where from_path='/old'")).hits, 1)
  assert.equal((await call("POST", "/api/v1/admin/page-seo", { path: "about" })).status, 400)
  await call("POST", "/api/v1/admin/page-seo", { path: "/about", title: "About us", noindex: false })
  assert.equal((await call("GET", "/api/v1/page-seo?path=/about", null, { cookies: false })).json.data.title, "About us")
  assert.equal((await call("GET", "/api/v1/page-seo?path=/missing", null, { cookies: false })).json.data, null)
})

test("automation helpers: conditions, templates, webhook safety", async () => {
  assert.ok(matches([{ field: "course", op: "eq", value: "mba" }, { field: "city", op: "in", value: "Delhi, Noida" }], { course: "MBA", city: "noida" }))
  assert.ok(!matches([{ field: "examScore", op: "gte", value: "90" }], { examScore: "85" }))
  assert.ok(matches([{ field: "email", op: "empty" }], { email: "" }) && matches([{ field: "college", op: "contains", value: "fms" }], { college: "FMS Delhi" }))
  assert.equal(renderTemplate("Hi {{name}}\n{{missing}}!", { name: "A\r\nB" }), "Hi A B\n!")
  for (const u of ["http://example.com", "https://localhost/x", "https://127.0.0.1/x", "https://10.0.0.5/x", "https://169.254.169.254/latest", "https://[::1]/x", "ftp://x.com", "nonsense"])
    await assert.rejects(() => assertPublicUrl(u), u)
  assert.deepEqual(splitSql("-- c\nCREATE TABLE a (x int);\n\nCREATE TABLE b (y int);\n"), ["CREATE TABLE a (x int)", "CREATE TABLE b (y int)"])
})

test("automations: validation, auto-assign (least busy), set status, conditions, runs log, auto-approve", async () => {
  const meta = (await call("GET", "/api/v1/admin/automations/meta")).json.data
  assert.ok(meta.events["lead.created"] && meta.actions.assign)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "", event: "lead.created", action: "assign" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "bogus", action: "assign" })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "review.submitted", action: "assign" })).status, 400)   // wrong action for trigger
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "lead.created", action: "webhook", config: { url: "http://insecure.example" } })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "lead.created", action: "email", config: {} })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "lead.created", action: "set_status", config: { status: "nope" } })).status, 400)
  assert.equal((await call("POST", "/api/v1/admin/automations", { name: "x", event: "lead.created", action: "assign", conditions: [{ field: "a b", op: "eq" }] })).status, 400)

  const assign = await call("POST", "/api/v1/admin/automations", { name: "Assign all", event: "lead.created", action: "assign", config: {} })
  assert.equal(assign.status, 201)
  const tag = await call("POST", "/api/v1/admin/automations", { name: "MBA gets interested", event: "lead.created", action: "set_status", config: { status: "interested" }, conditions: [{ field: "course", op: "eq", value: "MBA" }] })
  assert.equal(tag.status, 201)
  await call("POST", "/api/v1/leads", { name: "Auto One", phone: "9844455566", course: "MBA" }, { cookies: false })
  const one = await waitFor(async () => { const l = await row("select * from leads where phone='9844455566'"); return l?.assigned_to && l.status === "interested" ? l : null })
  assert.ok(one, "MBA lead was assigned and set to interested")
  await call("POST", "/api/v1/leads", { name: "Auto Two", phone: "9855566677", course: "BBA" }, { cookies: false })
  const two = await waitFor(async () => { const l = await row("select * from leads where phone='9855566677'"); return l?.assigned_to ? l : null })
  assert.ok(two); assert.equal(two.status, "new")   // condition did not match
  assert.notEqual(one.assigned_to, two.assigned_to)   // least-busy rotation across the two counsellors
  const runs = (await call("GET", `/api/v1/admin/automation-runs?automationId=${assign.json.data._id}`)).json
  assert.ok(runs.total >= 2 && runs.data.every((r) => r.ok))
  assert.equal((await row("select run_count n from automations where id=?", [assign.json.data._id])).n >= 2, true)

  // a failing email is recorded, never thrown at the visitor
  const mail = await call("POST", "/api/v1/admin/automations", { name: "Mail", event: "lead.created", action: "email", config: { to: "notify", subject: "Lead {{name}}" } })
  const r = await call("POST", "/api/v1/leads", { name: "Mail Lead", phone: "9866677788" }, { cookies: false })
  assert.equal(r.status, 201)
  const failed = await waitFor(async () => (await row("select * from automation_runs where automation_id=? and ok=0", [mail.json.data._id])))
  assert.ok(failed); assert.match(failed.message, /SMTP/)
  assert.equal((await call("POST", `/api/v1/admin/automations/${mail.json.data._id}/test`)).status, 400)
  assert.equal((await call("POST", `/api/v1/admin/automations/${assign.json.data._id}/test`)).status, 400)   // tests only for email/webhook

  // auto-approve good reviews, leave low/link ones
  await call("POST", "/api/v1/admin/automations", { name: "Approve 4+", event: "review.submitted", action: "approve", config: { minRating: 4 } })
  for (const [u, rating, comment] of [["Good", 5, "Really good faculty and placement."], ["Low", 2, "Facilities were not what I expected."], ["Spam", 5, "Great! visit www.spam.example now"]])
    await call("POST", "/api/v1/reviews", { collegeSlug: "other-college", userName: u, rating, comment }, { cookies: false })
  await waitFor(async () => (await row("select approval from reviews where user_name='Good'"))?.approval === "approved")
  assert.equal((await row("select approval from reviews where user_name='Good'")).approval, "approved")
  assert.equal((await row("select approval from reviews where user_name='Low'")).approval, "pending")
  assert.equal((await row("select approval from reviews where user_name='Spam'")).approval, "pending")
  assert.equal(Number((await row("select rating from colleges where slug='other-college'")).rating), 5)

  // disable: no more runs
  await call("PUT", `/api/v1/admin/automations/${assign.json.data._id}`, { isEnabled: false })
  const n0 = (await row("select run_count n from automations where id=?", [assign.json.data._id])).n
  await call("POST", "/api/v1/leads", { name: "After Off", phone: "9877788899" }, { cookies: false })
  await new Promise((r) => setTimeout(r, 400))
  assert.equal((await row("select run_count n from automations where id=?", [assign.json.data._id])).n, n0)
  assert.equal((await call("DELETE", `/api/v1/admin/automations/${tag.json.data._id}`)).status, 200)
})

test("follow-up reminders fire once through the scheduler", async () => {
  const lead = await row("select id from leads where phone='9855566677'")
  await call("POST", "/api/v1/admin/automations", { name: "Reminder log", event: "lead.followup_due", action: "set_status", config: { status: "contacted" } })
  await call("PATCH", `/api/v1/admin/leads/${lead.id}`, { followUpAt: new Date(Date.now() - 1000).toISOString() })
  assert.ok((await call("GET", "/api/v1/admin/leads?followUp=due")).json.total >= 1)
  await tick(); await tick()
  assert.equal((await row("select status from leads where id=?", [lead.id])).status, "contacted")
  assert.equal((await query("select * from lead_events where lead_id=? and kind='reminder'", [lead.id])).rows.length, 1)   // second tick did not repeat it
})

test("dashboard stats add up", async () => {
  const s = (await call("GET", "/api/v1/admin/stats")).json.data
  assert.equal(s.leads.perDay.length, 14); assert.ok(s.leads.total >= 5); assert.ok(s.leads.today >= 1)
  assert.ok(s.leads.byStatus && Array.isArray(s.leads.bySource)); assert.equal(typeof s.smtp, "boolean")
  assert.equal(s.leads.perDay.reduce((a, d) => a + d.leads, 0) <= s.leads.total, true)
  assert.ok(s.colleges.published >= 2 && s.automation.enabled >= 1)
  who = "counsellor"; assert.equal((await call("GET", "/api/v1/admin/stats")).status, 200); who = "super"
})

test("seo keyword plan is admin-only, creatable and updatable", async () => {
  assert.equal((await call("GET", "/api/v1/admin/seo-keywords", null, { cookies: false })).status, 401)
  const c = await call("POST", "/api/v1/admin/seo-keywords", { keyword: "test keyword", cluster: "t", targetPage: "/x" })
  assert.equal(c.status, 201)
  assert.equal((await call("POST", "/api/v1/admin/seo-keywords", { keyword: "TEST keyword" })).status, 409)
  const id = c.json.data.id
  assert.ok((await call("GET", "/api/v1/admin/seo-keywords?status=to_build")).json.data.some((k) => k.keyword === "test keyword"))
  const up = await call("PATCH", `/api/v1/admin/seo-keywords/${id}`, { status: "built", currentPosition: 12.5, clicks28d: "" })
  assert.equal(up.json.data.status, "built"); assert.equal(Number(up.json.data.current_position), 12.5); assert.equal(up.json.data.clicks_28d, null)
  assert.equal((await call("PATCH", `/api/v1/admin/seo-keywords/${id}`, { status: "bogus" })).status, 400)
  assert.equal((await call("DELETE", `/api/v1/admin/seo-keywords/${id}`)).status, 200)
})

test("activity log records who did what; backup has everything but password hashes", async () => {
  const a = (await call("GET", "/api/v1/admin/activity?limit=100")).json
  assert.ok(a.data.some((x) => x.action === "create" && x.entity === "colleges" && x.who === "Anita Admin"))
  const r = await fetch(base + "/api/v1/admin/backup.json", { headers: { cookie: jar.super } })
  assert.equal(r.status, 200); assert.match(r.headers.get("content-disposition"), /collegedelhi-backup/)
  const text = await r.text()
  assert.ok(!text.includes("password_hash") && !text.includes("$2a$"))
  const b = JSON.parse(text)
  assert.ok(b.colleges.length >= 3 && b.leads.length >= 5 && b.admins.length >= 4 && Array.isArray(b.automations))
})

test("malformed JSON and unknown routes answer cleanly", async () => {
  const r = await fetch(base + "/api/v1/leads", { method: "POST", headers: { "content-type": "application/json" }, body: "{bad" })
  assert.equal(r.status, 400)
  assert.equal((await call("GET", "/api/v1/nothing-here", null, { cookies: false })).status, 404)
})

test("logout revokes the session everywhere", async () => {
  who = "counsellor"
  const old = jar.counsellor
  await call("POST", "/api/v1/auth/logout")
  jar.counsellor = old
  assert.equal((await call("GET", "/api/v1/admin/leads")).status, 401)
  who = "super"
})
