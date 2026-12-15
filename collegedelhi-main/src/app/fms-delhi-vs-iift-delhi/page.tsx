import MbaComparePage, { compareMetadata } from "@/components/seo/MbaComparePage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props = { a: "faculty-of-management-studies-delhi", b: "indian-institute-of-foreign-trade-delhi", path: "/fms-delhi-vs-iift-delhi" }
export const generateMetadata = compareMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaComparePage {...props} />
}
