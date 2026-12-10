import { query, newId } from "./db.js"

export const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
export const ok = (res, data, extra = {}) => res.json({ success: true, data, ...extra })
export const fail = (res, code, message) => res.status(code).json({ success: false, message })
export const pageOf = (req, max = 200) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), max)
  const page = Math.max(parseInt(req.query.page) || 1, 1)
  return { limit, page, offset: (page - 1) * limit }
}
export const paging = (total, page, limit) => ({ total, page, totalPages: Math.max(1, Math.ceil(total / limit)) })
export const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
export const one = async (sql, p) => (await query(sql, p)).rows[0]
export const byId = (table, id) => one(`select * from \`${table}\` where id=?`, [id])
export const like = (s) => `%${String(s).replace(/[\\%_]/g, "\\$&")}%`

const q = (c) => "`" + String(c).replace(/`/g, "") + "`"

// INSERT a row (generates the UUID id). Returns the id.
export async function insert(table, row) {
  const id = row.id || newId()
  const data = { ...row, id }
  const cols = Object.keys(data)
  await query(`insert into ${q(table)} (${cols.map(q).join(",")}) values (${cols.map(() => "?").join(",")})`, cols.map((c) => data[c]))
  return id
}
export async function update(table, id, row) {
  const cols = Object.keys(row)
  if (!cols.length) return 0
  const r = await query(`update ${q(table)} set ${cols.map((c) => `${q(c)}=?`).join(",")} where id=?`, [...cols.map((c) => row[c]), id])
  return r.affected
}

export const log = (req, action, entity, id, detail = "") =>
  query("insert into activity_log(admin_id,action,entity,entity_id,detail) values(?,?,?,?,?)", [req.admin?.id || null, action, entity, String(id || ""), String(detail).slice(0, 500)]).catch(() => {})

// Small in-memory per-IP limiter for public POST endpoints (bots hammering forms).
export function rateLimit(max, windowMs, name = "") {
  const hits = new Map()
  return (req, res, next) => {
    const now = Date.now()
    const key = `${name}|${req.ip}`
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs)
    if (recent.length >= max) return fail(res, 429, "Too many requests. Please try again later.")
    recent.push(now); hits.set(key, recent)
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
    next()
  }
}

// Start of today in India (IST = UTC+5:30), as a UTC Date.
export function istDayStart(offsetDays = 0, now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60e3)
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + offsetDays) - 330 * 60e3)
}

// Recalculate a college's rating from its approved reviews.
export async function recalcRating(collegeId) {
  if (!collegeId) return
  await query(
    `update colleges set
       rating=coalesce((select round(avg(rating),1) from reviews where college_id=? and approval='approved'),0),
       review_count=(select count(*) from reviews where college_id=? and approval='approved')
     where id=?`, [collegeId, collegeId, collegeId])
}
