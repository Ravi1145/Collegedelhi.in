// Creates the first super admin when the admins table is empty.
// Hosts without a shell can set SEED_ADMIN_EMAIL + SEED_ADMIN_PASSWORD in the environment: the first start creates the account.
// Remove SEED_ADMIN_PASSWORD from the environment afterwards.
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { fileURLToPath } from "node:url"
import { query, newId } from "./db.js"
import { hash } from "./auth.js"

const here = path.dirname(fileURLToPath(import.meta.url))

export async function bootstrapAdmin({ log = () => {}, requirePassword = false } = {}) {
  const { rows } = await query("select 1 from admins limit 1")
  if (rows.length) return false
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@collegedelhi.in").toLowerCase()
  let pw = process.env.SEED_ADMIN_PASSWORD
  if (!pw && requirePassword) return false   // on server start, never invent a password nobody will see
  const generated = !pw
  pw ||= crypto.randomBytes(12).toString("base64url")
  if (pw.length < 10) throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters")
  await query("insert into admins (id,email,name,password_hash,role) values (?,?,?,?,'super_admin')", [newId(), email, "Admin", await hash(pw)])
  if (generated) {
    fs.writeFileSync(path.resolve(here, "../.admin-credentials.local"), `email=${email}\npassword=${pw}\n`)
    log("[seed] admin created; credentials written to api/.admin-credentials.local (delete it after you save the password)")
  } else log(`[seed] admin created: ${email}`)
  return true
}
