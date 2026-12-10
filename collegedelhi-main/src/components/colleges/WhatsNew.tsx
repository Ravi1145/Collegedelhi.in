"use client"

import Link from "next/link"
import { Sparkles, Newspaper, BookOpen, ArrowRight, Clock } from "lucide-react"
import type { CollegeDetails } from "@/lib/db"

type NewsItem = NonNullable<CollegeDetails["news"]>[number]

/** A news item from the backend's Google News feed. */
export interface LiveNewsItem {
  title: string
  link: string
  source?: string
  publishedAt?: string | null
}

/** Total cards the grid always aims to show. */
const CARD_COUNT = 8

const formatDate = (value?: string | null) => {
  if (!value) return ""
  const d = new Date(value)
  return isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

/**
 * "What's New" section — a card grid combining real news about this college
 * with the site's latest blog posts.
 *
 * The grid always holds {@link CARD_COUNT} cards. News comes first (it is the
 * timely, college-specific content), and however many slots are left over are
 * filled with blog posts — so 5 news items means 3 blogs, 3 news means 5 blogs.
 * Colleges with no press coverage still get a full, useful section instead of
 * an empty box.
 */
export default function WhatsNew({
  news = [],
  liveNews = [],
  blogs = [],
  collegeName,
}: {
  /** Admin-entered news on the college record. Shown first when present. */
  news?: NewsItem[]
  /** Live news from the backend's cached Google News feed. */
  liveNews?: LiveNewsItem[]
  blogs?: any[]
  collegeName: string
}) {
  const adminCards = news.map((n) => ({
    kind: "News" as const,
    title: n.title,
    summary: n.summary || "",
    date: n.date || "",
    source: undefined as string | undefined,
    href: n.link || "",
    external: !!n.link,
  }))

  const liveCards = liveNews.map((n) => ({
    kind: "News" as const,
    title: n.title,
    summary: "",
    date: formatDate(n.publishedAt),
    source: n.source,
    href: n.link,
    external: true,
  }))

  // A card the reader cannot open is worse than no card. Admin news without a
  // link is the one source that can produce those, so drop them here.
  const newsCards = [...adminCards, ...liveCards]
    .filter((c) => !!c.href)
    .slice(0, CARD_COUNT)

  const blogCards = blogs.map((b) => ({
    kind: "Blog" as const,
    title: b.title,
    summary: b.excerpt || b.description || "",
    date: formatDate(b.publishedAt || b.createdAt),
    source: undefined as string | undefined,
    href: `/blog/${b.slug}`,
    external: false,
    readTime: b.read_time as string | undefined,
    category: b.category as string | undefined,
  }))

  // News first, then top up to CARD_COUNT with blogs.
  const cards = [
    ...newsCards,
    ...blogCards.slice(0, Math.max(0, CARD_COUNT - newsCards.length)),
  ]
  if (cards.length === 0) return null

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r from-orange-50 to-white">
        <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
        <h2 className="font-bold text-gray-900 text-base">What&apos;s New at {collegeName}</h2>
      </div>

      {/* Taller section with a grid of small cards */}
      <div className="p-5 min-h-[22rem]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c, i) => {
            const isBlog = c.kind === "Blog"
            const Icon = isBlog ? BookOpen : Newspaper
            const inner = (
              <div className="group h-full flex flex-col bg-gray-50/60 border border-gray-100 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isBlog ? "bg-blue-50 text-blue-700" : "bg-orange-100 text-orange-700"}`}>
                    <Icon className="w-3 h-3" /> {c.kind}
                  </span>
                  {"category" in c && c.category && (
                    <span className="text-[10px] text-gray-400">{c.category}</span>
                  )}
                  {/* Publisher name — the reader should know whose site the
                      card opens before they click away from us. */}
                  {c.source && (
                    <span className="text-[10px] text-gray-400 truncate">{c.source}</span>
                  )}
                </div>
                <p className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-orange-600 transition-colors">
                  {c.title}
                </p>
                {c.summary && (
                  <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2 mt-1.5 flex-1">
                    {c.summary}
                  </p>
                )}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                  <span className="text-[10px] text-gray-400 flex items-center gap-1">
                    {"readTime" in c && c.readTime ? (<><Clock className="w-3 h-3" />{c.readTime}</>) : c.date}
                  </span>
                  <span className="text-[10px] font-semibold text-orange-600 flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            )
            return c.external ? (
              <a key={i} href={c.href} target="_blank" rel="noopener noreferrer" className="block h-full">{inner}</a>
            ) : (
              <Link key={i} href={c.href} className="block h-full">{inner}</Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
