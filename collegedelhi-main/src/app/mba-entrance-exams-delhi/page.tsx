import type { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import MbaContentPage from "@/components/seo/MbaContentPage"
import { mbaExamsGuide } from "@/data/mbaGuides"

export const metadata: Metadata = genMeta({
  title: "MBA Entrance Exams 2026: CAT, XAT, CMAT, MAT, GMAT",
  description: "Which MBA entrance exam should you take for Delhi NCR colleges? Compare CAT, XAT, CMAT, MAT, GMAT, NMAT and SNAP, plus a preparation plan.",
  path: "/mba-entrance-exams-delhi",
  keywords: ["mba entrance exams", "mba entrance exams in india", "cat xat cmat mat difference", "which mba exam to take", "mba entrance exam for delhi colleges", "mba exams 2026"],
})

export default function Page() {
  return (
    <MbaContentPage
      h1="MBA Entrance Exams for Delhi NCR Colleges"
      lead="Compare CAT, XAT, CMAT, MAT, GMAT, NMAT and SNAP, see which exam suits your target schools, and plan your preparation."
      path="/mba-entrance-exams-delhi"
      crumbs={[{ name: "MBA Colleges", url: "/mba-colleges-delhi" }, { name: "MBA Entrance Exams", url: "/mba-entrance-exams-delhi" }]}
      guide={mbaExamsGuide}
      source="exam_page"
      published="2026-12-01"
      formHeading="Not sure which exam to take?"
      formSubtext="Tell us your target and score band. A counsellor will suggest the exams and schools that fit you."
    />
  )
}
