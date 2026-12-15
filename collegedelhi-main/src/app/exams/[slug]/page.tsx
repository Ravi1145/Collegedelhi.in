import { pageMeta } from "@/lib/pageMeta"
import { Metadata } from "next"
import { redirectOrNotFound } from "@/lib/redirect"
import { admissionYear } from "@/lib/text"
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { getAllColleges, getAllBlogs } from "@/lib/db"
import ExamProfile from "@/components/exams/ExamProfile"
import ContentTrust from "@/components/seo/ContentTrust"
import EditorialGuide from "@/components/seo/EditorialGuide"
import { getGuide } from "@/lib/editorial"
import { fetchRecord } from "@/lib/backend"

interface Props { params: Promise<{ slug: string }> }

export const revalidate = 300

// Rendered on the first visit and then cached, so building the site does not depend on the database.
export async function generateStaticParams() {
  return []
}

// ExamProfile reads the raw backend document (importantDates, faqs, syllabus...), so fetch that directly.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function fetchExam(slug: string): Promise<any | null> {
  const exam = await fetchRecord(`/exams/${encodeURIComponent(slug)}`)
  if (exam && !exam.cycleYear) {
    const guide = await getGuide("exams", slug)
    if (guide?.cycleYear) exam.cycleYear = guide.cycleYear
  }
  return exam
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const exam = await fetchExam(slug)
  if (!exam) return {}
  return pageMeta({
    keepYears: !!exam.cycleYear,
    exact: { title: !!exam.meta_title, description: !!exam.meta_desc },
    title: exam.meta_title || `${exam.name} ${exam.cycleYear || admissionYear()} — Dates, Eligibility & Colleges`,
    description: exam.meta_desc || `${exam.fullName || exam.name} ${exam.cycleYear || admissionYear()}: Eligibility, exam dates, syllabus overview, and top Delhi colleges accepting ${exam.name}.`,
    path: `/exams/${slug}`,
    keywords: exam.seo_keywords || [],
  })
}

export default async function ExamDetailPage({ params }: Props) {
  const { slug } = await params
  const exam = await fetchExam(slug)
  if (!exam) return redirectOrNotFound(`/exams/${slug}`)

  // Sidebar data + colleges that accept this exam (feeds the FAQ schema)
  let featuredColleges: { name: string; slug: string; type?: string; naac_grade?: string }[] = []
  let latestBlogs: { slug: string; title: string; image_url?: string; category: string; published_at?: string }[] = []
  let acceptingNames: string[] = []
  try {
    const [colRes, allRes, blogRes] = await Promise.allSettled([
      getAllColleges({ limit: 6, featured: "true" }),
      getAllColleges({ limit: 100 }),
      getAllBlogs({ limit: 4 }),
    ])
    if (colRes.status === "fulfilled") {
      featuredColleges = colRes.value.colleges.slice(0, 6).map((c) => ({
        name: c.name, slug: c.slug, type: c.type, naac_grade: c.naac_grade,
      }))
    }
    if (allRes.status === "fulfilled") {
      const key = String(exam.shortName || exam.name).toLowerCase()
      acceptingNames = allRes.value.colleges
        .filter((c) => c.entrance_exams?.some((ex) => ex.toLowerCase().includes(key)))
        .slice(0, 8)
        .map((c) => c.name)
    }
    if (blogRes.status === "fulfilled") {
      latestBlogs = blogRes.value.blogs.slice(0, 4).map((b) => ({
        slug: b.slug, title: b.title, image_url: b.image_url,
        category: b.category ?? "General", published_at: b.published_at,
      }))
    }
  } catch { /* sidebar is optional */ }

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Exams", url: "/exams" },
    { name: exam.name, url: `/exams/${slug}` },
  ])

  // Admin-written FAQs win; otherwise build the same three data-backed answers the old page used.
  const faqs: { question: string; answer: string }[] = exam.faqs?.length
    ? exam.faqs.map((f: { question: string; answer: string }) => ({ question: f.question, answer: f.answer }))
    : [
        { question: `What is ${exam.name}?`, answer: exam.about || exam.description || `${exam.fullName || exam.name} is an entrance exam.` },
        { question: `Who conducts ${exam.name}?`, answer: exam.conductedBy ? `${exam.name} is conducted by ${exam.conductedBy}.` : "Please visit the official website for details." },
        { question: `Which Delhi colleges accept ${exam.name} scores?`, answer: acceptingNames.length > 0 ? `Top Delhi colleges accepting ${exam.name}: ${acceptingNames.join(", ")}.` : `Many top Delhi colleges accept ${exam.name} scores. Check each college's admission page for details.` },
      ]

  const guide = await getGuide("exams", slug)
  const seen = new Set(faqs.map((f) => f.question.trim().toLowerCase()))
  const allFaqs = [...faqs, ...(guide?.faqs ?? []).filter((f) => !seen.has(f.q.trim().toLowerCase())).map((f) => ({ question: f.q, answer: f.a }))]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(allFaqs)) }} />
      <ExamProfile exam={exam} featuredColleges={featuredColleges} latestBlogs={latestBlogs} />
      <div className="bg-surface"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        {guide && (
          <div className="mb-6">
            <h2 className="mb-4 text-xl font-extrabold text-gray-900 sm:text-2xl">{exam.name}: complete guide</h2>
            <EditorialGuide guide={guide} faqSchema={false} />
          </div>
        )}
        <ContentTrust
          updated={guide?.lastChecked ?? (exam as { updatedAt?: string }).updatedAt}
          author={guide?.author}
          sources={[...(guide?.sources ?? []), ...(exam.officialWebsite ? [{ label: `${exam.conductedBy || exam.name} official website`, url: exam.officialWebsite }] : [])]}
        />
      </div></div>
    </>
  )
}
