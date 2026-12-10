import Link from "next/link"
import DeepGuide, { type Guide } from "@/components/seo/DeepGuide"
import MbaLeadForm from "@/components/leads/MbaLeadForm"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"

type Props = {
  h1: string
  lead: string
  path: string
  crumbs: { name: string; url: string }[]
  guide: Guide
  source: "lead_magnet" | "cutoff_page" | "exam_page"
  published: string      // ISO date the page was first published
  formHeading?: string
  formSubtext?: string
}

export default function MbaContentPage({ h1, lead, path, crumbs, guide, source, published, formHeading, formSubtext }: Props) {
  const trail = [{ name: "Home", url: "/" }, ...crumbs]
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    datePublished: published,
    dateModified: published,
    mainEntityOfPage: `${SITE_URL}${path}`,
    author: { "@type": "Organization", name: "CollegeDelhi Editorial Team", url: `${SITE_URL}/editorial-policy` },
    publisher: { "@type": "Organization", name: "CollegeDelhi", url: SITE_URL },
  }
  const date = new Date(published).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(guide.faqs.map((f) => ({ question: f.q, answer: f.a })))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateBreadcrumbSchema(trail)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />

      <div className="bg-[#0A1628] py-12 px-4">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-blue-300 mb-4">
              {trail.map((c, i) => (
                <span key={c.url} className="flex items-center gap-2">
                  {i > 0 && <span>/</span>}
                  {i < trail.length - 1 ? <Link href={c.url} className="hover:text-white">{c.name}</Link> : <span className="text-white">{c.name}</span>}
                </span>
              ))}
            </nav>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">{h1}</h1>
            <p className="text-blue-200 text-base">{lead}</p>
            <p className="text-blue-300 text-xs mt-4">
              Published <time dateTime={published}>{date}</time> · Compiled by the CollegeDelhi editorial team ·{" "}
              <Link href="/editorial-policy" className="underline hover:text-white">How we verify data</Link>
            </p>
          </div>
          <div className="lg:col-span-2"><MbaLeadForm source={source} heading={formHeading} subtext={formSubtext} /></div>
        </div>
      </div>

      <DeepGuide guide={guide} />

      <div className="max-w-2xl mx-auto px-4 pb-16">
        <MbaLeadForm source={source} heading={formHeading} subtext={formSubtext} />
      </div>
    </>
  )
}
