import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import { getAllBlogs } from "@/lib/db"
import BlogListing, { SLUG_TO_CATEGORY, CATEGORY_CONFIG } from "@/components/blog/BlogListing"

export const revalidate = 300

const BASE_URL = SITE_URL

function isValidPost(p: { title: string; slug: string }): boolean {
  return p.title.trim().length >= 10 && p.slug.length >= 5
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>
}): Promise<Metadata> {
  const { cat } = await searchParams
  const category = (cat && SLUG_TO_CATEGORY[cat.toLowerCase()]) || "All"

  const titles: Record<string, string> = {
    All:              "College Insights: Guides, Tips & Admission Advice 2026",
    College:          "Delhi College Guides 2026: Comparisons, Fees & Rankings",
    Admission:        "Delhi Admission Guides 2026: DU, IPU, DTU & More",
    Exam:             "Entrance Exam Guides 2026: JEE Main, CUET, CAT & More",
    Engineering:      "Top Engineering Colleges in Delhi 2026: Fees, Rankings & Placements",
    MBA:              "Best MBA Colleges in Delhi 2026: CAT Cutoff & Placements",
    Medical:          "Top Medical Colleges in Delhi 2026: NEET Cutoff & Fees",
    Exams:            "JEE Main, CUET & Entrance Exam Guides 2026",
    "Student Life":   "Campus Life, Hostels & Student Guides: Delhi Colleges",
    "Fees & Finance": "College Fees, Scholarships & Financial Aid: Delhi 2026",
  }

  const descs: Record<string, string> = {
    All:              "Expert guides on Delhi college admissions, entrance exam preparation, MBA fees, NEET cutoffs and career planning.",
    College:          "College comparisons, rankings, fees and placement guides for Delhi NCR.",
    Admission:        "Step-by-step admission guides for Delhi University, IP University, DTU, NSUT and other Delhi NCR colleges.",
    Exam:             "Preparation tips, dates and strategies for JEE Main, CUET, CAT, NEET, CLAT and other entrance exams.",
    Engineering:      "Rankings, fees, placements, JEE Main cutoffs and reviews of top engineering colleges in Delhi NCR.",
    MBA:              "CAT cutoffs, fees, placements and reviews of top MBA colleges in Delhi NCR.",
    Medical:          "NEET cutoffs, fees, MBBS seats and reviews of top medical colleges in Delhi.",
    Exams:            "Preparation strategies, cutoffs, syllabi and tips for JEE Main, CUET and NEET.",
    "Student Life":   "Hostel facilities, campus life, clubs and everything about student life in Delhi colleges.",
    "Fees & Finance": "Scholarships and fee structures for Delhi college students.",
  }

  return genMeta({
    title: titles[category] ?? titles.All,
    description: descs[category] ?? descs.All,
    path: cat ? `/blog?cat=${cat}` : "/blog",
    keywords: ["delhi college guides", "college admission guide delhi", "mba admission delhi", "best colleges delhi blog"],
  })
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>
}) {
  const { cat } = await searchParams
  const initialCategory = (cat && SLUG_TO_CATEGORY[cat.toLowerCase()]) || "All"

  let posts: any[] = []
  let total = 0
  try {
    const result = await getAllBlogs({ limit: 100 })
    posts = (result.blogs as any[]).filter(isValidPost)
    total = result.total
  } catch {}

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Blog", url: `${BASE_URL}/blog` },
    ...(initialCategory !== "All" ? [{ name: CATEGORY_CONFIG[initialCategory]?.label ?? initialCategory, url: `${BASE_URL}/blog?cat=${cat}` }] : []),
  ])

  const blogListSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "CollegeDelhi Blog",
    description: "Expert guides on Delhi college admissions, entrance exam preparation, MBA fees, NEET cutoffs, and career planning.",
    url: `${BASE_URL}/blog`,
    publisher: { "@type": "Organization", name: "CollegeDelhi", url: BASE_URL },
    blogPost: posts.slice(0, 10).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: `${BASE_URL}/blog/${post.slug}`,
      author: { "@type": "Person", name: post.author ?? "CollegeDelhi" },
      datePublished: post.published_at ?? post.date ?? new Date().toISOString(),
      articleSection: post.category,
      ...(post.image_url && { image: post.image_url }),
    })),
  }

  return (
    <div className="bg-[#F5F6FA] min-h-screen">
      <Script id="blog-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Script id="blog-list-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema) }} />
      <BlogListing posts={posts} totalCount={total} initialCategory={initialCategory} />
    </div>
  )
}
