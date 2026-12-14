// Admin > Redirects is applied where a page would otherwise be "not found".
import { notFound, permanentRedirect, redirect } from "next/navigation"
import { BACKEND_URL, backendFetch } from "@/lib/backend"

type Rule = { from: string; to: string; code: number }

const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p)
const decode = (p: string) => { try { return decodeURIComponent(p) } catch { return p } }

export async function getRedirects(): Promise<Rule[]> {
  try {
    const res = await backendFetch(`${BACKEND_URL}/redirects`, { next: { revalidate: 300 } })
    return res.ok ? (await res.json()).data ?? [] : []
  } catch { return [] }
}

/** Follow an admin redirect for this path, else 404. */
export async function redirectOrNotFound(path: string): Promise<never> {
  const here = trim(decode(path)).toLowerCase()
  const rule = (await getRedirects()).find((r) => trim(decode(r.from)).toLowerCase() === here)
  if (rule && trim(rule.to).toLowerCase() !== here) {
    if (rule.code === 301 || rule.code === 308) permanentRedirect(rule.to)
    redirect(rule.to)
  }
  notFound()
}
