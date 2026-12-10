// Builds the admin as static files and copies them to ../api/admin-dist (served by the API at /admin).
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const out = path.resolve(root, "../api/admin-dist")
const run = spawnSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], { cwd: root, stdio: "inherit", env: { ...process.env, ADMIN_EXPORT: "1" } })
if (run.status !== 0) process.exit(run.status ?? 1)
fs.rmSync(out, { recursive: true, force: true })
fs.cpSync(path.join(root, "out"), out, { recursive: true })
console.log(`[export] admin copied to ${out}`)
