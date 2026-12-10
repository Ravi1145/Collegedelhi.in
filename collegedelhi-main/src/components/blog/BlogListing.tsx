"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Clock, ArrowRight, Search, BookOpen, GraduationCap, FileText, Heart, DollarSign, BookMarked, Award, Cpu, Mail } from "lucide-react"

interface Post {
  id: number | string
  slug: string
  title: string
  excerpt: string
  author: string
  published_at?: string
  date?: string
  read_time?: string
  readTime?: string
  category: string
  tags: string[]
  image_url?: string
}

// ── Category config ───────────────────────────────────────────────────────────
type CategoryCfg = {
  label: string
  urlSlug: string
  // gradient for the colored top section of cards
  bg: string
  // background for badge pill on top of gradient
  badge: string
  // icon used in card corner
  Icon: React.ComponentType<{ className?: string }>
}

export const CATEGORY_CONFIG: Record<string, CategoryCfg> = {
  All:              { label: "All",            urlSlug: "all",            bg: "from-[#0A1628] to-[#1E3A5F]", badge: "bg-white/20 text-white", Icon: BookOpen },
  College:          { label: "College",        urlSlug: "college",        bg: "from-blue-500 to-blue-700",     badge: "bg-white/20 text-white", Icon: GraduationCap },
  Admission:        { label: "Admission",      urlSlug: "admission",      bg: "from-purple-500 to-purple-700", badge: "bg-white/20 text-white", Icon: BookMarked },
  Exam:             { label: "Exam",           urlSlug: "exam",           bg: "from-orange-500 to-orange-600", badge: "bg-white/20 text-white", Icon: FileText },
  Engineering:      { label: "Engineering",    urlSlug: "engineering",    bg: "from-blue-500 to-blue-700",   badge: "bg-white/20 text-white", Icon: Cpu },
  MBA:              { label: "MBA",            urlSlug: "mba",            bg: "from-purple-500 to-purple-700", badge: "bg-white/20 text-white", Icon: BookMarked },
  Medical:          { label: "Medical",        urlSlug: "medical",        bg: "from-red-500 to-red-700",     badge: "bg-white/20 text-white", Icon: Heart },
  Exams:            { label: "Exams",          urlSlug: "exams",          bg: "from-orange-500 to-orange-600", badge: "bg-white/20 text-white", Icon: FileText },
  "Student Life":   { label: "Student Life",   urlSlug: "student-life",   bg: "from-green-500 to-green-700", badge: "bg-white/20 text-white", Icon: GraduationCap },
  "Fees & Finance": { label: "Fees & Finance", urlSlug: "fees-finance",   bg: "from-amber-500 to-orange-600", badge: "bg-white/20 text-white", Icon: DollarSign },
  // Extra display-only categories (not in tabs, but cards can show them)
  Scholarships:     { label: "Scholarships",   urlSlug: "scholarships",   bg: "from-[#0A1628] to-[#1E3A5F]", badge: "bg-white/20 text-white", Icon: BookOpen },
  Placements:       { label: "Placements",     urlSlug: "placements",     bg: "from-slate-700 to-slate-900", badge: "bg-white/20 text-white", Icon: BookOpen },
  Careers:          { label: "Careers",        urlSlug: "careers",        bg: "from-slate-700 to-slate-900", badge: "bg-white/20 text-white", Icon: BookOpen },
}

// URL slug → category key
export const SLUG_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  Object.entries(CATEGORY_CONFIG).map(([cat, cfg]) => [cfg.urlSlug, cat])
)

