import { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import CourseCityListing from "@/components/seo/CourseCityListing"

export const revalidate = 300

export const metadata: Metadata = genMeta({
  title: "Best BTech Colleges in Noida 2026: Fees, NAAC, Packages",
  description: "Best BTech colleges in Noida and Greater Noida 2026. Compare fees, NAAC grades, NIRF ranks and average packages, then get free admission guidance.",
  path: "/best-btech-colleges-in-noida",
  keywords: ["best btech college in noida", "best btech colleges in noida 2026", "btech colleges in noida", "btech colleges in greater noida", "top engineering colleges noida", "btech fees noida"],
})

export default function Page() {
  return (
    <CourseCityListing
      cfg={{
        h1: "Best BTech Colleges in Noida 2026",
        path: "/best-btech-colleges-in-noida",
        course: "BTech",
        place: "Noida and Greater Noida",
        intro: "Compare BTech colleges in Noida and Greater Noida by fees, NAAC grade, NIRF rank and placements. The list is ordered by NIRF position where a college is ranked, then by student rating.",
        fetchQueries: ["stream=Engineering&city=Noida", "stream=Engineering&city=Greater%20Noida"],
        breadcrumbs: [
          { name: "Engineering Colleges", url: "/engineering-colleges-delhi" },
          { name: "BTech Colleges in Noida", url: "/best-btech-colleges-in-noida" },
        ],
        related: [
          { label: "Engineering colleges in Noida", href: "/engineering-colleges-noida" },
          { label: "Best BTech colleges in Delhi", href: "/btech-colleges-delhi" },
          { label: "Colleges in Greater Noida", href: "/colleges-greater-noida" },
          { label: "Best MBA colleges in Noida", href: "/mba-colleges-noida" },
          { label: "Best colleges in Delhi NCR", href: "/colleges-delhi-ncr" },
        ],
        note: "Most listed colleges are in Greater Noida, which is part of the wider Noida region.",
      }}
    />
  )
}
