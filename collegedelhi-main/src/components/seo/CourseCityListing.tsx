import { collegeHref } from "@/lib/collegeLink"
import { isDuplicateCollege } from "@/lib/collegeLink"
import Link from "next/link"
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { generateFAQSchema, generateBreadcrumbSchema, generateItemListSchema } from "@/lib/seo"
import LeadCTASection from "@/components/leads/LeadCTASection"

type College = {
  slug: string; name: string; short_name?: string; type?: string; city?: string; location?: string; naac_grade?: string
  nirf_rank?: number | null; fees_min?: number | null; fees_max?: number | null; avg_placement?: number | null
  highest_pkg?: number | null; entrance_exams?: string[]; rating?: number; updatedAt?: string
}

export type ListingConfig = {
  h1: string
  path: string
  /** e.g. "BTech" */ course: string
  /** e.g. "Noida" */ place: string
  intro: string
  fetchQueries: string[]          // each is a query string for /colleges, results are merged
  breadcrumbs: { name: string; url: string }[]
  related: { label: string; href: string }[]
  note?: string
}

const inr = (n?: number | null) => (n == null ? null : n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L` : `₹${n.toLocaleString("en-IN")}`)

async function load(queries: string[]): Promise<College[]> {
  const seen = new Map<string, College>()
  for (const q of queries) {
    try {
      const r = await backendFetch(`${BACKEND_URL}/colleges?status=published&limit=100&${q}`, { next: { revalidate: 300 } })
      if (!r.ok) continue
      const j = await r.json()
      for (const c of j.data ?? []) if (!isDuplicateCollege(c.slug)) seen.set(c.slug, c)
    } catch { /* an unreachable API shows the empty state below instead of failing the page */ }
  }
  // NIRF-ranked first, then rating, then name
  return [...seen.values()].sort((a, b) =>
    (a.nirf_rank ?? 1e9) - (b.nirf_rank ?? 1e9) || (b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name))
}

export default async function CourseCityListing({ cfg }: { cfg: ListingConfig }) {
  const colleges = await load(cfg.fetchQueries)
  const feeMins = colleges.map((c) => c.fees_min).filter((n): n is number => !!n)
  const feeMaxs = colleges.map((c) => c.fees_max).filter((n): n is number => !!n)
  const lowest = feeMins.length ? Math.min(...feeMins) : null
  const highest = feeMaxs.length ? Math.max(...feeMaxs) : null
  const top = colleges[0]
  // Shown to readers and crawlers: the newest update among the listed colleges (real data, not a made-up date).
  const stamps = colleges.map((c) => (c.updatedAt ? Date.parse(c.updatedAt) : NaN)).filter((n) => !Number.isNaN(n))
  const updated = stamps.length ? new Date(Math.max(...stamps)) : null
  const updatedText = updated?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
  const exams = [...new Set(colleges.flatMap((c) => c.entrance_exams ?? []))].slice(0, 6)

  const faqs: { question: string; answer: string }[] = []
  if (top) faqs.push({
    question: `Which is the best ${cfg.course} college in ${cfg.place}?`,
    answer: `Among the ${colleges.length} ${cfg.course} colleges we list in ${cfg.place}, ${top.name} comes first on our ordering, which ranks by NIRF position where available, then by student rating.${top.naac_grade ? ` It holds NAAC grade ${top.naac_grade}.` : ""} Compare fees, placements and cutoffs before choosing, because the best fit depends on your rank and budget.`,
  })
  if (lowest && highest) faqs.push({
    question: `What are the ${cfg.course} fees in ${cfg.place}?`,
    answer: `Listed annual fees for ${cfg.course} colleges in ${cfg.place} run from about ${inr(lowest)} to ${inr(highest)} per year, depending on the college and specialisation. Always confirm the current fee structure with the college.`,
  })
  if (exams.length) faqs.push({
    question: `Which entrance exams are accepted for ${cfg.course} in ${cfg.place}?`,
    answer: `Colleges listed here mention these exams: ${exams.join(", ")}. Each college sets its own eligibility and cutoffs, so check the college page.`,
  })
  faqs.push({
    question: `How can I get admission help for ${cfg.course} colleges in ${cfg.place}?`,
    answer: `Use the free counselling form on this page. A counsellor will call you with options that match your marks and budget. There is no charge for guidance.`,
  })

  const crumbs = [{ name: "Home", url: "/" }, ...cfg.breadcrumbs]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(faqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateBreadcrumbSchema(crumbs)) }} />
      {colleges.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateItemListSchema(colleges.map((c) => ({
          name: c.name, url: collegeHref(c.slug), description: [c.type, c.location].filter(Boolean).join(" | "),
        })))) }} />
      )}

      <div className="bg-[#0A1628] py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-blue-300 mb-4" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.url} className="flex items-center gap-2">
                {i > 0 && <span>/</span>}
                {i < crumbs.length - 1 ? <Link href={c.url} className="hover:text-white">{c.name}</Link> : <span className="text-white">{c.name}</span>}
              </span>
            ))}
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">{cfg.h1}</h1>
          <p className="text-blue-200 text-base max-w-3xl">{cfg.intro}</p>
          <p className="text-blue-300 text-xs mt-4">
            {updated && <>Data last updated <time dateTime={updated.toISOString()}>{updatedText}</time> · </>}
            Compiled by the CollegeDelhi editorial team · <Link href="/editorial-policy" className="underline hover:text-white">How we verify data</Link>
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        {colleges.length === 0 ? (
          <p className="text-gray-600 mb-10">We are updating this list. Please check back shortly, or use the counselling form below for current options.</p>
        ) : (
          <>
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-xl mb-8">
              <p className="text-sm font-bold text-blue-900 mb-1">Quick answer</p>
              <p className="text-sm text-blue-800">
                We list {colleges.length} {cfg.course} colleges in {cfg.place}.{top ? ` ${top.name} ranks first on our ordering.` : ""}
                {lowest && highest ? ` Annual fees run about ${inr(lowest)}–${inr(highest)}.` : ""}
              </p>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Best {cfg.course} colleges in {cfg.place}</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm mb-4">
              <table className="w-full text-sm">
                <thead className="bg-[#0A1628] text-white">
                  <tr>{["#", "College", "Type", "NAAC", "NIRF", "Fees / yr", "Avg package"].map((h) => <th key={h} className="px-3 py-3 text-left font-semibold text-xs">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {colleges.map((c, i) => (
                    <tr key={c.slug} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-3 text-gray-500 font-bold text-xs">{i + 1}</td>
                      <td className="px-3 py-3">
                        <Link href={collegeHref(c.slug)} className="font-semibold text-gray-900 hover:text-red-700 text-xs">{c.name}</Link>
                        {c.location && <div className="text-[10px] text-gray-500 mt-0.5">{c.location}</div>}
                      </td>
                      <td className="px-3 py-3 text-gray-600 text-xs whitespace-nowrap">{c.type || "—"}</td>
                      <td className="px-3 py-3 text-gray-600 text-xs">{c.naac_grade || "—"}</td>
                      <td className="px-3 py-3 text-gray-600 text-xs">{c.nirf_rank ? `#${c.nirf_rank}` : "—"}</td>
                      <td className="px-3 py-3 text-gray-700 font-medium text-xs whitespace-nowrap">
                        {c.fees_min ? `${inr(c.fees_min)}${c.fees_max && c.fees_max !== c.fees_min ? `–${inr(c.fees_max)}` : ""}` : "—"}
                      </td>
                      <td className="px-3 py-3 text-green-700 font-semibold text-xs whitespace-nowrap">{c.avg_placement ? `${c.avg_placement >= 1000 ? (c.avg_placement / 100000).toFixed(1) : c.avg_placement} LPA` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mb-10">Figures come from college-published data and are updated by our team. Confirm current fees and cutoffs with each college.{cfg.note ? ` ${cfg.note}` : ""}</p>
          </>
        )}

        <LeadCTASection />

        <h2 className="text-xl font-bold text-gray-900 mt-12 mb-4">FAQs: {cfg.course} colleges in {cfg.place}</h2>
        <div className="space-y-3 mb-10">
          {faqs.map((f) => (
            <details key={f.question} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm group">
              <summary className="font-semibold text-gray-900 text-sm cursor-pointer list-none flex justify-between">
                {f.question}<span className="text-gray-400 text-lg group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 text-sm mt-3 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {cfg.related.map((r) => (
            <Link key={r.href} href={r.href} className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-700 hover:border-red-300 hover:text-red-700">{r.label}</Link>
          ))}
        </div>
      </div>
    </>
  )
}
