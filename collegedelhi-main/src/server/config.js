// Settings read from environment variables. Values are read lazily so `next build` works without secrets;
// in production a missing/short JWT_SECRET is refused the first time it is needed (a sign-in attempt).
import path from "node:path"

export const config = {
  get prod() { return process.env.NODE_ENV === "production" },
  get jwtSecret() {
    const s = process.env.JWT_SECRET
    if (this.prod && (!s || s.length < 32)) throw new Error("JWT_SECRET (32+ chars) is required in production")
    return s || "dev-only-secret-change-me-dev-only-secret"
  },
  // Extra browser origins allowed to call the API (the site's own origin is always allowed).
  get origins() { return (process.env.CORS_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean) },
  // Uploaded images. On a host that wipes the app folder on redeploy, point UPLOAD_DIR at a permanent folder.
  get uploadDir() { return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads")) },
  accessMinutes: 30,
  refreshDays: 7,
}
