import { staticMetadata } from "@/lib/pageMeta"
import { Suspense } from "react"
import Link from "next/link"
import type { Metadata } from "next"
import { Compass, PhoneCall, FileText } from "lucide-react"
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/seo"
import { RM } from "@/components/roadmap/theme"
import { ROADMAPS } from "@/data/roadmaps"
import RoadmapExplorer from "@/components/roadmap/RoadmapExplorer"

export const generateMetadata = staticMetadata({
  title: "Class 9–12 Study Roadmaps 2026 — Stream, Subjects, Exams & Careers",
  description:
    "Pick your class and stream to get a month-by-month roadmap: subjects, exam calendar, career paths with salary ranges, and the Delhi NCR colleges each stream leads to.",
  path: "/roadmap",
  keywords: [
    "class 11 pcm roadmap", "class 11 commerce subjects", "stream selection after class 10",
    "class 12 pcb career options", "11th ke baad kya kare", "delhi college stream guide",
  ],
})

export default function RoadmapPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Roadmaps", url: "/roadmap" },
  ])

  const itemList = generateItemListSchema(
    ROADMAPS.map(r => ({
      name: r.title,
      url: `/roadmap/${r.slug}`,
      description: r.tagline,
    }))
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />

      <main style={{ background: RM.cream }}>
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section style={{ background: RM.navy }}>
          <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold"
              style={{ background: RM.orange, color: RM.white }}
            >
              <Compass className="w-3.5 h-3.5" /> Class 9 to 12
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-tight text-white max-w-3xl">
              Your study roadmap, one class at a time
            </h1>
            <p className="mt-4 text-base sm:text-lg max-w-2xl" style={{ color: RM.navyText }}>
              Subjects, a month-by-month timeline, the exams that actually matter, career paths with
              honest salary bands — and the Delhi NCR colleges each stream leads to.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/counselling"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
                style={{ background: RM.orange, color: RM.white }}
              >
                <PhoneCall className="w-4 h-4" /> Talk to a counsellor
              </Link>
              <Link
                href="/colleges"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border"
                style={{ borderColor: "rgba(255,255,255,.35)", color: RM.white }}
              >
                Browse Delhi NCR colleges
              </Link>
            </div>
          </div>
        </section>

        {/* ── Explorer ──────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
          <Suspense fallback={<ExplorerSkeleton />}>
            <RoadmapExplorer />
          </Suspense>
        </section>

        {/* ── Closing CTA ───────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div
            className="rounded-2xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 justify-between"
            style={{ background: RM.navySoft, borderColor: RM.navyLine }}
          >
            <div>
              <h2 className="text-xl font-extrabold" style={{ color: RM.black }}>
                Still not sure which stream fits?
              </h2>
              <p className="mt-1.5 text-sm max-w-xl" style={{ color: RM.grey }}>
                A counsellor will walk through your marks, interests and budget, then shortlist the
                streams and Delhi NCR colleges worth considering. No charge.
              </p>
            </div>
            <Link
              href="/counselling"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap"
              style={{ background: RM.orange, color: RM.white }}
            >
              <FileText className="w-4 h-4" /> Get free guidance
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}

function ExplorerSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-20 rounded-2xl" style={{ background: "#EDF1F7" }} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => <div key={i} className="h-32 rounded-2xl" style={{ background: "#EDF1F7" }} />)}
      </div>
    </div>
  )
}
