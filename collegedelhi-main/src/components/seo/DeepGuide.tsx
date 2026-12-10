import Link from "next/link"

export type GuideSection = {
  id: string
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  table?: { head: string[]; rows: string[][] }
  links?: { label: string; href: string }[]
}
export type Guide = { title: string; intro: string; sections: GuideSection[]; faqs: { q: string; a: string }[] }

// Long-form reading section placed under a listing page. Content is evergreen guidance: it states how to evaluate and
// apply, and points to official sources for numbers that change every year, so nothing here goes stale or unverifiable.
export default function DeepGuide({ guide }: { guide: Guide }) {
  return (
    <section className="max-w-4xl mx-auto px-4 py-12" aria-labelledby="deep-guide-title">
      <h2 id="deep-guide-title" className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-4">{guide.title}</h2>
      <p className="text-gray-700 leading-relaxed mb-6">{guide.intro}</p>

      <nav aria-label="In this guide" className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-10">
        <p className="text-sm font-bold text-gray-900 mb-2">In this guide</p>
        <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1 columns-1 sm:columns-2">
          {guide.sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className="hover:text-red-700 hover:underline">{s.heading}</a></li>
          ))}
          <li><a href="#guide-faqs" className="hover:text-red-700 hover:underline">More questions answered</a></li>
        </ol>
      </nav>

      <div className="space-y-10">
        {guide.sections.map((s) => (
          <article key={s.id} id={s.id} className="scroll-mt-24">
            <h3 className="text-xl font-bold text-gray-900 mb-3">{s.heading}</h3>
            {s.paragraphs?.map((p, i) => <p key={i} className="text-gray-700 leading-relaxed mb-3">{p}</p>)}
            {s.bullets && (
              <ul className="list-disc pl-5 space-y-2 text-gray-700 mb-3">
                {s.bullets.map((b, i) => <li key={i} className="leading-relaxed">{b}</li>)}
              </ul>
            )}
            {s.table && (
              <div className="overflow-x-auto rounded-xl border border-gray-100 mb-3">
                <table className="w-full text-sm">
                  <thead className="bg-gray-900 text-white"><tr>{s.table.head.map((h) => <th key={h} className="px-3 py-2 text-left text-xs font-semibold">{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r, i) => (
                    <tr key={i} className={i % 2 ? "bg-gray-50" : "bg-white"}>{r.map((c, j) => <td key={j} className={`px-3 py-2 text-xs text-gray-700 ${j === 0 ? "font-semibold" : ""}`}>{c}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            {s.links && (
              <p className="text-sm text-gray-600">
                Related: {s.links.map((l, i) => <span key={l.href}>{i > 0 && " · "}<Link href={l.href} className="text-red-700 hover:underline">{l.label}</Link></span>)}
              </p>
            )}
          </article>
        ))}
      </div>

      <div id="guide-faqs" className="mt-12 scroll-mt-24">
        <h3 className="text-xl font-bold text-gray-900 mb-4">More questions answered</h3>
        <div className="space-y-3">
          {guide.faqs.map((f) => (
            <details key={f.q} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm group">
              <summary className="font-semibold text-gray-900 text-sm cursor-pointer list-none flex justify-between gap-3">
                {f.q}<span className="text-gray-400 text-lg group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 text-sm mt-3 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-10 border-t border-gray-100 pt-4">
        Fees, cutoffs, dates and seat numbers change every admission cycle. Treat this guide as a framework and confirm current figures on each
        institute's official website and the official counselling portal. See our <Link href="/editorial-policy" className="underline">editorial policy</Link> for how we verify data.
      </p>
    </section>
  )
}
