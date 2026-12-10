import type { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import MbaContentPage from "@/components/seo/MbaContentPage"
import { mbaCutoffsGuide } from "@/data/mbaGuides"

export const metadata: Metadata = genMeta({
  title: "MBA Cutoffs in Delhi NCR 2026: How to Check Yours",
  description: "How MBA cutoffs work in Delhi NCR, where to find official shortlisting percentiles, and how to build a safe, target and reach list for your score.",
  path: "/mba-cutoffs-delhi",
  keywords: ["mba cutoff in delhi", "mba cutoff 2026", "cat cutoff for delhi mba colleges", "mba colleges in delhi by percentile", "mba shortlisting percentile", "mba colleges for 80 percentile"],
})

export default function Page() {
  return (
    <MbaContentPage
      h1="MBA Cutoffs in Delhi NCR: How to Read Them and Check Your Chances"
      lead="There is no single MBA cutoff. Learn how schools shortlist, where the official figures are published, and how to build a realistic list for your percentile."
      path="/mba-cutoffs-delhi"
      crumbs={[{ name: "MBA Colleges", url: "/mba-colleges-delhi" }, { name: "MBA Cutoffs", url: "/mba-cutoffs-delhi" }]}
      guide={mbaCutoffsGuide}
      source="cutoff_page"
      published="2026-12-01"
      formHeading="Find MBA schools for your percentile"
      formSubtext="Share your exam and score band. A counsellor will send the schools that fit and the cutoffs each has published."
    />
  )
}
