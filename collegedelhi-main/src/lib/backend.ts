// Single place that decides which backend the site talks to.
// Set NEXT_PUBLIC_API_URL (e.g. http://localhost:5001/api) to use the new Delhi API; otherwise the old live backend is used.
export const BACKEND_URL: string = process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
  ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")
  : "https://college-delhi-backend.vercel.app/api"
