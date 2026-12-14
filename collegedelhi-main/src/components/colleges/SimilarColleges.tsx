"use client"

import { collegeHref } from "@/lib/collegeLink"
import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, MapPin, Star, IndianRupee } from "lucide-react"
import type { College } from "@/types"
import { CardSkeleton } from "@/components/ui/Skeletons"

/**
 * Similar / alternate colleges (by stream) OR top colleges by location (by city).
 * Fetches from /api/colleges with the relevant filter, excludes the current
 * college, and shows compact cards.
 */
export default function SimilarColleges({
  mode, value, currentSlug, title,
}: {
  mode: "stream" | "city"
  value: string
  currentSlug: string
  title: string
}) {
  const [colleges, setColleges] = useState<College[] | null>(null)

  useEffect(() => {
    if (!value) { setColleges([]); return }
    fetch(`/api/colleges?${mode}=${encodeURIComponent(value)}&limit=12`)
      .then(r => r.ok ? r.json() : { colleges: [] })
      .then(d => {
        const list: College[] = (d.colleges ?? []).filter((c: College) => c.slug !== currentSlug)
        list.sort((a, b) => {
          if (a.isFeatured && !b.isFeatured) return -1
          if (!a.isFeatured && b.isFeatured) return 1
          return b.rating - a.rating
        })
        setColleges(list.slice(0, 6))
      })
      .catch(() => setColleges([]))
  }, [mode, value, currentSlug])

  if (colleges === null) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{[1, 2, 3, 4].map(i => <CardSkeleton key={i} />)}</div>
  }
  if (colleges.length === 0) return null

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {colleges.map(c => (
          <Link key={c.slug} href={collegeHref(c.slug)}
            className="group flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3 hover:border-orange-300 hover:shadow-md transition-all">
            <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 text-xs font-bold text-blue-700 overflow-hidden">
              {c.logo_base64 || c.image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={c.logo_base64 || c.image} alt={c.name} className="w-full h-full object-contain p-0.5" />
                : c.shortName.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-gray-900 truncate group-hover:text-orange-600 transition-colors">{c.name}</p>
                {c.isFeatured && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-orange-500 text-white shrink-0">★</span>}
              </div>
              <p className="text-[11px] text-gray-400 flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{c.location}</span>
                <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400 fill-amber-400" />{c.rating.toFixed(1)}</span>
                {c.feesRange.min > 0 && <span className="flex items-center gap-0.5"><IndianRupee className="w-3 h-3" />{(c.feesRange.min / 100000).toFixed(1)}L+</span>}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-orange-500 shrink-0" />
          </Link>
        ))}
      </div>
      <Link
        href={mode === "stream" ? `/colleges?stream=${encodeURIComponent(value)}` : `/colleges?search=${encodeURIComponent(value)}`}
        className="inline-flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 font-semibold mt-4"
      >
        {title} <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )
}
