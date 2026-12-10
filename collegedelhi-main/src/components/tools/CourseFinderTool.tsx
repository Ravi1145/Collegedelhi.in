"use client"

import { useMemo, useState } from "react"
import { BookOpen, Sparkles } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { canonicalStream, matchesStream, matchesCourse } from "@/lib/collegeMatch"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship, ToolError, Required, errorRing } from "./toolFilters"


/**
 * Course Finder — search a course/programme to find colleges that offer it.
 * Uses the shared tool logic (recommended first in random order with orange
 * highlight + featured + fallback).
 */
export default function CourseFinderTool({ defaultStream = "All", embedded = false, accent = "orange" }: { defaultStream?: string; embedded?: boolean; accent?: string }) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()
  const [query, setQuery] = useState("")
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(2500000)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [runId, setRunId] = useState(0)
  // Course / Programme is mandatory — without it the tool used to return every college.
  const [error, setError] = useState("")

  const search = () => {
    if (!query.trim()) {
      setError("Please fill the Course / Programme field to find colleges.")
      setSubmitted(false)
      return
    }
    setError("")
    setSubmitted(true)
    setRunId(n => n + 1)
  }

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }
    // Programme names live in details.courses_fees — the flat `courses` column
    // is empty on nearly every record, which is why this always found nothing.
    const matches = all.filter(c => {
      if (!matchesStream(c, stream)) return false
      if (!passesLocation(c, location) || !passesBudget(c, budget) || !passesScholarship(c, scholarshipOnly)) return false
      return matchesCourse(c, query)
    })
    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, query, stream, location, budget, scholarshipOnly])

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <BookOpen className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">Course Finder</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Course / Programme <Required /></label>
            <input value={query} onChange={e => { setQuery(e.target.value); if (error) setError("") }} placeholder="e.g. Computer Science, MBA Finance, BDS" className={`w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400${errorRing(!!error)}`} />
          </div>
          <StreamField value={stream} onChange={setStream} />
          <LocationField value={location} onChange={setLocation} colleges={all} />
          <BudgetField value={budget} onChange={setBudget} />
          <ScholarshipField id="course-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>
        <button onClick={search} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading…" : "Find Colleges"}
        </button>
        <ToolError message={error} />
        {submitted && !error && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} colleges offering this course</p>
              {results.some(c => c.isRecommended) && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600"><Sparkles className="w-3 h-3" /> Recommended picks highlighted</span>}
            </div>
            {isFallback && <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">No exact match — here are top colleges to explore.</p>}
            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try a different course or stream.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{results.map(c => <ToolResultCard key={c.slug} college={c} />)}</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
