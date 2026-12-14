"use client"

import { collegeHref } from "@/lib/collegeLink"
import Link from "next/link"
import { Star, MapPin, IndianRupee, TrendingUp, Sparkles, ArrowRight } from "lucide-react"
import type { College } from "@/types"
import { cn, formatFeesRange, formatCurrency, getNaacColor } from "@/lib/utils"

/**
 * Compact college card for tool results. Colleges recommended by CollegePune get
 * a light-orange shadow, an orange ring and a "Recommended by CollegePune" badge.
 */
export default function ToolResultCard({ college }: { college: College }) {
  const rec = !!college.isRecommended
  return (
    <Link href={collegeHref(college.slug)} className="block group">
      <article
        className={cn(
          "relative bg-white rounded-2xl border p-4 h-full flex flex-col transition-all duration-300",
          rec
            ? "border-orange-200 shadow-[0_6px_24px_rgba(244,85,30,0.28)] hover:shadow-[0_8px_30px_rgba(244,85,30,0.40)]"
            : "border-gray-100 hover:border-orange-200 hover:shadow-lg"
        )}
      >
        {rec && (
          <span className="absolute -top-2.5 left-4 z-10 inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-orange-500 text-white shadow">
            <Sparkles className="w-3 h-3" /> Recommended by CollegePune
          </span>
        )}

        <div className={cn("flex items-start gap-3", rec && "mt-2")}>
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] flex items-center justify-center overflow-hidden shrink-0">
            {college.logo_base64 || college.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={college.logo_base64 || college.image} alt={college.shortName} className="w-full h-full object-contain p-1 bg-white rounded-xl" />
            ) : (
              <span className="text-white font-extrabold text-[10px] text-center px-0.5">{college.shortName}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-orange-600 transition-colors">{college.name}</h3>
            <p className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
              <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate">{college.location}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold", getNaacColor(college.naac))}>NAAC {college.naac}</span>
          {college.nirfRank ? <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-orange-100 text-orange-700">NIRF #{college.nirfRank}</span> : null}
          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600">{college.stream}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="bg-orange-50 rounded-lg px-2.5 py-1.5">
            <p className="flex items-center gap-1 text-[9px] text-orange-500 font-semibold uppercase"><IndianRupee className="w-2.5 h-2.5" />Fees/yr</p>
            <p className="text-[11px] font-bold text-gray-900 leading-tight">{formatFeesRange(college.feesRange.min, college.feesRange.max)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg px-2.5 py-1.5">
            <p className="flex items-center gap-1 text-[9px] text-blue-500 font-semibold uppercase"><TrendingUp className="w-2.5 h-2.5" />Avg Pkg</p>
            <p className="text-[11px] font-bold text-gray-900 leading-tight">{college.avgPlacement > 0 ? formatCurrency(college.avgPlacement) : "—"}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
          <span className="flex items-center gap-1 text-xs">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-bold text-gray-800">{college.rating.toFixed(1)}</span>
          </span>
          <span className="text-[11px] font-semibold text-orange-600 flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
            View <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </article>
    </Link>
  )
}
