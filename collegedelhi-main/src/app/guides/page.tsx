import { staticMetadata } from "@/lib/pageMeta"
import { Metadata } from "next"
import Link from "next/link"
import { BookOpen, ChevronRight } from "lucide-react"
import { generateBreadcrumbSchema } from "@/lib/seo"
import { GUIDE_INDEX, type GuideCategory } from "@/data/guideIndex"

export const generateMetadata = staticMetadata({
  title: "All College Guides Delhi 2026 — Fees, Cutoffs & Admissions",
  description:
    "Every CollegeDelhi guide in one place: engineering, MBA, medical, law, design, arts and commerce. Fees, cutoffs, placements and admissions for Delhi NCR.",
  path: "/guides",
  keywords: [
    "college guides delhi",
    "delhi college admission guide 2026",
    "engineering college guide delhi",
    "mba college guide delhi",
    "medical college guide delhi",
  ],
})

// Section order and labels. Anything new falls into "More Guides".
const SECTIONS: { key: GuideCategory; label: string }[] = [
  { key: "mba",         label: "MBA & Management" },
  { key: "engineering", label: "Engineering" },
  { key: "medical",     label: "Medical & Healthcare" },
  { key: "law",         label: "Law" },
  { key: "design",      label: "Design & Architecture" },
  { key: "arts",        label: "Arts, Science & Commerce" },
  { key: "exam",        label: "Colleges by Entrance Exam" },
  { key: "fees",        label: "Fees, Scholarships & Deadlines" },
  { key: "location",    label: "Colleges by Location" },
  { key: "compare",     label: "College Comparisons" },
  { key: "other",       label: "More Guides" },
]

export default function GuidesIndexPage() {
  const sections = SECTIONS
    .map((s) => ({ ...s, items: GUIDE_INDEX.filter((g) => g.category === s.key) }))
    .filter((s) => s.items.length > 0)

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Guides", url: "/guides" },
  ])

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section
        className="py-12 sm:py-16"
        style={{ background: "linear-gradient(135deg, #0A1628 0%, #071B3B 55%, #0a1f40 100%)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white/80">Guides</span>
          </nav>
          <div className="flex items-center gap-3 mb-3">
            <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-accent" />
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">All College Guides</h1>
          </div>
          <p className="text-sm sm:text-base text-white/70 max-w-2xl">
            Every CollegeDelhi guide in one place: {GUIDE_INDEX.length} guides covering fees, cutoffs,
            placements, scholarships and admissions across every stream in Delhi NCR.
          </p>
          <nav aria-label="Guide sections" className="flex flex-wrap gap-2 mt-6">
            {sections.map((s) => (
              <a
                key={s.key}
                href={`#${s.key}`}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 text-xs font-semibold transition-colors"
              >
                {s.label} ({s.items.length})
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {sections.map((s) => (
            <div key={s.key} id={s.key} className="scroll-mt-28">
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                {s.label}
                <span className="text-xs font-semibold text-gray-400">({s.items.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {s.items.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/${g.slug}`}
                    className="group flex items-start gap-2 bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all p-3.5"
                  >
                    <ChevronRight className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                    <span className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors leading-snug">
                      {g.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