// ── Per-category header content (changes when tab selected) ──────────────────
const CATEGORY_HEADERS: Record<string, { label: string; title: string; subtitle: string }> = {
  All: {
    label: "COLLEGE INSIGHTS",
    title: "Guides, Tips & Expert Advice",
    subtitle: "Everything you need for Delhi NCR college admissions: entrance exams, fees, placements, scholarships and more.",
  },
  College: {
    label: "COLLEGE GUIDES",
    title: "Delhi College Guides 2026",
    subtitle: "Comparisons, rankings, fees and placement guides for colleges across Delhi NCR.",
  },
  Admission: {
    label: "ADMISSION GUIDES",
    title: "Delhi Admission Guides 2026",
    subtitle: "Step-by-step admission guides for Delhi University, IP University, DTU, NSUT and other Delhi NCR colleges.",
  },
  Exam: {
    label: "EXAM PREPARATION",
    title: "Entrance Exam Guides 2026",
    subtitle: "Preparation strategies, dates and tips for JEE Main, CUET, CAT, NEET, CLAT and other entrance exams.",
  },
  Engineering: {
    label: "ENGINEERING GUIDES",
    title: "Top Engineering Colleges in Delhi 2026",
    subtitle: "Rankings, fees, placements, JEE Main cutoffs and reviews of the best B.Tech colleges in Delhi NCR.",
  },
  MBA: {
    label: "MBA GUIDES",
    title: "Best MBA Colleges in Delhi 2026",
    subtitle: "CAT cutoffs, fees, placements and reviews of top MBA and PGDM colleges in Delhi NCR.",
  },
  Medical: {
    label: "MEDICAL GUIDES",
    title: "Top Medical Colleges in Delhi 2026",
    subtitle: "NEET cutoffs, fees, MBBS seats and reviews of top medical colleges in Delhi.",
  },
  Exams: {
    label: "EXAM PREPARATION",
    title: "JEE Main, CUET & Entrance Exam Guides",
    subtitle: "Preparation strategies, cutoffs, syllabi and tips for the entrance exams used by Delhi colleges in 2026.",
  },
  "Student Life": {
    label: "STUDENT LIFE",
    title: "Campus Life, Hostels & Student Guides",
    subtitle: "Hostel facilities, campus life, clubs, sports and everything about student life in Delhi colleges.",
  },
  "Fees & Finance": {
    label: "FEES & FINANCE",
    title: "College Fees, Scholarships & Financial Aid",
    subtitle: "Scholarships, fee structures and financial planning for Delhi college students.",
  },
}

// Preferred tab order; categories not listed here still appear (after these) if posts use them.
const TAB_ORDER = ["College", "Admission", "Exam", "Engineering", "MBA", "Medical", "Exams", "Student Life", "Fees & Finance"]

/** "All" plus every category that has at least one post, so no tab is ever empty. */
function tabsFor(posts: { category: string }[]): string[] {
  const present = new Set(posts.map(p => p.category).filter(Boolean))
  const known = TAB_ORDER.filter(c => present.has(c))
  const extra = [...present].filter(c => !TAB_ORDER.includes(c)).sort()
  return ["All", ...known, ...extra]
}

function getCfg(category: string): CategoryCfg {
  return CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.All
}

function formatDate(pub?: string, date?: string) {
  const d = pub || date
  if (!d) return ""
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  } catch { return "" }
}

