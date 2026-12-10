/**
 * Server-side cached data for the header mega-menus (ported from CollegePune).
 * The menu is identical for every visitor, so it is fetched once on the server, cached,
 * trimmed to the fields the menu renders, and handed to <Header> as props. The browser
 * fetches none of it. Non-NCR colleges are dropped.
 */
import { unstable_cache } from "next/cache"
import { onlyNcr } from "@/lib/ncr"
import { BACKEND_URL } from "@/lib/backend"

export const NAV_REVALIDATE_SECONDS = 600

const BACKEND_API = (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
  ? process.env.NEXT_PUBLIC_API_URL
  : BACKEND_URL
).replace(/\/+$/, "")

const TIMEOUT_MS = process.env.NEXT_PHASE === "phase-production-build" ? 55_000 : 25_000

export interface NavCollege { _id: string; name: string; slug: string; stream?: string }
export interface NavCourse  { _id: string; name: string; slug: string; stream?: string; level?: string }
export interface NavExam    { _id: string; name: string; slug: string; category?: string; streams?: string[] }
export interface NavMenuData { colleges: NavCollege[]; courses: NavCourse[]; exams: NavExam[] }

export const EMPTY_NAV_MENU: NavMenuData = { colleges: [], courses: [], exams: [] }

let lastGood: NavMenuData = EMPTY_NAV_MENU

async function fetchList(path: string): Promise<Record<string, unknown>[]> {
  try {
    const res = await fetch(`${BACKEND_API}${path}`, {
      next: { revalidate: NAV_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.success && Array.isArray(data.data) ? data.data : []
  } catch {
    return []
  }
}

async function fetchNavMenu(): Promise<NavMenuData> {
  const [colleges, courses, exams] = await Promise.all([
    fetchList("/colleges?status=published&limit=250&fields=list"),
    fetchList("/courses?status=published&limit=250"),
    fetchList("/exams?status=published&limit=250"),
  ])

  const data: NavMenuData = {
    colleges: onlyNcr(colleges as Array<Record<string, unknown> & { city?: string }>)
      .map((c) => ({ _id: String(c._id ?? ""), name: String(c.name ?? ""), slug: String(c.slug ?? ""), stream: c.stream as string | undefined }))
      .filter((c) => c.name && c.slug),
    courses: courses
      .map((c) => ({ _id: String(c._id ?? ""), name: String(c.name ?? ""), slug: String(c.slug ?? ""), stream: c.stream as string | undefined, level: c.level as string | undefined }))
      .filter((c) => c.name && c.slug),
    exams: exams
      .map((e) => ({ _id: String(e._id ?? ""), name: String(e.name ?? ""), slug: String(e.slug ?? ""), category: e.category as string | undefined, streams: e.streams as string[] | undefined }))
      .filter((e) => e.name && e.slug),
  }

  // An empty menu on every page is worse than a slightly stale one.
  if (!data.colleges.length && !data.courses.length && !data.exams.length) return lastGood
  lastGood = data
  return data
}

let cached: { data: NavMenuData; at: number } | null = null
let inFlight: Promise<NavMenuData> | null = null

// One backend request per worker per TTL; concurrent callers share the same promise.
async function fetchNavMenuDeduped(): Promise<NavMenuData> {
  if (cached && Date.now() - cached.at < NAV_REVALIDATE_SECONDS * 1000) return cached.data
  if (inFlight) return inFlight
  inFlight = fetchNavMenu()
    .then((data) => {
      if (data.colleges.length || data.courses.length || data.exams.length) cached = { data, at: Date.now() }
      return data
    })
    .finally(() => { inFlight = null })
  return inFlight
}

export const getNavMenu = unstable_cache(fetchNavMenuDeduped, ["nav-menu-v1"], {
  revalidate: NAV_REVALIDATE_SECONDS,
  tags: ["colleges", "courses", "exams"],
})
