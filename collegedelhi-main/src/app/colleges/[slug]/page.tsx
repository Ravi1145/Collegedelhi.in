import { redirectOrNotFound } from "@/lib/redirect"
import { realCollegeSlug } from "@/lib/collegeLink"
import { admissionYear, lpa } from "@/lib/text"
import { Metadata } from "next"
import { pageMeta } from "@/lib/pageMeta"
import { permanentRedirect } from "next/navigation"
import { colleges, getCollegeBySlug } from "@/data/colleges"

export const revalidate = 300 // ISR — re-render every 5 min; on-demand revalidation via admin also busts this
import { getCollegeBySlug as getDBCollege, DBCollege, CollegeDetails } from "@/lib/db"
import CollegeProfile from "@/components/colleges/CollegeProfile"
import Admission2026Block from "@/components/colleges/Admission2026Block"
import LeadCTASection from "@/components/leads/LeadCTASection"
import { getAdmission2026 } from "@/data/admission2026"
import { generateBreadcrumbSchema, generateCollegeSchema, generateFAQSchema } from "@/lib/seo"
import type { College } from "@/types"

function ncrLocation(city?: string | null): string {
  const c = (city ?? '').trim()
  if (!c) return 'Delhi'
  return /delhi/i.test(c) ? c : `${c}, Delhi NCR`
}

function mapDBToCollege(db: DBCollege): College {
  return {
    id:               db.id ?? 0,
    slug:             db.slug,
    name:             db.name,
    shortName:        db.short_name ?? db.name,
    type:             (db.type as College['type']) ?? 'Private',
    established:      db.established ?? 0,
    affiliation:      db.affiliation ?? '',
    naac:             (db.naac_grade || '') as College['naac'],
    nirfRank:         db.nirf_rank ?? null,
    location:         ncrLocation(db.city),
    address:          db.address ?? db.city ?? 'Delhi',
    courses:          db.courses ?? [],
    specializations:  db.specializations ?? [],
    feesRange:        { min: db.fees_min ?? 0, max: db.fees_max ?? 0 },
    avgPlacement:     db.avg_placement ?? 0,
    highestPlacement: db.highest_pkg ?? 0,
    topRecruiters:    db.top_recruiters ?? [],
    entranceExams:    db.entrance_exams ?? [],
    hostel:           db.hostel ?? false,
    rating:           db.rating ?? 0,
    reviewCount:      db.review_count ?? 0,
    reviews:          [],
    tags:             db.tags ?? [],
    description:      db.description ?? '',
    highlights:       db.highlights ?? [],
    website:          db.website ?? '',
    phone:            db.phone ?? '',
    email:            db.email ?? '',
    image:            db.image_url ?? undefined,
    logo_base64:      db.logo_base64 ?? undefined,
    stream:           (db.stream as College['stream']) ?? 'Engineering',
    isRecommended:    db.isRecommended ?? false,
    how_to_reach:     db.how_to_reach,
  }
}

const inLakh = (rupees: number) => rupees >= 100000 ? `${(rupees / 100000).toFixed(1).replace(/\.0$/, "")}L` : rupees.toLocaleString("en-IN")

interface Props {
  params: Promise<{ slug: string }>
}

// Generate static params: local static + Express backend published
export async function generateStaticParams() {
  const localSlugs = colleges.map((c) => ({ slug: c.slug }))
  const slugSet = new Set(localSlugs.map((s) => s.slug))

  // Add Express backend published college slugs
  try {
    const { getAllColleges } = await import('@/lib/db')
    const { colleges: dbColleges } = await getAllColleges({ status: 'published', limit: 500 })
    for (const c of dbColleges) {
      if (!slugSet.has(c.slug)) {
        localSlugs.push({ slug: c.slug })
        slugSet.add(c.slug)
      }
    }
  } catch { /* ignore — backend not running yet */ }

  return localSlugs
}

