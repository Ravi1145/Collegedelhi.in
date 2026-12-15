import MbaComparePage, { compareMetadata } from "@/components/seo/MbaComparePage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props = { a: "faculty-of-management-studies-delhi", b: "mdi-gurgaon-management-development-institute", path: "/fms-delhi-vs-mdi-gurgaon" }
export const generateMetadata = compareMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaComparePage {...props} />
}
