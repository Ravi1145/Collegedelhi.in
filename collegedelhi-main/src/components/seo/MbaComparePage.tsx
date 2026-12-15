// "College A vs College B" page built only from verified facts (src/data/mbaFacts.ts) and the
// sources in each college's guide. Nothing here is written by hand per page, so a comparison can
// never contradict the college profiles it links to.
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import { pageMeta } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import { collegeHref } from "@/lib/collegeLink"
import { getGuide } from "@/lib/editorial"
import { mbaFacts, nirfLabel, type MbaFacts } from "@/data/mbaFacts"
import ContentTrust, { type Source } from "@/components/seo/ContentTrust"

type Props = { a: string; b: string; path: string }

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const lakh = (rupees: number) => `₹${(rupees / 100000).toFixed(2).replace(/\.?0+$/, "")} lakh`

export function compareMetadata({ a, b, path }: Props) {
  const A = mbaFacts(a), B = mbaFacts(b)
  return () => pageMeta({
    title: `${A.short} vs ${B.short} ${admissionYear()}: Fees, NIRF Rank, Placements`,
    absoluteTitle: true,
    exact: { title: true },
    description: `${A.short} vs ${B.short}: NIRF 2025 rank (${nirfLabel(A)} vs ${nirfLabel(B)}), total fees, average and median salaries, and exams accepted, from each college's official data.`,
    path,
    keywords: [`${A.short} vs ${B.short}`.toLowerCase(), `${B.short} vs ${A.short}`.toLowerCase(), `${A.short} or ${B.short}`.toLowerCase(), `${A.short} ${B.short} comparison`.toLowerCase()],
  })
}

function rankLine(A: MbaFacts, B: MbaFacts): string {
  if (A.nirf2025 && B.nirf2025) {
    const [hi, lo] = A.nirf2025 < B.nirf2025 ? [A, B] : [B, A]
    return `${hi.short} is ranked higher in the NIRF 2025 Management ranking (${hi.nirf2025} against ${lo.nirf2025}).`
  }
  const ranked = A.nirf2025 ? A : B.nirf2025 ? B : null
  const other = ranked === A ? B : A
  if (ranked) return `${ranked.short} is ranked ${ranked.nirf2025} in NIRF 2025 Management; ${other.short}: ${lc(nirfLabel(other))}.`
  return `NIRF 2025: ${A.short} ${lc(nirfLabel(A))}; ${B.short} ${lc(nirfLabel(B))}.`
}

function feeLine(A: MbaFacts, B: MbaFacts): string {
  if (A.feeValue && B.feeValue) {
    const [lo, hi] = A.feeValue < B.feeValue ? [A, B] : [B, A]
    return `${lo.short} costs less: ${lc(lo.fee)} against ${lc(hi.fee)} at ${hi.short}, a difference of about ${lakh(hi.feeValue! - lo.feeValue!)}.`
  }
  return `${A.short}: ${A.fee}. ${B.short}: ${B.fee}.`
}

function payLine(A: MbaFacts, B: MbaFacts): string {
  if (A.medianValue && B.medianValue) {
    const [hi, lo] = A.medianValue > B.medianValue ? [A, B] : [B, A]
    return `${hi.short} reports the higher median salary: ${hi.median} against ${lo.median} at ${lo.short}.`
  }
  const part = (f: MbaFacts) => [f.average && `average ${f.average}`, f.median && `median ${f.median}`].filter(Boolean).join(", ") || "no average or median published"
  return `${A.short}: ${part(A)}. ${B.short}: ${part(B)}. The figures cover different years or measures, so compare them with care.`
}

function examLine(A: MbaFacts, B: MbaFacts): string {
  const onlyA = A.exams.filter((e) => !B.exams.some((x) => x.split(" ")[0] === e.split(" ")[0]))
  const onlyB = B.exams.filter((e) => !A.exams.some((x) => x.split(" ")[0] === e.split(" ")[0]))
  const both = A.exams.filter((e) => B.exams.some((x) => x.split(" ")[0] === e.split(" ")[0])).map((e) => e.split(" ")[0])
  const bits = [`Both accept ${both.join(", ") || "different exams"}.`]
  if (onlyA.length) bits.push(`Only ${A.short} accepts ${onlyA.join(", ")}.`)
  if (onlyB.length) bits.push(`Only ${B.short} accepts ${onlyB.join(", ")}.`)
  return bits.join(" ")
}

