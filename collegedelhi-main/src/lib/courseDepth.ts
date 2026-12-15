// A course page with very little written content (most of them today) is kept out of Google's index
// until it is filled in, so thin pages do not drag down how Google rates the whole site.
const SKIP = new Set(["slug", "meta_title", "meta_desc", "seo_keywords", "image", "image_url", "_id", "createdAt", "updatedAt", "status", "approvalStatus", "level", "stream", "mode"])
const MIN_WORDS = 350

function words(v: unknown, key = ""): number {
  if (SKIP.has(key)) return 0
  if (typeof v === "string") return v.split(/\s+/).filter(Boolean).length
  if (Array.isArray(v)) return v.reduce((n: number, x) => n + words(x), 0)
  if (v && typeof v === "object") return Object.entries(v).reduce((n, [k, x]) => n + words(x, k), 0)
  return 0
}

export const courseWords = (course: unknown): number => words(course)
export const isThinCourse = (course: unknown): boolean => courseWords(course) < MIN_WORDS
