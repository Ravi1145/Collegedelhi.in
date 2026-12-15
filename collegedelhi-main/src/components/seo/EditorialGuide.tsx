// Renders a Guide (src/content/...) as question-led sections: direct answer first, then detail and tables.
import Link from "next/link"
import type { Guide } from "@/lib/editorial"
import { generateFAQSchema } from "@/lib/seo"

const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c")

export default function EditorialGuide({ guide, faqSchema = true, showSummary = true, className = "" }: { guide: Guide; faqSchema?: boolean; showSummary?: boolean; className?: string }) {
  const faqs = guide.faqs ?? []
  return (
    <div className={`space-y-6 ${className}`}>
      {showSummary && guide.summary && (
        <p className="rounded-2xl border-l-4 border-orange-500 bg-orange-50 p-4 text-[15px] leading-relaxed text-gray-800">{guide.summary}</p>
      )}

      {guide.sections.length > 1 && (
        <nav aria-label="On this page" className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">On this page</p>
          <ol className="grid gap-1 text-sm sm:grid-cols-2">
            {guide.sections.map((s, i) => (
              <li key={i}><a href={`#g-${i}`} className="text-gray-700 hover:text-orange-700 hover:underline">{s.heading}</a></li>
            ))}
          </ol>
        </nav>
      )}

      {guide.sections.map((s, i) => (
        <section key={i} id={`g-${i}`} className="scroll-mt-32 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-bold text-gray-900 sm:text-xl">{s.heading}</h2>
          {s.answer && <p className="mb-3 font-medium leading-relaxed text-gray-800">{s.answer}</p>}
          {s.paragraphs?.map((p, j) => <p key={j} className="mb-3 leading-relaxed text-gray-700">{p}</p>)}
          {s.bullets && <ul className="mb-3 list-disc space-y-1.5 pl-5 text-gray-700">{s.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
          {s.steps && <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-gray-700">{s.steps.map((b, j) => <li key={j}>{b}</li>)}</ol>}
          {s.table && (
            <div className="mt-2 overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[480px] text-left text-sm">
                {s.table.caption && <caption className="bg-gray-50 px-3 py-2 text-left text-xs font-semibold text-gray-600">{s.table.caption}</caption>}
                <thead className="bg-gray-50 text-gray-700"><tr>{s.table.head.map((h, j) => <th key={j} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {s.table.rows.map((r, j) => <tr key={j}>{r.map((c, k) => k === 0 ? <th key={k} scope="row" className="px-3 py-2 font-medium text-gray-900">{c}</th> : <td key={k} className="px-3 py-2 text-gray-700">{c}</td>)}</tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      {faqs.length > 0 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-bold text-gray-900 sm:text-xl">Frequently asked questions</h2>
          <div className="divide-y divide-gray-100">
            {faqs.map((f, i) => (
              <div key={i} className="py-3">
                <h3 className="font-semibold text-gray-900">{f.q}</h3>
                <p className="mt-1 leading-relaxed text-gray-700">{f.a}</p>
              </div>
            ))}
          </div>
          {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a })))) }} />}
        </section>
      )}

      {guide.related && guide.related.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {guide.related.map((r) => <Link key={r.href} href={r.href} className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm hover:border-orange-300">{r.label}</Link>)}
        </div>
      )}
    </div>
  )
}
