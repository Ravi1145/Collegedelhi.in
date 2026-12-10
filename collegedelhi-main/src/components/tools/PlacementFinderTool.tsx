"use client"

import { useMemo, useState } from "react"
import { TrendingUp, Sparkles } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import { canonicalStream, matchesStream, collegeAvgPlacement } from "@/lib/collegeMatch"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship } from "./toolFilters"


/**
 * Best Placement Colleges — pick a stream and a minimum expected package to see
 * the top colleges by average placement. Uses the shared tool logic (recommended
 * colleges first in random order with orange highlight + featured + fallback).
 */
export default function PlacementFinderTool({ defaultStream = "All", embedded = false, accent = "orange" }: { defaultStream?: string; embedded?: boolean; accent?: string }) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [minPkg, setMinPkg] = useState(500000)
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(2500000)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [runId, setRunId] = useState(0)

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }
    const matches = all
      // avg_placement is blank on ~30 colleges; collegeAvgPlacement falls back to
      // the per-programme placement_stats rather than reading them as zero.
      .filter(c => matchesStream(c, stream) && collegeAvgPlacement(c) >= minPkg
        && passesLocation(c, location) && passesBudget(c, budget) && passesScholarship(c, scholarshipOnly))
      .sort((a, b) => collegeAvgPlacement(b) - collegeAvgPlacement(a))
    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, stream, minPkg, location, budget, scholarshipOnly])

  const pkgLabel = `₹${(minPkg / 100000).toFixed(1)} LPA`

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <TrendingUp className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">Best Placement Colleges</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StreamField value={stream} onChange={setStream} />
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center justify-between">
              <span>Minimum Average Package</span><span className="text-orange-600 font-bold">{pkgLabel}</span>
            </label>
            <input type="range" min={200000} max={3000000} step={50000} value={minPkg} onChange={e => setMinPkg(Number(e.target.value))} className="w-full accent-orange-500" />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1"><span>₹2L</span><span>₹30L</span></div>
          </div>
          <LocationField value={location} onChange={setLocation} colleges={all} />
          <BudgetField value={budget} onChange={setBudget} label="Max Annual Fees" />
          <ScholarshipField id="placement-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>

        <button onClick={() => { setSubmitted(true); setRunId(n => n + 1) }} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading…" : "Show Top Colleges"}
        </button>

        {submitted && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} colleges by placement</p>
              {results.some(c => c.isRecommended) && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600"><Sparkles className="w-3 h-3" /> Recommended picks highlighted</span>}
            </div>
            {isFallback && <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">No exact match — here are top colleges to explore.</p>}
            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try lowering the package or changing the stream.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.map(c => <ToolResultCard key={c.slug} college={c} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
