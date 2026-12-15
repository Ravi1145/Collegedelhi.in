// Hand-written pages and data files use short slugs of their own. This maps each to the real college record;
// null means we have no record for that college yet, so the link goes to the college list instead of a 404.
// When such a college is added in the admin, delete its line in college-aliases.json.
import aliases from "@/data/college-aliases.json"

const map = aliases as Record<string, string | null>

export const realCollegeSlug = (slug: string): string | null => (slug in map ? map[slug] : slug)

// True for a second record of a college that already has a main record (e.g. fms-delhi). Lists and the
// sitemap skip these, and the page itself redirects to the main record.
export const isDuplicateCollege = (slug: string): boolean => typeof map[slug] === "string" && map[slug] !== slug

export function collegeHref(slug: string | null | undefined): string {
  const real = slug ? realCollegeSlug(slug) : null
  return real ? `/colleges/${real}` : "/colleges"
}
