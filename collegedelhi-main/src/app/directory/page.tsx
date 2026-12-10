import type { Metadata } from "next"
import Link from "next/link"
import { getAllColleges } from "@/lib/db"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { GUIDE_INDEX } from "@/data/guideIndex"
import { BACKEND_URL } from "@/lib/backend"

export const revalidate = 3600

export const metadata: Metadata = genMeta({
  title: "Site Directory — Every Delhi College, Course, Exam & Guide",
  description: "Complete A–Z index of every Delhi NCR college, course, entrance exam and admission guide on CollegeDelhi, in one place.",
  path: "/directory",
  keywords: ["delhi colleges list", "all colleges in delhi", "college directory delhi", "delhi course list"],
})

/**
 * Crawlable index of everything the site publishes. /colleges reveals cards through
 * "Load more", so a crawler has no URL for the later ones; this page is plain
 * server-rendered anchors to every record, one click from the footer.
 */

interface Item { slug: string; name: string }

const BACKEND = (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
  ? process.env.NEXT_PUBLIC_API_URL
  : BACKEND_URL
).replace(/\/+$/, "")

async function fetchList(resource: string): Promise<Item[]> {
  try {
    const res = await fetch(`${BACKEND}/${resource}?status=published&limit=500`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const data = await res.json()
    return (data.data ?? [])
      .filter((r: { slug?: string }) => typeof r.slug === "string" && r.slug)
      .map((r: { slug: string; name?: string; title?: string }) => ({ slug: r.slug, name: r.name || r.title || r.slug }))
  } catch {
    return []
  }
}

function groupAlphabetically(items: Item[]): [string, Item[]][] {
  const buckets = new Map<string, Item[]>()
  for (const item of items) {
    const first = item.name.trim()[0]?.toUpperCase() ?? "#"
    const key = /[A-Z]/.test(first) ? first : "#"
    const bucket = buckets.get(key)
    if (bucket) bucket.push(item)
    else buckets.set(key, [item])
  }
  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b))
}

function LinkList({ items, base }: { items: Item[]; base: string }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5">
      {items.map((item) => (
        <li key={item.slug}>
          <Link href={`${base}/${item.slug}`} className="text-sm text-gray-600 hover:text-accent hover:underline transition-colors">
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Section({ id, title, count, children }: { id: string; title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-baseline gap-2 mb-4 pb-2 border-b border-gray-200">
        <h2 className="text-lg font-extrabold text-gray-900">{title}</h2>
        <span className="text-xs text-gray-400">{count}</span>
      </div>
      {children}
    </section>
  )
}

export default async function DirectoryPage() {
  const [collegeResult, courses, exams] = await Promise.all([
    getAllColleges({ status: "published", limit: 500 }).catch(() => ({ colleges: [] as { slug: string; name: string }[] })),
    fetchList("courses"),
    fetchList("exams"),
  ])

  const byName = (a: Item, b: Item) => a.name.localeCompare(b.name)
  const colleges: Item[] = collegeResult.colleges.map((c) => ({ slug: c.slug, name: c.name })).sort(byName)
  const collegeGroups = groupAlphabetically(colleges)
  const sortedCourses = [...courses].sort(byName)
  const sortedExams = [...exams].sort(byName)
  const guides: Item[] = GUIDE_INDEX.map((g) => ({ slug: g.slug, name: g.title })).sort(byName)

  const total = colleges.length + sortedCourses.length + sortedExams.length + guides.length

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Directory", url: "/directory" },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <div className="bg-surface min-h-screen">
        <div className="py-12 px-4" style={{ background: "linear-gradient(135deg, #0A1628 0%, #1E3A5F 100%)" }}>
          <div className="max-w-7xl mx-auto">
            <nav className="text-xs text-blue-300 mb-4 flex items-center gap-1.5">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <span className="opacity-50">›</span>
              <span className="text-white">Directory</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 leading-tight">Site Directory</h1>
            <p className="text-blue-200 max-w-2xl text-base">
              Every college, course, entrance exam and guide published on CollegeDelhi: {total} pages in one index.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          <nav aria-label="Directory sections" className="flex flex-wrap gap-2">
            {[
              { href: "#colleges", label: `Colleges (${colleges.length})` },
              { href: "#courses", label: `Courses (${sortedCourses.length})` },
              { href: "#exams", label: `Exams (${sortedExams.length})` },
              { href: "#guides", label: `Guides (${guides.length})` },
            ].map((s) => (
              <a key={s.href} href={s.href}
                className="px-3 py-1.5 rounded-full border border-gray-200 bg-white text-gray-600 text-sm hover:border-accent hover:text-accent transition-colors">
                {s.label}
              </a>
            ))}
          </nav>

          <Section id="colleges" title="Colleges in Delhi NCR" count={colleges.length}>
            <div className="space-y-6">
              {collegeGroups.map(([letter, group]) => (
                <div key={letter}>
                  <h3 className="text-sm font-extrabold text-accent mb-2">{letter}</h3>
                  <LinkList items={group} base="/colleges" />
                </div>
              ))}
            </div>
          </Section>

          <Section id="courses" title="Courses" count={sortedCourses.length}>
            <LinkList items={sortedCourses} base="/courses" />
          </Section>

          <Section id="exams" title="Entrance Exams" count={sortedExams.length}>
            <LinkList items={sortedExams} base="/exams" />
          </Section>

          <Section id="guides" title="Admission Guides" count={guides.length}>
            <LinkList items={guides} base="" />
          </Section>
        </div>
      </div>
    </>
  )
}
