// MBA listing page (private schools, a city, placements...) built only from the verified facts in
// src/data/mbaFacts.ts. Rows, summary and FAQs are generated, so the page cannot drift from the
// college profiles it links to.
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import { pageMeta } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import { collegeHref } from "@/lib/collegeLink"
import { getGuide } from "@/lib/editorial"
import { MBA_FACTS, nirfLabel, type MbaFacts } from "@/data/mbaFacts"
import ContentTrust, { type Source } from "@/components/seo/ContentTrust"

export type ListProps = {
  path: string
  /** Heading text without the year, e.g. "Private MBA colleges in Delhi NCR" */
  heading: string
  intro: string
  slugs: string[]
  sortBy: "nirf" | "median" | "fee"
  /** Extra hand-checked FAQs (must be sourced like the rest) */
  extraFaqs?: { question: string; answer: string }[]
  related?: { label: string; href: string }[]
}

const nirfKey = (f: MbaFacts) => f.nirf2025 ?? (f.nirf2025Band?.startsWith("101") ? 101 : 1000)

function order(list: MbaFacts[], by: ListProps["sortBy"]) {
  const copy = [...list]
  if (by === "median") return copy.sort((x, y) => (y.medianValue ?? -1) - (x.medianValue ?? -1))
  if (by === "fee") return copy.sort((x, y) => (x.feeValue ?? Infinity) - (y.feeValue ?? Infinity))
  return copy.sort((x, y) => nirfKey(x) - nirfKey(y))
}

export function listMetadata(p: ListProps) {
  const list = order(p.slugs.map((s) => MBA_FACTS[s]), p.sortBy)
  return () => pageMeta({
    title: `${p.heading} ${admissionYear()}: Fees, NIRF Rank & Placements`,
    description: `${list.length} ${p.heading.toLowerCase()} compared from official data: ${list.slice(0, 4).map((f) => f.short).join(", ")} and more. Total fees, NIRF 2025 rank, median salary and exams accepted.`,
    path: p.path,
    keywords: [p.heading.toLowerCase(), `${p.heading.toLowerCase()} fees`, `${p.heading.toLowerCase()} placements`, `best ${p.heading.toLowerCase()}`],
  })
}