export default async function MbaComparePage({ a, b, path }: Props) {
  const A = mbaFacts(a), B = mbaFacts(b)
  const [ga, gb] = await Promise.all([getGuide("colleges", a), getGuide("colleges", b)])
  const sources: Source[] = [...(ga?.sources ?? []), ...(gb?.sources ?? [])]
  const updated = [ga?.lastChecked, gb?.lastChecked].filter(Boolean).sort().reverse()[0]

  const rows: [string, string | undefined, string | undefined][] = [
    ["Qualification awarded", A.award, B.award],
    ["Location", A.location, B.location],
    ["NIRF 2025 Management", nirfLabel(A), nirfLabel(B)],
    ["NIRF 2024 Management", A.nirf2024?.toString(), B.nirf2024?.toString()],
    ["Total fee", A.fee, B.fee],
    ["Average salary", A.average, B.average],
    ["Median salary", A.median, B.median],
    ["Highest salary", A.highest, B.highest],
    ["Exams accepted", A.exams.join(", "), B.exams.join(", ")],
    ["How the test score counts", A.selection, B.selection],
    ["Application fee", A.applicationFee, B.applicationFee],
    ["Seats", A.intake, B.intake],
  ]
  const shown = rows.filter(([, x, y]) => x || y)

  const verdict = [rankLine(A, B), feeLine(A, B), payLine(A, B)].join(" ")
  const faqs = [
    { question: `Which is better, ${A.short} or ${B.short}?`, answer: `${verdict} The better choice depends on your score, budget and the career you want; read both college profiles before deciding.` },
    { question: `What is the fee difference between ${A.short} and ${B.short}?`, answer: feeLine(A, B) },
    { question: `Which has better placements, ${A.short} or ${B.short}?`, answer: payLine(A, B) },
    { question: `Which exams do ${A.short} and ${B.short} accept?`, answer: examLine(A, B) },
    { question: `What are the NIRF ranks of ${A.short} and ${B.short}?`, answer: rankLine(A, B) },
  ]

  const title = `${A.short} vs ${B.short}`
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(faqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateBreadcrumbSchema([
        { name: "Home", url: "/" }, { name: "MBA colleges in Delhi", url: "/mba-colleges-delhi" }, { name: title, url: path },
      ])) }} />
      <main className="bg-white min-h-screen">
        <nav className="bg-gray-50 border-b border-gray-200">
          <ol className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-red-700">Home</Link></li><li>/</li>
            <li><Link href="/mba-colleges-delhi" className="hover:text-red-700">MBA colleges in Delhi</Link></li><li>/</li>
            <li className="text-gray-900 font-medium">{title}</li>
          </ol>
        </nav>

        <section className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white py-10 sm:py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{title}: fees, NIRF rank and placements ({admissionYear()})</h1>
            <p className="text-gray-300 max-w-3xl">A side-by-side comparison built from each college&apos;s own fee, admission and placement documents and the NIRF 2025 ranking.</p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
          <section className="bg-green-50 border-l-4 border-green-500 rounded-xl p-5">
            <h2 className="text-lg font-bold text-green-800 mb-2">Quick answer</h2>
            <p className="text-green-900 text-sm leading-relaxed">{verdict} {examLine(A, B)}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{title} at a glance</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold w-1/4">&nbsp;</th>
                    <th className="px-4 py-3 text-left font-semibold"><Link href={collegeHref(A.slug)} className="text-red-700 hover:underline">{A.short}</Link></th>
                    <th className="px-4 py-3 text-left font-semibold"><Link href={collegeHref(B.slug)} className="text-red-700 hover:underline">{B.short}</Link></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(([label, x, y], i) => (
                    <tr key={label} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <th scope="row" className="px-4 py-3 text-left font-medium text-gray-700">{label}</th>
                      <td className="px-4 py-3 text-gray-700">{x ?? "Not published"}</td>
                      <td className="px-4 py-3 text-gray-700">{y ?? "Not published"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-gray-500">&quot;Not published&quot; means we could not find the figure in the college&apos;s official documents; we do not estimate it.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">How to choose between {A.short} and {B.short}</h2>
            <ul className="space-y-3 text-gray-700 text-sm leading-relaxed list-disc pl-5">
              <li><strong>Ranking:</strong> {rankLine(A, B)}</li>
              <li><strong>Cost:</strong> {feeLine(A, B)}</li>
              <li><strong>Salaries:</strong> {payLine(A, B)} Medians are more reliable than averages, which a few large offers can lift.</li>
              <li><strong>Exams:</strong> {examLine(A, B)}</li>
              {(A.selection || B.selection) && <li><strong>Selection:</strong> {[A.selection && `${A.short}: ${A.selection}.`, B.selection && `${B.short}: ${B.selection}.`].filter(Boolean).join(" ")} A college that weighs the test score more rewards a high score; one that weighs it less gives more credit to academics, work experience and the interview.</li>}
            </ul>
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

          <section className="grid sm:grid-cols-2 gap-3">
            {[A, B].map((f) => (
              <Link key={f.slug} href={collegeHref(f.slug)} className="rounded-xl border border-gray-200 px-4 py-3 hover:border-red-300 text-sm font-medium text-gray-800">
                Full profile: {f.name} →
              </Link>
            ))}
            <Link href="/mba-colleges-delhi" className="rounded-xl border border-gray-200 px-4 py-3 hover:border-red-300 text-sm font-medium text-gray-800">All MBA colleges in Delhi NCR →</Link>
            <Link href="/counselling" className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">Talk to a counsellor →</Link>
          </section>

          <ContentTrust updated={updated} sources={[...sources, { label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" }]} />
        </div>
      </main>
    </>
  )
}
