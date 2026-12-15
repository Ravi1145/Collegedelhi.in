import { collegeHref } from "@/lib/collegeLink"
import { pageMeta } from "@/lib/pageMeta"
import { redirectOrNotFound } from "@/lib/redirect"
import { Metadata } from "next"
import Image from "next/image"
import { permanentRedirect } from "next/navigation"
import Link from "next/link"
import { getBlogBySlug as getDBBlog, getAllBlogs, getAllColleges } from "@/lib/db"
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { Clock, Calendar, ChevronRight, Tag, ArrowRight, Star, GraduationCap, Phone, Lightbulb, Newspaper, FileText } from "lucide-react"
import ShareButtons from "@/components/blog/ShareButtons"
import StickyAside from "@/components/ui/StickyAside"
import LeadCapture from "@/components/leads/LeadCapture"
import ContentTrust from "@/components/seo/ContentTrust"
import { getGuide, guideToHtml, guideWords } from "@/lib/editorial"
import { SITE_URL } from "@/lib/site"

export const revalidate = 300

const BASE_URL = SITE_URL

interface Props { params: Promise<{ slug: string }> }

interface Post {
  id: number | string; slug: string; title: string; excerpt: string
  body: string; author: string; date?: string; published_at?: string
  readTime?: string; read_time?: string; category: string; tags: string[]
  image_url?: string
  updated_at?: string
  meta_title?: string
  meta_desc?: string
}

const CATEGORY_CONFIG: Record<string, { emoji: string; bg: string; badge: string; badgeText: string }> = {
  College:        { emoji: "🏫", bg: "from-blue-600 to-blue-800",    badge: "bg-blue-100 text-blue-700",     badgeText: "College" },
  Admission:      { emoji: "🎓", bg: "from-purple-600 to-purple-800", badge: "bg-purple-100 text-purple-700", badgeText: "Admission" },
  Exam:           { emoji: "📝", bg: "from-orange-500 to-orange-700", badge: "bg-orange-100 text-orange-700", badgeText: "Exam" },
  Engineering:    { emoji: "⚙️",  bg: "from-blue-600 to-blue-800",    badge: "bg-blue-100 text-blue-700",     badgeText: "Engineering" },
  MBA:            { emoji: "🎓", bg: "from-orange-500 to-orange-700", badge: "bg-orange-100 text-orange-700", badgeText: "MBA" },
  Medical:        { emoji: "🏥", bg: "from-red-500 to-red-700",       badge: "bg-red-100 text-red-700",       badgeText: "Medical" },
  Exams:          { emoji: "📝", bg: "from-purple-600 to-purple-800", badge: "bg-purple-100 text-purple-700", badgeText: "Exams" },
  "Student Life": { emoji: "🎒", bg: "from-green-600 to-green-800",   badge: "bg-green-100 text-green-700",   badgeText: "Student Life" },
  "Fees & Finance":{ emoji: "💰", bg: "from-yellow-500 to-yellow-700", badge: "bg-yellow-100 text-yellow-700", badgeText: "Fees & Finance" },
}

const EXPLORE_LINKS = [
  { label: "Engineering Colleges", href: "/colleges?stream=Engineering", icon: "🏛️" },
  { label: "Top MBA Colleges",     href: "/colleges?stream=MBA",         icon: "🎓" },
  { label: "Medical Colleges",     href: "/colleges?stream=Medical",     icon: "🏥" },
  { label: "Government Colleges",  href: "/colleges?type=Government",    icon: "📊" },
  { label: "All Colleges",         href: "/colleges",                    icon: "🏫" },
  { label: "CUET Colleges",         href: "/cuet-colleges-delhi",       icon: "📝" },
  { label: "Cutoffs 2026",         href: "/cutoffs",               icon: "📉" },
  { label: "Free Counselling",     href: "/counselling",                 icon: "🤝" },
]

