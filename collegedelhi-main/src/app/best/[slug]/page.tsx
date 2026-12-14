import { collegeHref } from "@/lib/collegeLink"
import { pageMeta } from "@/lib/pageMeta"
import type { Metadata } from "next"
import Link from "next/link"
import { redirectOrNotFound } from "@/lib/redirect"
import { lpa } from "@/lib/text"
import LeadCTASection from "@/components/leads/LeadCTASection"
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { getListingPage } from "@/lib/cms"

// Pages built in the admin panel (Content > Listing pages). Colleges are picked by the admin's filters and pins.
export const revalidate = 300
export const dynamicParams = true

interface Props {
  params: Promise<{ slug: string }>
}

// Rendered on the first visit and then cached, so building the site does not depend on the database.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getListingPage(slug)
  if (!page) return { title: "Page not found", robots: { index: false, follow: false } }
  const base = await pageMeta({
    exact: { title: !!page.metaTitle, description: !!page.metaDesc },
    title: page.metaTitle || page.title,
    description: page.metaDesc || page.intro.slice(0, 155) || page.title,
    path: `/best/${page.slug}`,
  })
  return page.noindex ? { ...base, robots: { index: false, follow: true } } : base
}

const rupees = (n?: number | null) => (n ? `₹${Number(n).toLocaleString("en-IN")}` : null)

export default async function BestListingPage({ params }: Props) {
  const { slug } = await params
  const page = await getListingPage(slug)
  if (!page) return redirectOrNotFound(`/best/${slug}`)

  const paragraphs = page.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  const schemas = [
    generateBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: "Colleges", url: "/colleges" },
      { name: page.h1, url: `/best/${page.slug}` },
    ]),
    ...(page.faqs.length ? [generateFAQSchema(page.faqs)] : []),
  ]

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, "\\u003c") }} />
      ))}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:underline">Home</Link> / <Link href="/colleges" className="hover:underline">Colleges</Link> / <span>{page.h1}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">{page.h1}</h1>
      {page.intro && <p className="text-gray-700 leading-relaxed mb-8 max-w-3xl">{page.intro}</p>}

      {page.colleges.length === 0 ? (
        <p className="text-gray-600 mb-8">No colleges match this list yet. Check back soon, or browse <Link href="/colleges" className="text-blue-700 underline">all colleges</Link>.</p>
      ) : (
        <ol className="space-y-3 mb-10">
          {page.colleges.map((c, i) => (
            <li key={c.slug} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-4">
                <span className="text-xl font-extrabold text-blue-700 w-8 shrink-0">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-gray-900">
                    <Link href={collegeHref(c.slug)} className="hover:underline">{c.name}</Link>
                  </h2>
                  <p className="text-sm text-gray-600">{[c.city, c.type, c.nirf_rank ? `NIRF ${c.nirf_rank}` : null].filter(Boolean).join(" · ")}</p>
                  <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
                    {c.rating ? <div><dt className="inline text-gray-500">Rating </dt><dd className="inline font-medium">{c.rating}/5</dd></div> : null}
                    {c.fees_min ? <div><dt className="inline text-gray-500">Fees from </dt><dd className="inline font-medium">{rupees(c.fees_min)}</dd></div> : null}
                    {c.avg_placement ? <div><dt className="inline text-gray-500">Average package </dt><dd className="inline font-medium">{lpa(c.avg_placement)}</dd></div> : null}
                  </dl>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {paragraphs.length > 0 && (
        <section className="mb-10 max-w-3xl space-y-4 text-gray-700 leading-relaxed">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </section>
      )}

      {page.faqs.length > 0 && (
        <section className="mb-10 max-w-3xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently asked questions</h2>
          <div className="space-y-3">
            {page.faqs.map((f) => (
              <details key={f.question} className="rounded-xl border border-gray-200 bg-white p-4">
                <summary className="cursor-pointer font-semibold text-gray-900">{f.question}</summary>
                <p className="mt-2 text-gray-700">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <LeadCTASection source={`best_${page.slug}`} />
    </main>
  )
}
