export type Me = { id: string; email: string; name: string; role: "super_admin" | "editor" | "counsellor" }

async function raw(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = { ...((init.headers as Record<string, string>) || {}) }
  if (typeof init.body === "string") headers["content-type"] = "application/json"   // FormData sets its own boundary
  return fetch(path, { ...init, credentials: "same-origin", headers })
}

// One automatic refresh on 401, then give up.
export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  let r = await raw(path, init)
  if (r.status === 401 && !/\/auth\/(login|refresh|logout)/.test(path)) {
    const rf = await raw("/api/v1/auth/refresh", { method: "POST" })
    if (rf.ok) r = await raw(path, init)
    // Session is over: ask to sign in again on top of the page, so typed work stays put
    if (r.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("cd-signed-out"))
  }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.message || `Request failed (${r.status})`), { status: r.status, body: j })
  return j
}
export const post = (p: string, body?: unknown) => api(p, { method: "POST", body: JSON.stringify(body ?? {}) })
export const put = (p: string, body: unknown) => api(p, { method: "PUT", body: JSON.stringify(body) })
export const patch = (p: string, body: unknown) => api(p, { method: "PATCH", body: JSON.stringify(body) })
export const del = (p: string) => api(p, { method: "DELETE" })

export async function upload(file: File, folder = "general", alt = ""): Promise<{ url: string; _id: string }> {
  const fd = new FormData()
  fd.append("file", file); fd.append("folder", folder); fd.append("alt", alt)
  const r = await api("/api/v1/admin/media", { method: "POST", body: fd })
  return r.data
}

export const qs = (o: Record<string, string | number | undefined | null | boolean>) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== "" && v !== false) p.set(k, String(v))
  return p.toString()
}
export const fmtDate = (s?: string | null) => (s ? new Date(s).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—")
// <input type="datetime-local"> works in local time; the API stores UTC.
export const toLocalInput = (s?: string | null) => { if (!s) return ""; const d = new Date(s); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
export const fromLocalInput = (s: string) => (s ? new Date(s).toISOString() : null)
