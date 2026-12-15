import { isDuplicateCollege } from "@/lib/collegeLink"

// CollegeDelhi covers Delhi NCR. The shared backend can hold colleges from elsewhere
// (e.g. IIM Ahmedabad is published there with city "Ahmedabad"); keep them off Delhi pages.
const NCR_CITIES = [
  "delhi", "new delhi", "noida", "greater noida", "gurgaon", "gurugram",
  "ghaziabad", "faridabad", "sonipat", "sonepat", "bahadurgarh",
]

/** True when the city is in Delhi NCR. A missing city is kept: never hide a record for lack of data. */
export function isNcrCity(city?: string | null): boolean {
  if (!city) return true
  const c = city.toLowerCase().trim()
  return NCR_CITIES.some((n) => c === n || c.includes(n))
}

/** Delhi NCR colleges only, and each college once (a second record of the same college is skipped). */
export function onlyNcr<T extends { city?: string | null; slug?: string }>(colleges: T[]): T[] {
  return colleges.filter((c) => isNcrCity(c.city) && !(c.slug && isDuplicateCollege(c.slug)))
}
