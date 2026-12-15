import MbaComparePage, { compareMetadata } from "@/components/seo/MbaComparePage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props = { a: "mdi-gurgaon-management-development-institute", b: "international-management-institute-new-delhi", path: "/mdi-vs-imi" }
export const generateMetadata = compareMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaComparePage {...props} />
}
