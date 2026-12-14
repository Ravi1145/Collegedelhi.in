import { Metadata } from "next"
import { staticMetadata } from "@/lib/pageMeta"
import { Suspense } from "react"
import { generateBreadcrumbSchema } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import ExamDatesTable from "@/components/exams/ExamDatesTable"
import PageContent from "@/components/seo/PageContent"
import ExamsHeaderView from "@/components/exams/ExamsHeaderView"
import ExamsPageHeader from "@/components/exams/ExamsPageHeader"
import ExamsClient from "@/components/exams/ExamsClient"

export const generateMetadata = staticMetadata({
  title: "Entrance Exams 2026 for Delhi NCR: Dates & Eligibility",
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
      {/* The fallback is the real default header, so the H1 is in the server HTML */}
      <Suspense fallback={<ExamsHeaderView params={new URLSearchParams()} />}>
        <ExamsPageHeader />
      </Suspense>
      <Suspense fallback={null}>
        <ExamsClient />
      </Suspense>
      <ExamDatesTable />
      <PageContent path="/exams" />
    </div>
  )
}
