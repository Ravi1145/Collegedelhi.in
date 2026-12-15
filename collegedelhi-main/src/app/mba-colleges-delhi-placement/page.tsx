import MbaFactsListPage, { listMetadata, type ListProps } from "@/components/seo/MbaFactsListPage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props: ListProps = {
  path: "/mba-colleges-delhi-placement",
  heading: "MBA colleges in Delhi NCR by placement",
  intro: "Delhi NCR business schools ordered by median salary, the middle offer in the batch, which a few very large offers cannot pull up. Each figure names its batch and source.",
  sortBy: "median",
  slugs: ["faculty-of-management-studies-delhi", "indian-institute-of-foreign-trade-delhi", "mdi-gurgaon-management-development-institute", "institute-of-management-technology-ghaziabad", "international-management-institute-new-delhi", "jaipuria-institute-of-management-noida", "great-lakes-institute-of-management-gurgaon", "fore-school-of-management-new-delhi", "bimtech-greater-noida", "jims-rohini", "lal-bahadur-shastri-institute-of-management-delhi"],
  related: [
    { label: "FMS Delhi vs MDI Gurgaon", href: "/fms-delhi-vs-mdi-gurgaon" },
    { label: "FMS Delhi vs IIFT Delhi", href: "/fms-delhi-vs-iift-delhi" },
    { label: "CAT colleges in Delhi NCR", href: "/cat-colleges-delhi" },
  ],
}
export const generateMetadata = listMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaFactsListPage {...props} />
}
