import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildApp } from "./app.js"
import { config } from "./config.js"
import { bootstrapAdmin } from "./bootstrap.js"
import { query } from "./db.js"
import { contentStatements } from "./seed-lib.js"

// Hosts without a shell (Hostinger Node.js): tables are created by buildApp (migrations), and the starter content
// is loaded once on the very first start. It never runs again after that, and never if there is already content,
// so it cannot overwrite anything edited in the admin.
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

// If UPLOAD_DIR points outside the app folder (so redeploys never wipe uploaded images), copy the bundled starter
// images there once. Existing files are never overwritten.
const here = path.dirname(fileURLToPath(import.meta.url))
const bundledUploads = path.resolve(here, "../uploads")
if (path.resolve(config.uploadDir) !== bundledUploads && fs.existsSync(bundledUploads)) {
  try {
    fs.mkdirSync(config.uploadDir, { recursive: true })
    fs.cpSync(bundledUploads, config.uploadDir, { recursive: true, force: false, errorOnExist: false })
  } catch (e) {
    console.warn("[uploads] could not copy starter images:", e.message)
  }
}

const app = await buildApp({ scheduler: true })
await seedOnFirstStart()
await bootstrapAdmin({ log: console.log, requirePassword: true })   // only when SEED_ADMIN_PASSWORD is set and there is no admin yet
app.listen(config.port, () => console.log(`[api] listening on :${config.port}`))