// An "FAQs" heading (h2) followed by question (h3) and answer paragraphs becomes FAQPage schema
function faqsFrom(html: string): { question: string; answer: string }[] {
  const start = html.search(/<h2[^>]*>(?:(?!<\/h2>)[\s\S])*?(?:FAQ|Frequently Asked)(?:(?!<\/h2>)[\s\S])*<\/h2>/i)
  if (start < 0) return []
  const section = html.slice(start).split(/<h2[\s>]/i)[1] ?? ""
  const text = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()
  return section.split(/<h3[^>]*>/i).slice(1).map((block) => {
    const [question, rest = ""] = block.split(/<\/h3>/i)
    return { question: text(question), answer: text([...rest.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]).join(" ")) }
  }).filter((f) => f.question && f.answer)
}

// Rendered on the first visit and then cached, so building the site does not depend on the database.
export async function generateStaticParams() {
  return []
}

async function resolvePost(slug: string): Promise<Post | null> {
  const [fromDb, file] = await Promise.all([resolveDbPost(slug), getGuide("blog", slug)])
  if (!file) return fromDb
  // A repo guide (src/content/blog) is the newer, fuller version of the post: its text wins.
  const words = guideWords(file)
  return {
    ...(fromDb ?? { id: slug, slug, tags: [], category: "General" }),
    slug: fromDb?.slug ?? slug,
    title: file.title || fromDb?.title || slug,
    excerpt: file.description || fromDb?.excerpt || "",
    body: guideToHtml(file),
    author: file.author || fromDb?.author || "CollegeDelhi Editorial Team",
    published_at: fromDb?.published_at ?? file.publishedAt ?? file.lastChecked,
    updated_at: file.lastChecked,
    read_time: `${Math.max(1, Math.round(words / 200))} min read`,
    category: file.category || fromDb?.category || "General",
    meta_title: file.title ? undefined : fromDb?.meta_title,
    meta_desc: file.description ? undefined : fromDb?.meta_desc,
  } as Post
}

