// Loads the starter content and creates the first super admin. Safe to run again.
// First admin: email from SEED_ADMIN_EMAIL, password from SEED_ADMIN_PASSWORD (or a random one written to api/.admin-credentials.local).
import { initDb, query, closeDb } from "./db.js"
import { contentStatements } from "./seed-lib.js"
import { bootstrapAdmin } from "./bootstrap.js"

await initDb()
const statements = contentStatements()
for (const s of statements) await query(s.sql, s.params)
console.log(`[seed] ${statements.length} statements applied`)
await bootstrapAdmin({ log: console.log })
await closeDb()
process.exit(0)
