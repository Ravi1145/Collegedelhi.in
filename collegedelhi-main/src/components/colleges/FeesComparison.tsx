"use client"

import { collegeHref } from "@/lib/collegeLink"
import { useEffect, useState } from "react"
import Link from "next/link"
import type { College } from "@/types"

const fmt = (min: number, max: number) => {
  if (!min && !max) return "—"
  const a = (min / 100000).toFixed(1), b = (max / 100000).toFixed(1)
  return min === max || !max ? `₹${a}L` : `₹${a}L – ₹${b}L`
}

/**
 * Fees comparison table — this college vs similar (same-stream) colleges.
 * Current college is highlighted; rows sorted by min fees (cheapest first).
 */
export default function FeesComparison({ current }: { current: College }) {
  const [rows, setRows] = useState<College[] | null>(null)

  useEffect(() => {
    if (!current.stream) { setRows([current]); return }
    fetch(`/api/colleges?stream=${encodeURIComponent(current.stream)}&limit=12`)
      .then(r => r.ok ? r.json() : { colleges: [] })
      .then(d => {
        const others: College[] = (d.colleges ?? []).filter((c: College) => c.slug !== current.slug && c.feesRange.min > 0)
        others.sort((a, b) => a.feesRange.min - b.feesRange.min)
        setRows([current, ...others.slice(0, 5)].sort((a, b) => a.feesRange.min - b.feesRange.min))
      })
      .catch(() => setRows([current]))
  }, [current])

  if (rows === null) return <div className="h-40 bg-gray-50 rounded-xl animate-pulse" />
  if (rows.length <= 1) return null

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">College</th>
            <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">Annual Fees</th>
            <th className="text-right py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">Avg Package</th>
            <th className="text-right py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">Rating</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(c => {
            const isCurrent = c.slug === current.slug
            return (
              <tr key={c.slug} className={`border-t border-gray-100 ${isCurrent ? "bg-orange-50/60" : ""}`}>
                <td className="py-2.5 px-3 font-semibold text-gray-900">
                  {isCurrent ? (
                    <span className="flex items-center gap-1.5">{c.shortName} <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-orange-500 text-white">THIS</span></span>
                  ) : (
                    <Link href={collegeHref(c.slug)} className="hover:text-orange-600 transition-colors">{c.shortName}</Link>
                  )}
                </td>
                <td className="py-2.5 px-3 text-gray-700">{fmt(c.feesRange.min, c.feesRange.max)}</td>
                <td className="py-2.5 px-3 text-right font-bold text-green-700">{c.avgPlacement > 0 ? `₹${(c.avgPlacement / 100000).toFixed(1)}L` : "—"}</td>
                <td className="py-2.5 px-3 text-right text-gray-700">{c.rating.toFixed(1)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
