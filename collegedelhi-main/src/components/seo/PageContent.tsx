// Intro and FAQs the site owner writes in the admin: Blocks > type "page_content", Title = the page path.
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { generateFAQSchema } from "@/lib/seo"
import { getGuide } from "@/lib/editorial"
import EditorialGuide from "@/components/seo/EditorialGuide"
import ContentTrust from "@/components/seo/ContentTrust"

type Faq = { question: string; answer: string }

export default async function PageContent({ path, faqSchema = true }: { path: string; faqSchema?: boolean }) {
  let block: { body?: string; extra?: { faqs?: Faq[] } } | undefined
  try {
    const res = await backendFetch(`${BACKEND_URL}/blocks?type=page_content`, { next: { revalidate: 300 } })
    if (res.ok) block = ((await res.json()).data as { title?: string; body?: string; extra?: { faqs?: Faq[] } }[]).find((b) => b.title?.trim() === path)
  } catch { /* the page works without it */ }
  const guide = await getGuide("pages", path)
  const faqs = (Array.isArray(block?.extra?.faqs) ? block.extra.faqs : []).filter((f) => f.question && f.answer)
  const paragraphs = (block?.body ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  if (guide) {
    // Admin FAQs come first; the guide adds the rest. One FAQ schema for the page.
    const seen = new Set(faqs.map((f) => f.question.trim().toLowerCase()))
    const merged = { ...guide, faqs: [...faqs.map((f) => ({ q: f.question, a: f.answer })), ...(guide.faqs ?? []).filter((f) => !seen.has(f.q.trim().toLowerCase()))] }
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {paragraphs.map((p, i) => <p key={i} className="text-gray-700 leading-relaxed whitespace-pre-line">{p}</p>)}
        <EditorialGuide guide={merged} faqSchema={faqSchema} />
        <ContentTrust updated={guide.lastChecked} author={guide.author} sources={guide.sources} />
      </section>
    )
  }
  if (!paragraphs.length && !faqs.length) return null

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {paragraphs.map((p, i) => <p key={i} className="text-gray-700 leading-relaxed mb-4 whitespace-pre-line">{p}</p>)}
      {faqs.length > 0 && (
        <>
          <h2 className="text-xl font-bold text-gray-900 mt-6 mb-3">Frequently Asked Questions</h2>
          {faqs.map((f, i) => (
            <details key={i} className="bg-white border border-gray-100 rounded-xl px-4 py-3 mb-2">
              <summary className="cursor-pointer font-semibold text-gray-800 text-sm">{f.question}</summary>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{f.answer}</p>
            </details>
          ))}
          {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(faqs)).replace(/</g, "\\u003c") }} />}
        </>
      )}
    </section>
  )
}