// Resolve college + details: Supabase published first, then local, then external API
async function resolveCollege(slug: string): Promise<{ college: College; details?: CollegeDetails; seo?: { title?: string; description?: string; city?: string } } | null> {
  // 1. Try Supabase published colleges
  {
    const dbCollege = await getDBCollege(slug)
    if (dbCollege && dbCollege.status === 'published') {
      // Merge top-level faqs into details so CollegeProfile and FAQ schema can find them
      const details: CollegeDetails | undefined = dbCollege.details
        ? { ...dbCollege.details, faqs: dbCollege.details.faqs ?? dbCollege.faqs }
        : dbCollege.faqs?.length
          ? { faqs: dbCollege.faqs }
          : undefined
      return { college: mapDBToCollege(dbCollege), details, seo: { title: dbCollege.meta_title, description: dbCollege.meta_desc, city: dbCollege.city } }
    }
  }

  // 2. Try local static data
  const local = getCollegeBySlug(slug)
  if (local) return { college: local, details: local.details }

  return null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const resolved = await resolveCollege(slug)
  if (!resolved) return {}
  const { college } = resolved

  const { seo } = resolved

  // Only what the record really has; an empty value leaves its whole phrase out.
  const { min, max } = college.feesRange
  const fees = !min && !max ? "" : !max || min === max ? `₹${inLakh(min || max)}` : `₹${inLakh(min)}–₹${inLakh(max)}`
  const ranks = [college.naac && `NAAC ${college.naac}`, college.nirfRank && `NIRF #${college.nirfRank}`].filter(Boolean).join(", ")
  const facts = [ranks, fees && `fees ${fees} a year`, college.avgPlacement > 0 && `average package ${lpa(college.avgPlacement)}`].filter(Boolean).join("; ")
  const city = seo?.city || "Delhi NCR"
  const year = admissionYear()
  const titleName = college.name.length > 30 && college.shortName ? college.shortName : college.name

  return pageMeta({
    exact: { title: !!seo?.title, description: !!seo?.description },
    title: seo?.title || `${titleName} Admission ${year}: Fees, Cutoff & Placements`,
    description: seo?.description || `${college.name}, ${city}: admission ${year}.${facts ? ` ${facts}.` : ""} Courses, eligibility and how to apply.`,
    path: `/colleges/${slug}`,
    keywords: [
      college.name.toLowerCase(),
      college.shortName.toLowerCase(),
      `${college.shortName.toLowerCase()} admission 2026`,
      `${college.shortName.toLowerCase()} fees`,
      `${college.shortName.toLowerCase()} placements`,
      `${college.shortName.toLowerCase()} cutoff 2026`,
      `${college.shortName.toLowerCase()} reviews`,
      `${college.name.toLowerCase()} Delhi`,
      "colleges in Delhi",
      "Delhi college admission 2026",
    ],
  })
}

export default async function CollegePage({ params }: Props) {
  const { slug } = await params
  const resolved = await resolveCollege(slug)
  if (!resolved) {
    const real = realCollegeSlug(slug)
    if (real && real !== slug) permanentRedirect(`/colleges/${real}`)
    return redirectOrNotFound(`/colleges/${slug}`)
  }
  const { college, details } = resolved
  const admissionData = getAdmission2026(slug)

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Colleges", url: "/colleges" },
    { name: college.shortName, url: `/colleges/${slug}` },
  ])

  const collegeSchema = generateCollegeSchema({
    name: college.name,
    description: college.description,
    address: college.address,
    phone: college.phone,
    email: college.email,
    website: college.website,
    established: college.established,
    naac: college.naac,
    nirfRank: college.nirfRank,
    courses: college.courses,
    image: college.image,
    rating: college.rating,
    reviewCount: college.reviewCount,
    slug,
    reviews: college.reviews ?? [],
  })

  // Build FAQ schema from details.faqs (DB) or college.faqs (static)
  const rawFaqs = details?.faqs ?? (college as unknown as { faqs?: { q: string; a: string }[] }).faqs ?? []
  const faqSchema = rawFaqs.length > 0
    ? generateFAQSchema(rawFaqs.map((f: { q: string; a: string }) => ({ question: f.q, answer: f.a })))
    : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collegeSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <div className="bg-surface min-h-screen">
        <CollegeProfile college={college} details={details} />
        {admissionData && (
          <Admission2026Block collegeName={college.shortName || college.name} data={admissionData} />
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <LeadCTASection
            source="college_page"
            collegeName={college.name}
            heading={`Want Admission in ${college.shortName || college.name}?`}
            subtext="Get the real 2026 cutoff, fee breakdown, and your admission chances — a Delhi expert will call you back with a step-by-step plan. 100% free."
          />
        </div>
      </div>
    </>
  )
}
