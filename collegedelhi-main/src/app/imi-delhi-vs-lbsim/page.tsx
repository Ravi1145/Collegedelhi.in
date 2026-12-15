import MbaComparePage, { compareMetadata } from "@/components/seo/MbaComparePage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props = { a: "international-management-institute-new-delhi", b: "lal-bahadur-shastri-institute-of-management-delhi", path: "/imi-delhi-vs-lbsim" }
export const generateMetadata = compareMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaComparePage {...props} />
}
