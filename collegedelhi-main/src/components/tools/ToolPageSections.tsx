import Link from "next/link"
import { ChevronRight, ListOrdered, Database, HelpCircle, Wrench, Lightbulb } from "lucide-react"

/**
 * The standard content block that sits under every tool.
 *
 * Every tool page used to be a hero plus the tool widget and nothing else —
 * one section of content, which is thin for a page meant to rank. This renders
 * five more from a per-tool spec (see toolPageContent.ts), so each tool page
 * carries six sections counting the tool itself:
 *
 *   1. the tool                (already on the page)
 *   2. How it works            — the actual steps, per tool
 *   3. What the results are based on — the fields and rules behind the output
 *   4. A reference table       — definitions/mappings the tool relies on
 *   5. Tips / how to read it   — how to act on the output
 *   6. FAQs                    — emitted as FAQPage JSON-LD by the page
 *
 * Deliberately no invented statistics. Fees, packages and cutoff numbers are
 * not hardcoded here — the audit already flagged fabricated on-site figures as
 * a trust problem (P1-7), and a static number would drift from the database
 * the moment it changed. Content here is methodology, definitions and guidance,
 * all of which is verifiable against the tool's own behaviour.
 */

export interface ToolStep {
  title: string
  body: string
}

export interface ToolTableSpec {
  heading: string
  intro?: string
  columns: string[]
  rows: string[][]
  footnote?: string
}

export interface ToolFAQ {
  q: string
  a: string
}

export interface RelatedTool {
  label: string
  href: string
  desc: string
}

/** Which blocks to render. Pages that already carry their own FAQ or
 *  "related guides" list pass a subset, so we top them up to six sections
 *  instead of bolting on a duplicate of something they already have. */
export type ToolSectionKey = "howItWorks" | "basis" | "table" | "tips" | "faqs" | "related"

const ALL_SECTIONS: ToolSectionKey[] = ["howItWorks", "basis", "table", "tips", "faqs", "related"]

export interface ToolPageContent {
  /** Plain-language explanation of what the tool does, 1-2 sentences. */
  howItWorksIntro?: string
  steps?: ToolStep[]
  /** Which data the output is derived from, and the rules applied. */
  basisHeading?: string
  basisPoints?: string[]
  table?: ToolTableSpec
  tipsHeading?: string
  tips?: string[]
  faqs?: ToolFAQ[]
  related?: RelatedTool[]
}

function SectionShell({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-gray-900 mb-4">
        <span className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function ToolPageSections({
  toolName,
  content,
  sections = ALL_SECTIONS,
}: {
  toolName: string
  content: ToolPageContent
  /** Defaults to all six. Pass a subset for a page that already has some. */
  sections?: ToolSectionKey[]
}) {
  const { howItWorksIntro, steps, basisHeading, basisPoints, table, tipsHeading, tips, faqs, related } = content
  // A block renders only if it was asked for AND there is content for it.
  const show = (k: ToolSectionKey) => sections.includes(k)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 space-y-5">

      {/* 2 — How it works */}
      {show("howItWorks") && steps?.length ? (
      <SectionShell icon={ListOrdered} title={`How the ${toolName} works`}>
        {howItWorksIntro && <p className="text-sm text-gray-600 leading-relaxed mb-4">{howItWorksIntro}</p>}
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0A1628] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900">{s.title}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </SectionShell>
      ) : null}

      {/* 3 — What the results are based on */}
      {show("basis") && basisPoints?.length ? (
      <SectionShell icon={Database} title={basisHeading ?? "What the results are based on"}>
        <ul className="space-y-2">
          {basisPoints.map((p) => (
            <li key={p} className="flex gap-2 text-sm text-gray-600 leading-relaxed">
              <span className="text-orange-500 mt-0.5 shrink-0">•</span>
              {p}
            </li>
          ))}
        </ul>
      </SectionShell>
      ) : null}

      {/* 4 — Reference table. Scrolls inside its own box so a wide table can
             never push the page into horizontal scroll on a phone. */}
      {show("table") && table ? (
      <SectionShell icon={Wrench} title={table.heading}>
        {table.intro && <p className="text-sm text-gray-600 leading-relaxed mb-4">{table.intro}</p>}
        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full min-w-[32rem] text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {table.columns.map((c) => (
                  <th key={c} className="text-left font-semibold text-gray-700 px-3 py-2 border-b border-gray-200 whitespace-nowrap">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i} className="border-b border-gray-100 last:border-0">
                  {row.map((cell, j) => (
                    <td key={j} className={`px-3 py-2 align-top ${j === 0 ? "font-medium text-gray-900 whitespace-nowrap" : "text-gray-600"}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {table.footnote && <p className="text-xs text-gray-400 mt-3 leading-relaxed">{table.footnote}</p>}
      </SectionShell>
      ) : null}

      {/* 5 — Tips */}
      {show("tips") && tips?.length ? (
      <SectionShell icon={Lightbulb} title={tipsHeading ?? "Tips"}>
        <ul className="space-y-2">
          {tips.map((t) => (
            <li key={t} className="flex gap-2 text-sm text-gray-600 leading-relaxed">
              <span className="text-orange-500 mt-0.5 shrink-0">→</span>
              {t}
            </li>
          ))}
        </ul>
      </SectionShell>
      ) : null}

      {/* 6 — FAQs. <details> so it works with JS disabled and stays crawlable. */}
      {show("faqs") && faqs?.length ? (
      <SectionShell icon={HelpCircle} title={`${toolName} — frequently asked questions`}>
        <div className="divide-y divide-gray-100">
          {faqs.map((f) => (
            <details key={f.q} className="group py-3 first:pt-0 last:pb-0">
              <summary className="flex items-start justify-between gap-3 cursor-pointer list-none">
                <span className="text-sm font-semibold text-gray-900">{f.q}</span>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 mt-0.5 transition-transform group-open:rotate-90" />
              </summary>
              <p className="text-sm text-gray-600 leading-relaxed mt-2">{f.a}</p>
            </details>
          ))}
        </div>
      </SectionShell>
      ) : null}

      {/* Related tools — internal linking */}
      {show("related") && related?.length ? (
      <section className="bg-[#0A1628] rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-white mb-4">Other free tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {related.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3.5 transition-colors group"
            >
              <p className="text-sm font-semibold text-white group-hover:text-orange-300 transition-colors">{r.label}</p>
              <p className="text-xs text-blue-200/70 mt-0.5">{r.desc}</p>
            </Link>
          ))}
        </div>
      </section>
      ) : null}
    </div>
  )
}

/** FAQPage JSON-LD for a tool's FAQ list. Kept here so the shape can't drift
 *  from what ToolPageSections actually renders — Google requires the markup to
 *  match the visible text.
 *
 *  Returns null when there are no FAQs, so a page that renders the FAQ block
 *  from its own markup (and passes a `sections` subset without "faqs") cannot
 *  accidentally emit an empty FAQPage, which Google treats as invalid. Callers
 *  should skip the <Script> entirely on null. */
export function toolFaqSchema(faqs: ToolFAQ[] | undefined) {
  if (!faqs?.length) return null
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }
}
