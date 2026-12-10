"use client"

import { useMemo, useState } from "react"
import { Landmark, Sparkles } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { canonicalStream, matchesStream, matchesType, TYPE_OPTIONS } from "@/lib/collegeMatch"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship } from "./toolFilters"

const TYPES = TYPE_OPTIONS

/**
 * Government vs Private College Finder — pick an ownership type and stream to see
 * matching colleges. Uses the shared tool logic (recommended first, random order,
 * orange highlight + featured + fallback).
 */
export default function CollegeTypeFinderTool({ defaultStream = "All", embedded = false, accent = "orange" }: { defaultStream?: string; embedded?: boolean; accent?: string }) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()
  const [type, setType] = useState("Government")
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(2500000)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [runId, setRunId] = useState(0)

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }
    const matches = all
      // `type` is free text ("Government (Autonomous)", "Private / Deemed"), so a
      // college can legitimately belong to more than one bucket.
      .filter(c => matchesType(c, type) && matchesStream(c, stream)
        && passesLocation(c, location) && passesBudget(c, budget) && passesScholarship(c, scholarshipOnly))
      .sort((a, b) => b.rating - a.rating)
    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, type, stream, location, budget, scholarshipOnly])

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <Landmark className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">Government / Private College Finder</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">College Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white">
              {TYPES.map(x => <option key={x}>{x}</option>)}
            </select>
          </div>
          <StreamField value={stream} onChange={setStream} />
          <LocationField value={location} onChange={setLocation} colleges={all} />
          <BudgetField value={budget} onChange={setBudget} />
          <ScholarshipField id="type-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>
        <button onClick={() => { setSubmitted(true); setRunId(n => n + 1) }} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading…" : `Show ${type} Colleges`}
        </button>
        {submitted && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} {type.toLowerCase()} colleges</p>
              {results.some(c => c.isRecommended) && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600"><Sparkles className="w-3 h-3" /> Recommended picks highlighted</span>}
            </div>
            {isFallback && <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">No exact match — here are top colleges to explore.</p>}
            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try a different type or stream.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{results.map(c => <ToolResultCard key={c.slug} college={c} />)}</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
