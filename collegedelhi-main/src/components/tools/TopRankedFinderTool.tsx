"use client"

import { useMemo, useState } from "react"
import { Award, Sparkles } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import { canonicalStream, matchesStream, collegeAvgPlacement, collegeNirf } from "@/lib/collegeMatch"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship } from "./toolFilters"

const SORTS = [
  { key: "nirf", label: "NIRF Rank" },
  { key: "rating", label: "Student Rating" },
  { key: "placement", label: "Placement" },
]

/**
 * Top Ranked Colleges — pick a stream and how you want to rank them (NIRF,
 * rating or placement) to see the best colleges. Uses the shared tool logic
 * (recommended first in random order with orange highlight + featured + fallback).
 */
export default function TopRankedFinderTool({ defaultStream = "All", embedded = false, accent = "orange" }: { defaultStream?: string; embedded?: boolean; accent?: string }) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [sortBy, setSortBy] = useState("nirf")
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(2500000)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [runId, setRunId] = useState(0)

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }
    let matches = all.filter(c => matchesStream(c, stream)
      && passesLocation(c, location) && passesBudget(c, budget) && passesScholarship(c, scholarshipOnly))
    if (sortBy === "nirf") {
      // Only 61 colleges carry an nirf_rank column; collegeNirf also reads the
      // NIRF row out of the college's own rankings table.
      matches = matches.filter(c => collegeNirf(c) != null)
        .sort((a, b) => (collegeNirf(a) ?? 9999) - (collegeNirf(b) ?? 9999))
    } else if (sortBy === "rating") {
      matches = [...matches].sort((a, b) => b.rating - a.rating)
    } else {
      matches = [...matches].sort((a, b) => collegeAvgPlacement(b) - collegeAvgPlacement(a))
    }
    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, stream, sortBy, location, budget, scholarshipOnly])

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <Award className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">Top Ranked Colleges</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StreamField value={stream} onChange={setStream} />
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Rank By</label>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white">
              {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <LocationField value={location} onChange={setLocation} colleges={all} />
          <BudgetField value={budget} onChange={setBudget} label="Max Annual Fees" />
          <ScholarshipField id="topranked-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>

        <button onClick={() => { setSubmitted(true); setRunId(n => n + 1) }} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading…" : "Show Top Colleges"}
        </button>

        {submitted && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} top colleges</p>
              {results.some(c => c.isRecommended) && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600"><Sparkles className="w-3 h-3" /> Recommended picks highlighted</span>}
            </div>
            {isFallback && <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">No exact match — here are top colleges to explore.</p>}
            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try a different stream or ranking.</p>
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
