// Single source of truth for the site's public origin (no trailing slash).
// Set NEXT_PUBLIC_BASE_URL per environment; the fallback is the production domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.collegedelhi.in").replace(/\/+$/, "")

export const SITE_DOMAIN = "collegedelhi.in"
