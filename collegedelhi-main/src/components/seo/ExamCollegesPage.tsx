// Colleges in Delhi NCR that accept an exam, read live from the college records (nothing typed in by hand).
import Link from "next/link"
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { collegeHref } from "@/lib/collegeLink"
import { generateBreadcrumbSchema, generateFAQSchema, generateItemListSchema } from "@/lib/seo"
import { admissionYear, lpa } from "@/lib/text"
import LeadCapture from "@/components/leads/LeadCapture"
import PageContent from "@/components/seo/PageContent"

type College = {
  slug: string; name: string; city?: string; type?: string; naac_grade?: string; nirf_rank?: number | null
  fees_min?: number; fees_max?: number; avg_placement?: number; entrance_exams?: string[]; entrance_exams_accepted?: string[]
}

const NCR = /delhi|noida|gurugram|gurgaon|ghaziabad|faridabad/i
const inLakh = (n: number) => `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")}L`

async function collegesAccepting(exam: string): Promise<College[]> {
  const all: College[] = []
  for (let page = 1; page <= 10; page++) {
    const res = await backendFetch(`${BACKEND_URL}/colleges?limit=200&page=${page}`, { next: { revalidate: 300 } })
    if (!res.ok) break
    const { data, totalPages } = await res.json()
    all.push(...data)
    if (page >= (totalPages ?? 1)) break
  }
  const accepts = (c: College) => [...(c.entrance_exams ?? []), ...(c.entrance_exams_accepted ?? [])].some((e) => e.trim().toLowerCase() === exam.toLowerCase())
  // the same college saved twice is shown once
  const seen = new Set<string>()
  const once = (c: College) => { const k = c.name.toLowerCase().replace(/[^a-z0-9]+/g, ""); return !seen.has(k) && !!seen.add(k) }
  return all
    .filter((c) => NCR.test(c.city ?? "") && accepts(c))
    .sort((a, b) => (a.nirf_rank ?? 9999) - (b.nirf_rank ?? 9999) || a.name.localeCompare(b.name))
    .filter(once)
}

export type ExamPageProps = {
  exam: string          // as stored on college records, e.g. "XAT"
  path: string
  heading: string       // "MBA Colleges Accepting XAT in Delhi NCR"
  about: string         // one factual line about the exam
  examPage?: string     // /exams/<slug> when we have one
}

export default async function ExamCollegesPage({ exam, path, heading, about, examPage }: ExamPageProps) {
  const colleges = await collegesAccepting(exam)
  const year = admissionYear()
  const names = colleges.slice(0, 5).map((c) => c.name).join(", ")
  const faqs = colleges.length ? [
    { question: `Which colleges in Delhi NCR accept ${exam} for MBA or PGDM?`, answer: `Colleges on CollegeDelhi that list ${exam} include ${names}${colleges.length > 5 ? ` and ${colleges.length - 5} more` : ""}. Confirm on each college's admission page before applying.` },
    { question: `Is ${exam} enough for admission?`, answer: `${exam} is one part of the selection. Colleges usually add their own rounds, such as a written test, group discussion or personal interview, and look at academic record and work experience.` },
  ] : []

  return (
    <div className="bg-gray-50 min-h-screen">
      {[
        generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "MBA Colleges", url: "/mba-colleges-delhi" }, { name: heading, url: path }]),
        generateItemListSchema(colleges.map((c) => ({ name: c.name, url: collegeHref(c.slug) }))),
        ...(faqs.length ? [generateFAQSchema(faqs)] : []),
      ].map((s, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, "\\u003c") }} />)}

      <section className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <nav className="text-xs text-blue-300 mb-4 flex gap-2">
            <Link href="/" className="hover:text-white">Home</Link><span>/</span>
            <Link href="/mba-colleges-delhi" className="hover:text-white">MBA Colleges</Link><span>/</span>
            <span className="text-white">{exam}</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold mb-3">{heading} {year}</h1>
          <p className="text-blue-100 max-w-3xl">{about} {colleges.length > 0 && `Below are the ${colleges.length} Delhi NCR colleges in our records that list ${exam}, with fees and placements as published by each college.`}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-3">
          {colleges.length === 0 && <p className="bg-white rounded-2xl p-6 text-gray-600">The college list is being updated. See <Link href="/mba-colleges-delhi" className="text-orange-700 underline">all MBA colleges in Delhi</Link>.</p>}
          {colleges.map((c, i) => {
            const fees = c.fees_min && c.fees_max && c.fees_min !== c.fees_max ? `${inLakh(c.fees_min)}–${inLakh(c.fees_max)}` : c.fees_min || c.fees_max ? inLakh((c.fees_min || c.fees_max)!) : null
            const exams = [...new Set([...(c.entrance_exams ?? []), ...(c.entrance_exams_accepted ?? [])])]
            return (
              <Link key={c.slug} href={collegeHref(c.slug)} className="group block bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 hover:border-gray-300 hover:shadow-md transition">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-orange-50 text-orange-700 font-bold text-sm flex items-center justify-center">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-gray-900 group-hover:text-orange-700">{c.name}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{[c.city, c.type, c.naac_grade && `NAAC ${c.naac_grade}`, c.nirf_rank && `NIRF #${c.nirf_rank}`].filter(Boolean).join(" · ")}</p>
                    <dl className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm">
                      {fees && <div><dt className="inline text-gray-500">Fees: </dt><dd className="inline font-medium">{fees}</dd></div>}
                      {c.avg_placement ? <div><dt className="inline text-gray-500">Avg package: </dt><dd className="inline font-medium">{lpa(c.avg_placement)}</dd></div> : null}
                    </dl>
                    {exams.length > 0 && <p className="text-xs text-gray-500 mt-2">Accepts: {exams.join(", ")}</p>}
                  </div>
                </div>
              </Link>
            )
          })}
          <p className="text-xs text-gray-500 pt-2">Fees, packages and accepted exams change every year. Check the college&apos;s official admission page before you apply.</p>
          <div className="flex flex-wrap gap-2 pt-2 text-sm">
            {examPage && <Link href={examPage} className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-orange-300">{exam} exam: dates and pattern</Link>}
            <Link href="/mba-admission-delhi-without-cat" className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-orange-300">MBA without CAT</Link>
            <Link href="/best/cmat-colleges-in-delhi-ncr" className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-orange-300">CMAT colleges</Link>
            <Link href="/mba-entrance-exams-delhi" className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-orange-300">All MBA entrance exams</Link>
          </div>
        </div>
        <aside className="lg:sticky lg:top-28">
          <LeadCapture source={`exam_colleges_${exam.toLowerCase()}`} title="Get a free MBA shortlist" subtitle={`Tell us your ${exam} score and budget; a counsellor will help you shortlist.`} />
        </aside>
      </div>

      {faqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Frequently Asked Questions</h2>
          {faqs.map((f) => (
            <details key={f.question} className="bg-white border border-gray-100 rounded-xl px-4 py-3 mb-2">
              <summary className="cursor-pointer font-semibold text-gray-800 text-sm">{f.question}</summary>
              <p className="text-sm text-gray-600 mt-2">{f.answer}</p>
            </details>
          ))}
        </section>
      )}
      <PageContent path={path} />
    </div>
  )
}
