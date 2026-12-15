// Server-only metadata: Page SEO overrides from the admin win, then the admission year and length limits apply.
import type { Metadata } from "next"
import { generateMetadata as baseMetadata } from "@/lib/seo"
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { clip, clipTitle, forAdmissionYear } from "@/lib/text"

type Args = Parameters<typeof baseMetadata>[0] & {
  /** Text written by an editor: never shortened (only the admission year is kept current). */
  exact?: { title?: boolean; description?: boolean }
  /** Keep the page out of Google until it has enough content. */
  noindex?: boolean
  /** The text names a real year on purpose (e.g. CAT 2026 is the exam for 2027 admission): do not move it to the admission year. */
  keepYears?: boolean
}

async function override(path: string): Promise<{ title?: string; description?: string; ogImage?: string; noindex?: boolean } | null> {
  try {
    const res = await backendFetch(`${BACKEND_URL}/page-seo?path=${encodeURIComponent(path || "/")}`, { next: { revalidate: 300 } })
    if (!res.ok) return null
    return (await res.json()).data ?? null
  } catch { return null }
}

export async function pageMeta({ exact, noindex, keepYears, ...args }: Args): Promise<Metadata> {
  const o = await override(args.path || "/")
  const dated = !keepYears && !(args.path || "").includes("2026")   // pages whose URL says 2026 are about 2026
  const year = (s: string) => (dated ? forAdmissionYear(s) : s)
  const title = o?.title || (exact?.title ? year(args.title) : clipTitle(year(args.title)))
  const description = o?.description || (exact?.description ? year(args.description) : clip(year(args.description), 158))
  const meta = baseMetadata({ ...args, title, description, keywords: args.keywords?.map(year), ogImage: o?.ogImage || args.ogImage })
  meta.keywords = (meta.keywords as string[]).map(year)
  return o?.noindex || noindex ? { ...meta, robots: { index: false, follow: true } } : meta
}

/** For pages with fixed metadata: `export const generateMetadata = staticMetadata({...})` */
export const staticMetadata = (args: Args) => () => pageMeta(args)
