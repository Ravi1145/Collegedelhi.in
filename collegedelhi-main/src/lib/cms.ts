// Read-only helpers for content the admin controls (listing pages, site settings).
// Every call fails soft: if the API is down the site keeps working and these return empty values.
import { BACKEND_URL, backendFetch, fetchRecord } from "@/lib/backend"

export interface ListingCollege {
  slug: string
  name: string
  short_name?: string | null
  city?: string | null
  type?: string | null
  stream?: string | null
  rating?: number | null
  review_count?: number | null
  nirf_rank?: number | null
  fees_min?: number | null
  fees_max?: number | null
  avg_placement?: number | null
  highest_pkg?: number | null
}

export interface ListingPage {
  slug: string
  title: string
  h1: string
  intro: string
  body: string
  faqs: { question: string; answer: string }[]
  metaTitle: string
  metaDesc: string
  noindex: boolean
  colleges: ListingCollege[]
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await backendFetch(`${BACKEND_URL}${path}`, { next: { revalidate: 120 } })
    if (!res.ok) return null
    const json = await res.json()
    return (json.data ?? null) as T | null
  } catch {
    return null
  }
}

export async function getListingPage(slug: string): Promise<ListingPage | null> {
  const p = await fetchRecord(`/listing-pages/${encodeURIComponent(slug)}`, 120)
  if (!p) return null
  const faqs = Array.isArray(p.faqs) ? (p.faqs as Record<string, unknown>[]) : []
  return {
    slug: String(p.slug),
    title: String(p.title ?? ""),
    h1: String(p.h1 || p.title || ""),
    intro: String(p.intro ?? ""),
    body: String(p.body ?? ""),
    faqs: faqs
      .map((f) => ({ question: String(f.question ?? f.q ?? ""), answer: String(f.answer ?? f.a ?? "") }))
      .filter((f) => f.question && f.answer),
    metaTitle: String(p.metaTitle ?? p.meta_title ?? ""),
    metaDesc: String(p.metaDesc ?? p.meta_desc ?? ""),
    noindex: Boolean(p.noindex),
    colleges: Array.isArray(p.colleges) ? (p.colleges as ListingCollege[]) : [],
  }
}

export async function getListingPageSlugs(): Promise<{ slug: string; noindex: boolean; updatedAt?: string }[]> {
  const rows = await get<{ slug: string; noindex: boolean; updatedAt?: string }[]>("/listing-pages")
  return Array.isArray(rows) ? rows : []
}

export async function getPublicSettings(): Promise<Record<string, string>> {
  return (await get<Record<string, string>>("/site-settings")) ?? {}
}