// ── Featured Card (big top card) ─────────────────────────────────────────────
function FeaturedCard({ post }: { post: Post }) {
  const cfg = getCfg(post.category)
  const Icon = cfg.Icon
  const readTime = post.read_time ?? post.readTime ?? "8 min"
  const dateStr = formatDate(post.published_at, post.date)

  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <article className={`relative rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-br ${cfg.bg} min-h-[220px] sm:min-h-[280px]`}>
        {/* Background image (when available) */}
        {post.image_url && (
          <>
            <Image
              src={post.image_url}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              priority
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {/* Strong dark overlay so white text stays readable */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30" />
          </>
        )}
        {/* Decorative icons (only when no image) */}
        {!post.image_url && (
          <>
            <div className="absolute right-4 top-2 opacity-15 pointer-events-none">
              <Icon className="w-32 h-32 text-white" />
            </div>
            <div className="absolute right-24 top-12 opacity-10 pointer-events-none">
              <Icon className="w-24 h-24 text-white" />
            </div>
          </>
        )}

        {/* Content */}
        <div className="relative p-5 sm:p-7 md:p-9 flex items-center justify-between gap-4 sm:gap-6">
          <div className="flex-1 min-w-0">
            {/* Badges row */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className={`inline-flex items-center text-[11px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full ${cfg.badge}`}>
                {cfg.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80">
                <span className="text-orange-300">↗</span> Featured
              </span>
            </div>

            {/* Title */}
            <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white leading-tight mb-3 max-w-2xl break-words">
              {post.title}
            </h2>

            {/* Excerpt */}
            <p className="text-white/70 text-sm leading-relaxed line-clamp-2 mb-5 max-w-2xl">
              {post.excerpt}
            </p>

            {/* Footer row */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {(post.author ?? "C")[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white leading-none">{post.author ?? "CollegeDelhi Editorial"}</p>
                  {dateStr && <p className="text-[11px] text-white/60 mt-0.5">{dateStr}</p>}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-sm px-4 py-2 rounded-full transition-colors group-hover:gap-2.5">
                Read Article <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Right side: read time */}
          <div className="hidden sm:flex flex-col items-center gap-2 shrink-0">
            <span className="flex items-center gap-1 text-white/80 text-xs">
              <Clock className="w-3 h-3" /> {readTime}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}

// ── Post Card (grid card) ─────────────────────────────────────────────────────
function PostCard({ post }: { post: Post }) {
  const cfg = getCfg(post.category)
  const Icon = cfg.Icon
  const dateStr = formatDate(post.published_at, post.date)
  const readTime = post.read_time ?? post.readTime ?? "5 min"

  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <article className="bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-lg transition-all overflow-hidden h-full flex flex-col">

        {/* Image header (or gradient fallback) */}
        <div className="relative h-44 shrink-0 overflow-hidden bg-gray-100">
          {post.image_url ? (
            <>
              <Image
                src={post.image_url}
                alt={post.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Subtle dark gradient at top so badge stays readable */}
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
            </>
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${cfg.bg} relative`}>
              <div className="absolute right-3 bottom-1">
                <Icon className="w-16 h-16 text-white/80" />
              </div>
            </div>
          )}
          {/* Category badge — overlay (works on both image and gradient) */}
          <div className="absolute top-3 left-3 z-10">
            <span className={`inline-flex items-center text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${post.image_url ? "bg-white/95 text-gray-900 shadow-sm" : cfg.badge}`}>
              {cfg.label}
            </span>
          </div>
        </div>

        {/* Card body */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Meta */}
          <div className="flex items-center gap-2 text-[11px] text-gray-400 mb-2">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {readTime}
            </span>
            {dateStr && (
              <>
                <span>·</span>
                <span>{dateStr}</span>
              </>
            )}
          </div>
          {/* Title */}
          <h3 className="text-sm font-bold text-gray-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors line-clamp-2">
            {post.title}
          </h3>
          {/* Excerpt */}
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4 flex-1">
            {post.excerpt}
          </p>
          {/* Footer */}
          <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
            <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-orange-700">{(post.author ?? "C")[0]}</span>
            </div>
            <p className="text-[11px] text-gray-500 truncate flex-1">{post.author ?? "CollegeDelhi"}</p>
            <ArrowRight className="w-3.5 h-3.5 text-orange-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </article>
    </Link>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function BlogListing({
  posts,
  totalCount: _totalCount,
  initialCategory = "All",
}: {
  posts: Post[]
  totalCount?: number
  initialCategory?: string
  topColleges?: unknown // kept for backward compat, unused on listing now
}) {
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState(initialCategory)
  const [search, setSearch] = useState("")
  const tabs = tabsFor(posts)

  const handleFilter = (cat: string) => {
    setActiveCategory(cat)
    setSearch("")
    const cfg = CATEGORY_CONFIG[cat]
    if (!cfg || cat === "All") {
      router.push("/blog", { scroll: false })
    } else {
      router.push(`/blog?cat=${cfg.urlSlug}`, { scroll: false })
    }
  }

  const filtered = posts.filter(p => {
    const catMatch = activeCategory === "All" || p.category === activeCategory
    const searchMatch = !search
      || p.title.toLowerCase().includes(search.toLowerCase())
      || (p.excerpt ?? "").toLowerCase().includes(search.toLowerCase())
    return catMatch && searchMatch
  })

  const featured = filtered[0] ?? null
  const rest = filtered.slice(1)
  const header = CATEGORY_HEADERS[activeCategory] ?? CATEGORY_HEADERS.All
  const activeCfg = CATEGORY_CONFIG[activeCategory]

  return (
    <>
      {/* ════════════ Header (clean white) ════════════ */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
            <div className="flex-1">
              {/* Label */}
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-orange-500" />
                <span className="text-orange-500 text-xs font-extrabold tracking-widest uppercase">
                  {header.label}
                </span>
              </div>
              {/* Title (changes per category) */}
              <h1 key={activeCategory + "-title"} className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-3">
                {header.title}
              </h1>
              <p key={activeCategory + "-sub"} className="text-gray-500 text-sm sm:text-base max-w-2xl leading-relaxed">
                {header.subtitle}
              </p>
            </div>

            {/* Search */}
            <div className="w-full sm:w-72 shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-orange-300 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Filter tabs row */}
          <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {tabs.map(cat => {
              const cfg = CATEGORY_CONFIG[cat]
              const isActive = activeCategory === cat
              return (
                <button key={cat} onClick={() => handleFilter(cat)}
                  className={`text-sm font-semibold whitespace-nowrap px-5 py-2 rounded-full transition-all shrink-0 border ${
                    isActive
                      ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                  }`}>
                  {cfg?.label ?? cat}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ════════════ Articles section ════════════ */}
      <div className="bg-[#F5F6FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {filtered.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-500 font-semibold mb-1">
                {search ? `No results for "${search}"` : `No articles in ${activeCfg?.label ?? "this category"} yet`}
              </p>
              <p className="text-gray-400 text-sm mb-4">Check back soon — new articles added regularly.</p>
              <button onClick={() => handleFilter("All")} className="text-sm font-semibold text-orange-600 hover:underline">
                ← View all articles
              </button>
            </div>
          )}

          {/* Featured */}
          {featured && (
            <div className="mb-8">
              <FeaturedCard post={featured} />
            </div>
          )}

          {/* Section heading + grid */}
          {rest.length > 0 && (
            <>
              <div className="flex items-center gap-3 mb-5">
                <h2 className="text-xl font-extrabold text-gray-900">All Articles</h2>
                <span className="text-xs text-gray-400 font-medium">({rest.length} articles)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr">
                {rest.map(post => (
                  <PostCard key={post.id ?? post.slug} post={post} />
                ))}
              </div>
            </>
          )}

          {/* ────────── Bottom CTA banner ────────── */}
          <div className="mt-10 bg-[#0A1628] rounded-2xl overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-extrabold text-base sm:text-lg">Get Admission Alerts in Your Inbox</p>
                  <p className="text-blue-200/70 text-xs sm:text-sm mt-0.5">Cutoff updates, scholarship deadlines, and expert guides delivered free.</p>
                </div>
              </div>
              <Link href="/counselling"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0">
                Free Counselling <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* ────────── Quick category chips ────────── */}
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { label: "Best Engineering Colleges", href: "/blog?cat=engineering", Icon: Cpu },
              { label: "Top MBA Colleges",          href: "/blog?cat=mba",         Icon: BookMarked },
              { label: "Medical Colleges",          href: "/blog?cat=medical",     Icon: Heart },
              { label: "Free Counselling",          href: "/counselling",          Icon: Award },
            ].map(({ label, href, Icon }) => (
              <Link key={label} href={href}
                className="inline-flex items-center gap-2 bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50/30 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all">
                <Icon className="w-4 h-4 text-gray-500" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
