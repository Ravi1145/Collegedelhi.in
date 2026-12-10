// Applies any pending files in api/sql to the configured MySQL database.
import { initDb, applied, closeDb } from "./db.js"

await initDb()
console.log(`[migrate] applied: ${(await applied()).join(", ") || "none"}`)
await closeDb()
process.exit(0)