async function resolveDbPost(slug: string): Promise<Post | null> {
    const db = await getDBBlog(slug)
    if (db && db.title && db.title.trim().length >= 10) {
      return {
        id: db.id ?? slug, slug: db.slug, title: db.title,
        excerpt: db.excerpt ?? "", body: db.body ?? "",
        author: db.author ?? "CollegeDelhi",
        published_at: db.published_at, read_time: db.read_time,
        category: db.category ?? "General", tags: db.tags ?? [],
        image_url: db.image_url,
        updated_at: db.updated_at,
        meta_title: db.meta_title, meta_desc: db.meta_desc,
      }
    }
  return null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await resolvePost(slug)
  if (!post) return {}
  return pageMeta({
    exact: { title: !!post.meta_title, description: !!post.meta_desc },
    title: post.meta_title || post.title,
    description: post.meta_desc || post.excerpt,
    path: `/blog/${slug}`,
    keywords: post.tags,
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await resolvePost(slug)
  if (!post) return redirectOrNotFound(`/blog/${slug}`)

  // The backend also resolves a post by its previously-published slugs, so a
  // renamed post is reachable via its old URL — send those to the canonical one.
  if (post.slug && post.slug !== slug) permanentRedirect(`/blog/${post.slug}`)

  const cfg = CATEGORY_CONFIG[post.category] ?? { emoji: "📌", bg: "from-[#0A1628] to-[#1E3A5F]", badge: "bg-gray-100 text-gray-700", badgeText: post.category }

  // ── Inject inline styles into HTML content so formatting works even if CSS doesn't load ─
  const styleBlogHTML = (html: string): string => {
    return html
      // Wrap EVERY table in a horizontally-scrollable container so a wide table
      // never overflows the page on mobile (bare tables were cutting off content).
      .replace(/<table/g, '<div class="table-wrap"><table')
      .replace(/<\/table>/g, '</table></div>')
      // Collapse double-wrapping for tables that were already wrapped in the source
      .replace(/<div class="table-wrap">\s*<div class="table-wrap">/g, '<div class="table-wrap">')
      .replace(/<\/table>\s*<\/div>\s*<\/div>/g, '</table></div>')
      // Tables — style the wrapper + table
      .replace(/<div class="table-wrap">/g, '<div class="table-wrap" style="overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:1.5rem 0;border-radius:14px;border:1px solid #e5e7eb;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,0.04)">')
      .replace(/<table(?![^>]*style=)/g, '<table style="width:100%;min-width:480px;border-collapse:collapse;border-spacing:0;font-size:14px;margin:0"')
      .replace(/<thead(?![^>]*style=)/g, '<thead style="background:#0A1628;color:#fff"')
      .replace(/<th(?![^>]*style=)/g, '<th style="padding:12px 16px;text-align:left;font-weight:700;color:#fff;background:#0A1628;font-size:13px;border:none;white-space:nowrap"')
      .replace(/<td(?![^>]*style=)/g, '<td style="padding:11px 16px;color:#374151;vertical-align:top;border:none;border-bottom:1px solid #f3f4f6"')
      // Headings
      .replace(/<h2(?![^>]*style=)/g, '<h2 style="font-size:1.375rem;font-weight:800;color:#0A1628;margin:2.25rem 0 0.875rem 0;padding-bottom:0.5rem;border-bottom:2px solid #fed7aa;line-height:1.3"')
      .replace(/<h3(?![^>]*style=)/g, '<h3 style="font-size:1.125rem;font-weight:700;color:#1f2937;margin:1.5rem 0 0.5rem 0;line-height:1.4"')
      .replace(/<h4(?![^>]*style=)/g, '<h4 style="font-size:1rem;font-weight:700;color:#374151;margin:1rem 0 0.375rem 0"')
      // Paragraphs
      .replace(/<p(?![^>]*style=)/g, '<p style="margin:0 0 1rem 0;color:#4b5563;line-height:1.75;font-size:15px"')
      // Lists
      .replace(/<ul(?![^>]*style=)/g, '<ul style="list-style-type:disc;list-style-position:outside;margin:0.75rem 0 1.25rem 1.5rem;padding-left:0.5rem"')
      .replace(/<ol(?![^>]*style=)/g, '<ol style="list-style-type:decimal;list-style-position:outside;margin:0.75rem 0 1.25rem 1.5rem;padding-left:0.5rem"')
      .replace(/<li(?![^>]*style=)/g, '<li style="margin-bottom:0.5rem;color:#4b5563;padding-left:0.375rem;display:list-item;font-size:15px;line-height:1.7"')
      // Strong
      .replace(/<strong(?![^>]*style=)/g, '<strong style="font-weight:700;color:#0A1628"')
      .replace(/<b(?![^>]*style=)/g, '<b style="font-weight:700;color:#0A1628"')
      // Links
      .replace(/<a(?![^>]*style=)/g, '<a style="color:#ea580c;text-decoration:underline;text-decoration-color:#fdba74"')
      // Blockquote
      .replace(/<blockquote(?![^>]*style=)/g, '<blockquote style="border-left:4px solid #f97316;background:#fff7ed;padding:14px 20px;margin:20px 0;border-radius:0 8px 8px 0;font-style:italic;color:#9a3412"')
  }

  const dateStr = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : (post.date ?? "")
  const readTime = post.read_time ?? post.readTime ?? "5 min read"
  const pageUrl = `${BASE_URL}/blog/${slug}`
  const isHTML = post.body.trimStart().startsWith("<")

  // ── Parallel fetches ─────────────────────────────────────────────────────
  let related: Post[] = []
  let topColleges: { name: string; slug: string; type?: string; naac_grade?: string }[] = []
  let latestArticles: { slug: string; title: string; image_url?: string; category: string; published_at?: string }[] = []

  try {
    const [relResult, colResult, latestResult] = await Promise.allSettled([
      getAllBlogs({ category: post.category, limit: 4 }),
      getAllColleges({ limit: 6, featured: "true" }),
      getAllBlogs({ limit: 5 }),
    ])

    if (relResult.status === "fulfilled") {
      related = relResult.value.blogs
        .filter((b) => b.slug !== slug)
        .slice(0, 3)
        .map((b) => ({
          id: b.id ?? b.slug, slug: b.slug, title: b.title,
          excerpt: b.excerpt ?? "", body: "",
          author: b.author ?? "CollegeDelhi",
          published_at: b.published_at, read_time: b.read_time,
          category: b.category ?? "General", tags: b.tags ?? [],
          image_url: b.image_url,
        }))
    }
    if (colResult.status === "fulfilled") {
      topColleges = colResult.value.colleges.slice(0, 6).map((c) => ({
        name: c.name, slug: c.slug as string,
        type: c.type as string | undefined,
        naac_grade: c.naac_grade as string | undefined,
      }))
    }
    if (latestResult.status === "fulfilled") {
      latestArticles = latestResult.value.blogs
        .filter((b) => b.slug !== slug)
        .slice(0, 4)
        .map((b) => ({
          slug: b.slug, title: b.title,
          image_url: b.image_url,
          category: b.category ?? "General",
          published_at: b.published_at,
        }))
    }
  } catch {}

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: cfg.badgeText, url: `/blog?cat=${post.category.toLowerCase()}` },
    { name: post.title.slice(0, 60), url: `/blog/${slug}` },
  ])

  const rawDate = post.published_at ?? post.date ?? new Date().toISOString()
  const isoDate = (() => { try { return new Date(rawDate).toISOString() } catch { return new Date().toISOString() } })()
  const wordCount = post.body.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length

  // Schema reads the same fields the <head> metadata uses, so they never disagree.
  const seo = { description: post.meta_desc || post.excerpt, keywords: post.tags }

  const faqs = faqsFrom(post.body)

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": ["Article", "BlogPosting"],
    "@id": pageUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: post.title.slice(0, 110),
    description: seo.description,
    author: { "@type": "Organization", name: "CollegeDelhi Editorial", url: `${BASE_URL}/about` },
    publisher: {
      "@type": "Organization", name: "CollegeDelhi", url: BASE_URL,
      logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png`, width: 242, height: 60 },
    },
    datePublished: isoDate, dateModified: post.updated_at ? new Date(post.updated_at).toISOString() : isoDate, url: pageUrl,
    image: { "@type": "ImageObject", url: post.image_url || `${BASE_URL}/og-image.png`, width: 1200, height: 630 },
    keywords: seo.keywords.join(", "),
    articleSection: post.category, inLanguage: "en-IN", wordCount,
  }

  return (
    <div className="blog-page-root bg-[#F5F6FA] min-h-screen max-lg:overflow-x-hidden">
      {/* Plain <script> tags so the schema is in the server HTML */}
      {[breadcrumbSchema, blogPostingSchema, ...(faqs.length ? [generateFAQSchema(faqs)] : [])].map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      ))}

      {/* ── Inline critical CSS for blog content — guarantees formatting regardless of build cache ── */}
      <style dangerouslySetInnerHTML={{ __html: `
        /* Mobile (< 640px) */
        @media (max-width: 640px) {
          .blog-content h2 { font-size: 1.05rem !important; margin-top: 1.25rem !important; padding-bottom: 0.35rem !important; }
          .blog-content h3 { font-size: 0.95rem !important; }
          .blog-content h4 { font-size: 0.9rem !important; }
          .blog-content p, .blog-content li { font-size: 14px !important; line-height: 1.65 !important; }
          .blog-content ul, .blog-content ol { margin-left: 1rem !important; }
          .blog-content .table-wrap { margin: 1rem 0 !important; border-radius: 8px !important; }
          .blog-content table { font-size: 12px !important; min-width: 480px; }
          .blog-content thead th { padding: 8px 10px !important; font-size: 11px !important; white-space: nowrap !important; }
          .blog-content tbody td { padding: 7px 10px !important; font-size: 12px !important; }
          .blog-content blockquote { padding: 0.7rem 0.9rem !important; margin: 0.9rem 0 !important; font-size: 13px !important; }
          .blog-content pre { font-size: 12px !important; padding: 10px !important; }
          .blog-content img { border-radius: 0.5rem !important; margin: 0.75rem 0 !important; }
        }
        /* Tablet (641-1023px) */
        @media (min-width: 641px) and (max-width: 1023px) {
          .blog-content h2 { font-size: 1.25rem !important; }
          .blog-content h3 { font-size: 1.05rem !important; }
          .blog-content thead th { font-size: 0.78rem !important; padding: 0.6rem 0.75rem !important; }
          .blog-content tbody td { padding: 0.55rem 0.75rem !important; }
        }
        /* Base */
        .blog-content { color: #374151; font-size: 15px; line-height: 1.75; word-wrap: break-word; overflow-wrap: anywhere; }
        .blog-content > * { max-width: 100%; }
        .blog-content pre { overflow-x: auto; background: #0A1628; color: #fff; padding: 14px; border-radius: 10px; font-size: 13px; line-height: 1.55; }
        .blog-content h2 { font-size: 1.375rem; font-weight: 800; color: #0A1628; margin-top: 2.25rem; margin-bottom: 0.875rem; padding-bottom: 0.5rem; border-bottom: 2px solid #fed7aa; line-height: 1.3; }
        .blog-content h3 { font-size: 1.125rem; font-weight: 700; color: #1f2937; margin-top: 1.5rem; margin-bottom: 0.5rem; line-height: 1.4; }
        .blog-content h4 { font-size: 1rem; font-weight: 700; color: #374151; margin-top: 1rem; margin-bottom: 0.375rem; }
        .blog-content p { margin: 0 0 1rem 0; color: #4b5563; line-height: 1.75; }
        .blog-content ul { list-style-type: disc !important; list-style-position: outside; margin: 0.75rem 0 1.25rem 1.5rem; padding-left: 0.5rem; }
        .blog-content ol { list-style-type: decimal !important; list-style-position: outside; margin: 0.75rem 0 1.25rem 1.5rem; padding-left: 0.5rem; }
        .blog-content ul ul { list-style-type: circle !important; margin: 0.375rem 0 0.5rem 1.25rem; }
        .blog-content li { margin-bottom: 0.5rem; color: #4b5563; padding-left: 0.375rem; display: list-item !important; }
        .blog-content li::marker { color: #f97316; font-weight: 700; }
        .blog-content li strong { color: #0A1628; font-weight: 700; }
        .blog-content strong, .blog-content b { font-weight: 700; color: #0A1628; }
        .blog-content a { color: #ea580c; text-decoration: underline; text-decoration-color: #fdba74; text-underline-offset: 2px; }
        .blog-content a:hover { text-decoration-color: #ea580c; }
        .blog-content .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 1.5rem 0; border-radius: 0.875rem; border: 1px solid #e5e7eb; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,0.04); }
        .blog-content table { width: 100%; min-width: 480px; border-collapse: collapse; border-spacing: 0; font-size: 0.875rem; margin: 0; }
        .blog-content thead, .blog-content thead tr { background: #0A1628 !important; color: #ffffff; }
        .blog-content thead th { padding: 0.75rem 1rem; text-align: left; font-weight: 700; color: #ffffff !important; white-space: nowrap; font-size: 0.8125rem; border: none; background: #0A1628 !important; }
        .blog-content tbody tr { border-bottom: 1px solid #f3f4f6; }
        .blog-content tbody tr:last-child { border-bottom: none; }
        .blog-content tbody tr:nth-child(even) { background: #fafafa; }
        .blog-content tbody tr:hover { background: #fff7ed; }
        .blog-content tbody td { padding: 0.7rem 1rem; color: #374151; vertical-align: top; border: none; }
        .blog-content tbody td:first-child { font-weight: 600; color: #1f2937; }
        .blog-content blockquote { border-left: 4px solid #f97316; background: #fff7ed; padding: 0.875rem 1.25rem; margin: 1.25rem 0; border-radius: 0 0.5rem 0.5rem 0; font-style: italic; color: #9a3412; }
        .blog-content img { max-width: 100%; height: auto; border-radius: 0.75rem; margin: 1.25rem 0; display: block; }
        .blog-content code { background: #f3f4f6; padding: 0.125rem 0.375rem; border-radius: 0.25rem; font-size: 0.85em; color: #be185d; }
        /* Bulletproof mobile overflow guard — no wide element can push the page past the viewport */
        @media (max-width: 1023px) {
          .blog-page-root { overflow-x: hidden !important; }
          .blog-content { overflow-x: hidden; }
          .blog-content table { min-width: 0 !important; }
        }
      ` }} />

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-sm text-gray-500 flex-wrap">
            <Link href="/" className="hover:text-orange-600 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            <Link href="/blog" className="hover:text-orange-600 transition-colors">Blog</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            <Link href={`/blog?cat=${post.category.toLowerCase()}`} className="hover:text-orange-600 transition-colors">{cfg.badgeText}</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            <span className="text-gray-700 font-medium truncate max-w-[140px] sm:max-w-xs">
              {post.title.slice(0, 55)}{post.title.length > 55 ? "…" : ""}
            </span>
          </nav>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 lg:items-start">

          {/* ════════════ LEFT: Main Article ════════════ */}
          <main className="w-full min-w-0 lg:flex-1 lg:w-auto">
            <article className="bg-white rounded-xl sm:rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {/* ── Article Header (white bg) ── */}
              <div className="px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-4 sm:pb-5">
                {/* Meta row */}
                <div className="flex items-center gap-3 flex-wrap mb-4">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${cfg.badge}`}>
                    {cfg.emoji} {cfg.badgeText}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-gray-400" /> {readTime}
                  </span>
                  {dateStr && (
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" /> {dateStr}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-4 sm:mb-5 break-words">
                  {post.title}
                </h1>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-extrabold text-base shrink-0">
                    {(post.author ?? "C")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{post.author ?? "CollegeDelhi"}</p>
                    <p className="text-xs text-gray-400">CollegeDelhi Editorial</p>
                  </div>
                </div>
              </div>

              {/* ── Excerpt highlight box ── */}
              {post.excerpt && (
                <div className="px-4 sm:px-6 lg:px-8 pb-5">
                  <div className="flex items-start gap-3 bg-orange-50 border border-orange-100 rounded-xl px-4 py-3.5">
                    <Lightbulb className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-orange-800 font-medium leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
              )}

              {/* ── Cover Image (responsive — scales to width, no crop) ── */}
              {post.image_url && (
                <div className="px-4 sm:px-6 lg:px-8 pb-6">
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden bg-gray-100">
                    <Image unoptimized src={post.image_url} alt={post.title} width={1200} height={630} sizes="(max-width: 1024px) 100vw, 768px"
                      className="block w-full h-auto max-h-[420px] object-contain" />
                  </div>
                </div>
              )}

              {/* ── Article Body ── */}
              <div className="px-4 sm:px-6 lg:px-8 pb-4">
                <div className="blog-content">
                  {isHTML ? (
                    <div dangerouslySetInnerHTML={{ __html: styleBlogHTML(post.body) }} />
                  ) : (
                    <p style={{ whiteSpace: "pre-line", color: "#4b5563", lineHeight: 1.75 }}>{post.body}</p>
                  )}
                </div>
              </div>

              {/* ── Share + Tags ── */}
              <div className="px-4 sm:px-6 lg:px-8 py-5 border-t border-gray-100 bg-gray-50/50">
                <div className="mb-4">
                  <ShareButtons title={post.title} url={pageUrl} />
                </div>
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" /> Tags
                    </span>
                    {post.tags.map((tag) => (
                      <Link key={tag} href={`/colleges?search=${encodeURIComponent(tag)}`}
                        className="text-xs bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 text-gray-600 px-3 py-1 rounded-full transition-colors font-medium">
                        {tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Author Bio ── */}
              <div className="px-4 sm:px-6 lg:px-8 py-6 border-t border-gray-100">
                <div className="flex items-start gap-3 sm:gap-4 bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-orange-500 rounded-full flex items-center justify-center text-white font-extrabold text-lg sm:text-xl shrink-0">
                    {(post.author ?? "C")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-base">{post.author ?? "CollegeDelhi Editorial"}</p>
                    <p className="text-xs text-orange-600 font-semibold mb-2">CollegeDelhi Editorial Team</p>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Guidance on Delhi NCR college admissions, entrance exams and higher education, helping students make informed decisions.
                    </p>
                  </div>
                </div>
                <ContentTrust author={post.author} updated={post.updated_at ?? post.published_at} className="mt-4" />
              </div>
            </article>

            {/* ── Lead capture (kept from the previous Delhi blog page) ── */}
            <div className="mt-6 bg-orange-50 border border-orange-100 rounded-2xl p-5 sm:p-6">
              <LeadCapture
                source="blog_page"
                buttonText="Get Free Counselling"
                title="Found this helpful?"
                subtitle="Get personalised college guidance from our experts. Free."
                minimal
              />
            </div>

            {/* ── Mobile-only CTA strip (hidden on lg+) ── */}
            <div className="mt-4 lg:hidden">
              <div className="bg-[#0A1628] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-white font-extrabold text-sm">Find Your College</p>
                  <p className="text-blue-200/70 text-xs">Get free counselling today</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href="/counselling"
                    className="text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-xl border border-white/10 transition-colors">
                    Enquiry
                  </Link>
                  <Link href="/colleges"
                    className="text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-xl transition-colors">
                    Apply →
                  </Link>
                </div>
              </div>
            </div>

            {/* ── Related Articles ── */}
            {related.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    📖 Related Articles
                  </h2>
                  <Link href="/blog" className="text-sm font-semibold text-orange-600 flex items-center gap-1 hover:underline">
                    All Articles <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                  {related.map((r) => {
                    const rc = CATEGORY_CONFIG[r.category] ?? { emoji: "📌", bg: "from-gray-400 to-gray-600", badge: "bg-gray-100 text-gray-700", badgeText: r.category }
                    const rDate = r.published_at
                      ? new Date(r.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : (r.date ?? "")
                    return (
                      <Link key={r.id} href={`/blog/${r.slug}`} className="group block">
                        <div className="bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all overflow-hidden h-full flex flex-col">
                          {r.image_url ? (
                            <div className="relative h-36 overflow-hidden bg-gray-100 shrink-0">
                              <Image unoptimized src={r.image_url} alt={r.title} fill sizes="(max-width: 640px) 100vw, 33vw"
                                className="object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute top-2 left-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rc.badge}`}>
                                  {rc.emoji} {rc.badgeText}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className={`bg-gradient-to-br ${rc.bg} px-4 py-4 flex items-center gap-2 shrink-0`}>
                              <span className="text-2xl">{rc.emoji}</span>
                              <span className="text-white/90 text-xs font-bold">{rc.badgeText}</span>
                            </div>
                          )}
                          <div className="p-4 flex-1 flex flex-col">
                            <h3 className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-2 flex-1 mb-2">
                              {r.title}
                            </h3>
                            <div className="flex items-center justify-between">
                              {rDate && <p className="text-[11px] text-gray-400">{rDate}</p>}
                              <ArrowRight className="w-3.5 h-3.5 text-orange-400 group-hover:translate-x-0.5 transition-transform ml-auto" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Explore Colleges in Delhi ── */}
            <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
              <h2 className="text-base font-extrabold text-gray-900 uppercase tracking-wide mb-3 sm:mb-4">
                Explore Colleges in Delhi
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {EXPLORE_LINKS.map((link) => (
                  <Link key={link.href} href={link.href}
                    className="flex items-center gap-1.5 text-xs sm:text-sm text-orange-600 font-semibold hover:underline group">
                    <span className="text-sm sm:text-base shrink-0">{link.icon}</span>
                    <span className="group-hover:text-orange-700 transition-colors leading-tight">{link.label} →</span>
                  </Link>
                ))}
              </div>
            </div>
          </main>

          {/* ════════════ RIGHT: Sidebar (desktop only) ════════════ */}
          <StickyAside className="hidden lg:block lg:w-80 shrink-0 space-y-4">

            {/* ── Get Started card ── */}
            <div className="bg-[#0A1628] rounded-2xl overflow-hidden shadow-sm">
              <div className="p-5 text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <p className="text-white font-extrabold text-base mb-1">Get Started!</p>
                <p className="text-blue-200/70 text-xs mb-5">What are you waiting for? Discover Your Education Journey</p>
                <div className="space-y-2.5">
                  <Link href="/counselling"
                    className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors border border-white/10">
                    <Phone className="w-4 h-4" /> Enquiry Now
                  </Link>
                  <Link href="/colleges"
                    className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors">
                    Apply Now →
                  </Link>
                </div>
              </div>
            </div>

            {/* ── Top Colleges in Delhi ── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3.5 border-b border-gray-100 bg-[#0A1628]">
                <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
                <h3 className="text-sm font-extrabold text-white">Top Colleges in Delhi</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {topColleges.length > 0 ? topColleges.map((college, i) => (
                  <Link key={college.slug} href={collegeHref(college.slug)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50/50 transition-colors group">
                    <span className="text-xs font-extrabold text-gray-400 w-5 shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate">
                        {college.name}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {college.type ?? "College"}{college.naac_grade ? ` · NAAC ${college.naac_grade}` : ""}
                      </p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 shrink-0 transition-colors" />
                  </Link>
                )) : (
                  // Fallback static list if API returns nothing
                  [
                    { name: "IIT Delhi",  slug: "iit-delhi",  type: "Engineering" },
                    { name: "DTU Delhi",  slug: "dtu-delhi",  type: "Engineering" },
                    { name: "NSUT Delhi", slug: "nsut-delhi", type: "Engineering" },
                    { name: "FMS Delhi",  slug: "fms-delhi",  type: "MBA" },
                    { name: "AIIMS Delhi", slug: "aiims-delhi", type: "Medical" },
                    { name: "SRCC",       slug: "shri-ram-college-of-commerce", type: "Commerce" },
                  ].map((college, i) => (
                    <Link key={college.slug} href={collegeHref(college.slug)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50/50 transition-colors group">
                      <span className="text-xs font-extrabold text-gray-400 w-5 shrink-0">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{college.name}</p>
                        <p className="text-[11px] text-gray-400">{college.type}</p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 shrink-0 transition-colors" />
                    </Link>
                  ))
                )}
                <div className="px-4 py-3 bg-gray-50">
                  <Link href="/colleges" className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1">
                    View All Colleges →
                  </Link>
                </div>
              </div>
            </div>

            {/* ── Latest Articles (dynamic) ── */}
            {latestArticles.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
                  <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-orange-500" /> Latest Articles
                  </h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {latestArticles.map((a) => {
                    const d = a.published_at
                      ? new Date(a.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                      : ""
                    return (
                      <Link key={a.slug} href={`/blog/${a.slug}`}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-orange-50/30 transition-colors group">
                        {a.image_url ? (
                          <Image unoptimized src={a.image_url} alt={a.title} width={56} height={56}
                            className="w-14 h-14 rounded-lg object-cover shrink-0 bg-gray-100" />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-orange-600" /></div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-orange-600 transition-colors">
                            {a.title}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                            <span className="text-orange-500">●</span> {a.category}{d ? ` · ${d}` : ""}
                          </p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
                <div className="px-4 py-2.5 bg-gray-50">
                  <Link href="/blog" className="text-xs font-bold text-orange-600 hover:underline">
                    View All Articles →
                  </Link>
                </div>
              </div>
            )}


            {/* ── Share this article ── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Share this article</p>
              <ShareButtons title={post.title} url={pageUrl} />
            </div>
          </StickyAside>
        </div>
      </div>
    </div>
  )
}