export default async function MbaFactsListPage(p: ListProps) {
  const list = order(p.slugs.map((s) => MBA_FACTS[s]), p.sortBy)
  const guides = await Promise.all(list.map((f) => getGuide("colleges", f.slug)))
  const seen = new Set<string>()
  const sources: Source[] = guides.flatMap((g) => g?.sources ?? []).filter((s) => !seen.has(s.url) && !!seen.add(s.url))
  sources.push({ label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" })
  const updated = guides.map((g) => g?.lastChecked).filter(Boolean).sort().reverse()[0]

  const ranked = list.filter((f) => f.nirf2025).sort((x, y) => x.nirf2025! - y.nirf2025!)
  const priced = list.filter((f) => f.feeValue).sort((x, y) => x.feeValue! - y.feeValue!)
  const paid = list.filter((f) => f.medianValue).sort((x, y) => y.medianValue! - x.medianValue!)
  const exams = ["CAT", "XAT", "CMAT", "MAT", "GMAT"].map((e) => ({ e, who: list.filter((f) => f.exams.some((x) => x.startsWith(e))).map((f) => f.short) })).filter((x) => x.who.length)

  const faqs = [
    ranked.length > 0 && { question: `Which is the best of the ${p.heading.toLowerCase()}?`, answer: `By the NIRF 2025 Management ranking, the highest-ranked on this list are ${ranked.slice(0, 3).map((f) => `${f.short} (${f.nirf2025})`).join(", ")}. Rank is one signal; compare fees, median salary and the exams you can take before deciding.` },
    priced.length > 1 && { question: `What are the fees of ${p.heading.toLowerCase()}?`, answer: `Published total fees range from ${priced[0].fee} at ${priced[0].short} to ${priced[priced.length - 1].fee} at ${priced[priced.length - 1].short}.${list.some((f) => !f.feeValue) ? ` ${list.filter((f) => !f.feeValue).map((f) => f.short).join(" and ")} ${list.filter((f) => !f.feeValue).length > 1 ? "do" : "does"} not publish a single total fee figure openly.` : ""}` },
    paid.length > 0 && { question: `Which has the highest median salary?`, answer: `${paid.slice(0, 3).map((f) => `${f.short}: ${f.median}`).join("; ")}. Medians come from each college's placement report or its NIRF data, so the years can differ.` },
    exams.length > 0 && { question: `Which exams do these colleges accept?`, answer: exams.map(({ e, who }) => `${e}: ${who.join(", ")}`).join(". ") + "." },
    ...(p.extraFaqs ?? []),
  ].filter(Boolean) as { question: string; answer: string }[]

  const title = `${p.heading} ${admissionYear()}`
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(faqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateBreadcrumbSchema([
        { name: "Home", url: "/" }, { name: "MBA colleges in Delhi", url: "/mba-colleges-delhi" }, { name: p.heading, url: p.path },
      ])) }} />
      <main className="bg-white min-h-screen">
        <nav className="bg-gray-50 border-b border-gray-200">
          <ol className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-red-700">Home</Link></li><li>/</li>
            <li><Link href="/mba-colleges-delhi" className="hover:text-red-700">MBA colleges in Delhi</Link></li><li>/</li>
            <li className="text-gray-900 font-medium">{p.heading}</li>
          </ol>
        </nav>

        <section className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white py-10 sm:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{title}: fees, NIRF rank and placements</h1>
            <p className="text-gray-300 max-w-3xl">{p.intro}</p>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
          {faqs[0] && (
            <section className="bg-green-50 border-l-4 border-green-500 rounded-xl p-5">
              <h2 className="text-lg font-bold text-green-800 mb-2">Quick answer</h2>
              <p className="text-green-900 text-sm leading-relaxed">{faqs.slice(0, 2).map((f) => f.answer).join(" ")}</p>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{p.heading}: comparison table</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="px-4 py-3 font-semibold">College</th>
                    <th className="px-4 py-3 font-semibold">NIRF 2025</th>
                    <th className="px-4 py-3 font-semibold">Total fee</th>
                    <th className="px-4 py-3 font-semibold">Median salary</th>
                    <th className="px-4 py-3 font-semibold">Exams</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((f, i) => (
                    <tr key={f.slug} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <th scope="row" className="px-4 py-3 text-left font-medium">
                        <Link href={collegeHref(f.slug)} className="text-red-700 hover:underline">{f.short}</Link>
                        <span className="block text-xs font-normal text-gray-500">{f.location} · {f.award.split(" (")[0]}</span>
                      </th>
                      <td className="px-4 py-3 text-gray-700">{nirfLabel(f)}</td>
                      <td className="px-4 py-3 text-gray-700">{f.fee}</td>
                      <td className="px-4 py-3 text-gray-700">{f.median ?? (f.average ? `Average ${f.average}` : "Not published")}</td>
                      <td className="px-4 py-3 text-gray-700">{f.exams.join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-gray-500">Figures are copied from each college&apos;s own fee, placement or NIRF documents (linked below). &quot;Not published&quot; means the college does not release the figure openly.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently asked questions</h2>
            <div className="space-y-3">
              {faqs.map((f) => (
                <div key={f.question} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-1">{f.question}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...(p.related ?? []), { label: "All MBA colleges in Delhi NCR", href: "/mba-colleges-delhi" }].map((r) => (
              <Link key={r.href} href={r.href} className="rounded-xl border border-gray-200 px-4 py-3 hover:border-red-300 text-sm font-medium text-gray-800">{r.label} →</Link>
            ))}
            <Link href="/counselling" className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">Talk to a counsellor →</Link>
          </section>

          <ContentTrust updated={updated} sources={sources} />
        </div>
      </main>
    </>
  )
}
