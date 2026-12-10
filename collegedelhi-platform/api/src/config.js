import "./env.js"
// Typed env: fail at boot rather than run with a guessable secret.
const prod = process.env.NODE_ENV === "production"
const secret = process.env.JWT_SECRET
if (prod && (!secret || secret.length < 32)) {
  console.error("JWT_SECRET (32+ chars) is required in production")
  process.exit(1)
}
import path from "node:path"
import { fileURLToPath } from "node:url"
const here = path.dirname(fileURLToPath(import.meta.url))
export const config = {
  prod,
  port: Number(process.env.PORT || 5001),
  jwtSecret: secret || "dev-only-secret-change-me-dev-only-secret",
  // Comma-separated list of allowed browser origins.
  origins: (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3100").split(",").map((s) => s.trim()),
  // Uploaded images. On a host that wipes the app folder on redeploy, point UPLOAD_DIR at a permanent folder.
  uploadDir: path.resolve(process.env.UPLOAD_DIR || path.join(here, "../uploads")),
  adminDir: path.resolve(process.env.ADMIN_DIR || path.join(here, "../admin-dist")),
  accessMinutes: 30,
  refreshDays: 7,
}
