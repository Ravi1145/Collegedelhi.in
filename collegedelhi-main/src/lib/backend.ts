// Single place that decides which backend the site talks to.
// Set NEXT_PUBLIC_API_URL to the Delhi API, e.g. https://api.collegedelhi.in/api (it is baked in at build time).
// There is no fallback to any older backend. In development it defaults to the local API; in production, if the
// variable is missing, requests fail soft (the site shows its built-in data) and one warning is logged.
const configured = process.env.NEXT_PUBLIC_API_URL?.startsWith("http") ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "") : ""

if (!configured && process.env.NODE_ENV === "production") {
  console.warn("[backend] NEXT_PUBLIC_API_URL is not set; API-backed content will be empty.")
}

export const BACKEND_URL: string = configured || (process.env.NODE_ENV === "production" ? "http://127.0.0.1:9/api" : "http://localhost:5001/api")
