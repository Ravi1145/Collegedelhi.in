import MbaFactsListPage, { listMetadata, type ListProps } from "@/components/seo/MbaFactsListPage"

// Built from verified facts in src/data/mbaFacts.ts (sourced from each college guide).
const props: ListProps = {
  path: "/mba-colleges-gurgaon",
  heading: "MBA colleges in Gurgaon",
  intro: "Business schools on Gurugram campuses, with fees, NIRF 2025 rank and salaries taken from each school's own documents.",
  sortBy: "nirf",
  slugs: ["mdi-gurgaon-management-development-institute", "great-lakes-institute-of-management-gurgaon"],
  related: [
    { label: "MDI Gurgaon vs IMI Delhi", href: "/mdi-vs-imi" },
    { label: "Colleges in Gurugram", href: "/colleges-gurugram" },
    { label: "CAT colleges in Delhi NCR", href: "/cat-colleges-delhi" },
  ],
}
export const generateMetadata = listMetadata(props)
export const revalidate = 86400

export default function Page() {
  return <MbaFactsListPage {...props} />
}
