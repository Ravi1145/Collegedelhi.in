import { listColleges } from "@/lib/collegeList"
import NIRFInsightsClient from "./NirfInsightsClient"

export const revalidate = 300

// Server page so the ranking table is in the HTML Google reads; sorting and filters still run in the browser.
export default async function NIRFInsightsPage() {
  const colleges = await listColleges().catch(() => [])
  // Only the fields the table uses, so logos and details do not bloat the HTML.
  const rows = colleges.map((c) => ({ ...c, details: undefined, logo_base64: undefined, image: undefined, description: "", highlights: [], courses: [], specializations: [], topRecruiters: [], tags: [] }))
  return <NIRFInsightsClient initial={rows} />
}
