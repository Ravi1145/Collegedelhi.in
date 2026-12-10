"use client"

import { Newspaper, ArrowUpRight, Calendar } from "lucide-react"
import type { CollegeDetails } from "@/lib/db"

type NewsItem = NonNullable<CollegeDetails["news"]>[number]

/**
 * College-specific news / announcements feed. Data is entered via the
 * admin/agent panel into `details.news[]`. Renders nothing until items exist.
 */
export default function NewsFeed({ news }: { news?: NewsItem[] }) {
  if (!news?.length) return null

  return (
    <div className="divide-y divide-gray-100">
      {news.map((n, i) => {
        const Wrapper: React.ElementType = n.link ? "a" : "div"
        const linkProps = n.link ? { href: n.link, target: "_blank", rel: "noopener noreferrer" } : {}
        return (
          <Wrapper
            key={i}
            {...linkProps}
            className={`group flex items-start gap-3 py-3.5 ${n.link ? "hover:bg-orange-50/40 -mx-2 px-2 rounded-xl transition-colors" : ""}`}
          >
            <span className="shrink-0 w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center mt-0.5">
              <Newspaper className="w-4 h-4 text-orange-600" />
            </span>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold text-gray-900 leading-snug ${n.link ? "group-hover:text-orange-600 transition-colors" : ""}`}>
                {n.title}
                {n.link && <ArrowUpRight className="inline w-3.5 h-3.5 ml-1 text-gray-400 group-hover:text-orange-500" />}
              </p>
              {n.summary && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{n.summary}</p>}
              {n.date && (
                <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {n.date}
                </p>
              )}
            </div>
          </Wrapper>
        )
      })}
    </div>
  )
}
