import { Metadata } from "next"
import { Suspense } from "react"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import ExamsPageHeader from "@/components/exams/ExamsPageHeader"
import ExamsClient from "@/components/exams/ExamsClient"

export const metadata: Metadata = genMeta({
  title: "Entrance Exam Calendar 2026",
  description: "Entrance exam guide 2026 for Delhi college admissions: JEE Main, NEET, CAT, CUET, CLAT, CMAT. Eligibility, pattern and accepting colleges.",
  path: "/exams",
  keywords: ["JEE Main 2026", "neet 2026", "cat 2026", "cuet 2026", "clat 2026", "entrance exams Delhi"],
})

export default function ExamsPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Entrance Exams", url: `${SITE_URL}/exams` },
  ])

  return (
    <div className="bg-gray-50 min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Suspense fallback={
        <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="h-8 w-64 bg-white/10 rounded animate-pulse mb-3" />
            <div className="h-4 w-96 bg-white/10 rounded animate-pulse" />
          </div>
        </div>
      }>
        <ExamsPageHeader />
      </Suspense>
      <Suspense fallback={null}>
        <ExamsClient />
      </Suspense>
    </div>
  )
}
