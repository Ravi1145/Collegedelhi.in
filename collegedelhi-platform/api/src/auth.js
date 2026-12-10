import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { query } from "./db.js"
import { config } from "./config.js"

const cookieOpts = (maxAgeMs) => ({
  httpOnly: true,
  secure: config.prod,
  sameSite: "lax",   // the admin is served from the same origin as the API
  path: "/",
  maxAge: maxAgeMs,
})

export const hash = (pw) => bcrypt.hash(pw, 12)

export function issueCookies(res, admin) {
  const base = { sub: admin.id, tv: admin.token_version }
  const access = jwt.sign({ ...base, k: "access" }, config.jwtSecret, { expiresIn: `${config.accessMinutes}m` })
  const refresh = jwt.sign({ ...base, k: "refresh" }, config.jwtSecret, { expiresIn: `${config.refreshDays}d` })
  res.cookie("cd_access", access, cookieOpts(config.accessMinutes * 60e3))
  res.cookie("cd_refresh", refresh, cookieOpts(config.refreshDays * 864e5))
}
export function clearCookies(res) {
  res.clearCookie("cd_access", { path: "/" })
  res.clearCookie("cd_refresh", { path: "/" })
}

async function adminFromToken(token, kind) {
  if (!token) return null
  let p
  try { p = jwt.verify(token, config.jwtSecret) } catch { return null }
  if (p.k !== kind) return null
  const { rows } = await query("select id,email,name,role,token_version,is_active from admins where id=?", [p.sub])
  const a = rows[0]
  if (!a || !a.is_active || a.token_version !== p.tv) return null   // password change / logout-all revokes
  return a
}
export const adminFromRefresh = (req) => adminFromToken(req.cookies?.cd_refresh, "refresh")

// Declarative policy: which roles may use each action.
export const POLICY = {
  content: ["super_admin", "editor"],
  moderate: ["super_admin", "editor"],
  leads: ["super_admin", "counsellor"],
  admins: ["super_admin"],
  automation: ["super_admin"],
  any: ["super_admin", "editor", "counsellor"],
  settings: ["super_admin"],
}

export function authorize(action) {
  const roles = POLICY[action]
  if (!roles) throw new Error(`unknown policy action: ${action}`)
  return async (req, res, next) => {
    const a = await adminFromToken(req.cookies?.cd_access, "access")
    if (!a) return res.status(401).json({ success: false, message: "Not signed in" })
    if (!roles.includes(a.role)) return res.status(403).json({ success: false, message: "Not allowed" })
    req.admin = a
    next()
  }
}

// Crude in-memory login throttle (per IP+email). Replace with a shared store if you run many instances.
const tries = new Map()
export function loginLimiter(req, res, next) {
  const key = `${req.ip}|${String(req.body?.email || "").toLowerCase()}`
  const now = Date.now()
  const rec = (tries.get(key) || []).filter((t) => now - t < 15 * 60e3)
  if (rec.length >= 8) return res.status(429).json({ success: false, message: "Too many attempts. Try again in 15 minutes." })
  rec.push(now); tries.set(key, rec)
  next()
}
export const clearTries = (req) => tries.delete(`${req.ip}|${String(req.body?.email || "").toLowerCase()}`)
