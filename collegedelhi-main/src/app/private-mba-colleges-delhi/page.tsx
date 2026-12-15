import MbaFactsListPage, { listMetadata, type ListProps } from "@/components/seo/MbaFactsListPage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props: ListProps = {
  path: "/private-mba-colleges-delhi",
  heading: "Private MBA colleges in Delhi NCR",
  intro: "Privately run business schools in Delhi, Gurugram, Noida and Ghaziabad. Most award an AICTE-approved PGDM rather than a university MBA; both are accepted by employers. Ordered by NIRF 2025 Management rank.",
  sortBy: "nirf",
  slugs: ["mdi-gurgaon-management-development-institute", "institute-of-management-technology-ghaziabad", "international-management-institute-new-delhi", "jaipuria-institute-of-management-noida", "great-lakes-institute-of-management-gurgaon", "fore-school-of-management-new-delhi", "bimtech-greater-noida", "jims-rohini", "lal-bahadur-shastri-institute-of-management-delhi"],
  related: [
    { label: "Government MBA colleges in Delhi", href: "/government-mba-colleges-delhi" },
    { label: "PGDM colleges in Delhi NCR", href: "/pgdm-colleges-delhi" },
    { label: "MBA without CAT in Delhi", href: "/mba-admission-delhi-without-cat" },
  ],
}
export const generateMetadata = listMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaFactsListPage {...props} />
}
