import MbaComparePage, { compareMetadata } from "@/components/seo/MbaComparePage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props = { a: "international-management-institute-new-delhi", b: "fore-school-of-management-new-delhi", path: "/imi-delhi-vs-fore" }
export const generateMetadata = compareMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaComparePage {...props} />
}
