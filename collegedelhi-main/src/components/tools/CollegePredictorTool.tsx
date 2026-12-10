"use client"

import { useMemo, useState } from "react"
import { Target, Sparkles } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import { canonicalStream, matchesStream, matchesExam, checkCutoff, collegeNirf, examOptions } from "@/lib/collegeMatch"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship, ToolError, Required, errorRing } from "./toolFilters"

const CATEGORIES = ["Open", "OBC", "EWS", "SC", "ST"]

// Rough expected admission bar for a college (percentile) — higher for
// better-ranked / higher-rated colleges. Relaxed for reserved categories.
function expectedBar(c: College, category: string): number {
  let bar = 55 + (c.rating - 3) * 9
  const nirf = collegeNirf(c)
  if (nirf) bar += nirf <= 25 ? 20 : nirf <= 50 ? 15 : nirf <= 100 ? 9 : 4
  if (c.isFeatured) bar += 3
  const relax: Record<string, number> = { Open: 0, EWS: 3, OBC: 6, SC: 12, ST: 15 }
  bar -= relax[category] ?? 0
  return Math.max(40, Math.min(99, bar))
}

/**
 * College Predictor — enter your exam, percentile and category to see colleges
 * you can realistically target. Uses the shared tool logic: recommended colleges
 * first (random order, orange highlight) + a featured college + fallback.
 */
export default function CollegePredictorTool({ defaultStream = "All", embedded = false, accent = "orange" }: { defaultStream?: string; embedded?: boolean; accent?: string }) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()
  const [exam, setExam] = useState("Any")
  const [percentile, setPercentile] = useState(90)
  const [category, setCategory] = useState("Open")
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(2500000)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [runId, setRunId] = useState(0)
  // A prediction without an exam is meaningless — block it instead of listing everything.
  const [error, setError] = useState("")

  const predict = () => {
    if (!exam || exam === "Any") {
      setError("Please select your Entrance Exam to predict colleges.")
      setSubmitted(false)
      return
    }
    setError("")
    setSubmitted(true)
    setRunId(n => n + 1)
  }

  // Exam list built from what the colleges actually accept.
  const exams = useMemo(() => examOptions(all), [all])

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }
    const matches = all.filter(c => {
      if (!matchesStream(c, stream)) return false
      // "MHT-CET" vs the stored "MHT CET" used to fail a plain substring test.
      if (!matchesExam(c, exam)) return false
      if (!passesLocation(c, location) || !passesBudget(c, budget) || !passesScholarship(c, scholarshipOnly)) return false
      // Prefer the college's own published cutoffs; the rating/NIRF heuristic is
      // only used for colleges that haven't published one for this exam.
      const cutoff = checkCutoff(c, exam, "", category, percentile)
      if (cutoff.hasData) return cutoff.matched
      return percentile >= expectedBar(c, category) - 10 // within reach
    })
    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, exam, percentile, category, stream, location, budget, scholarshipOnly])

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <Target className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">College Predictor</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Entrance Exam <Required /></label>
            <select value={exam} onChange={e => { setExam(e.target.value); if (error) setError("") }} className={`w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white${errorRing(!!error)}`}>
              {exams.map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white">
              {CATEGORIES.map(x => <option key={x}>{x}</option>)}
            </select>
          </div>
          <StreamField value={stream} onChange={setStream} />
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center justify-between">
              <span>Your Percentile</span><span className="text-orange-600 font-bold">{percentile}</span>
            </label>
            <input type="range" min={40} max={100} step={0.5} value={percentile} onChange={e => setPercentile(Number(e.target.value))} className="w-full accent-orange-500" />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1"><span>40</span><span>100</span></div>
          </div>
          <LocationField value={location} onChange={setLocation} colleges={all} />
          <BudgetField value={budget} onChange={setBudget} label="Max Annual Fees" />
          <ScholarshipField id="predictor-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>

        <button onClick={predict} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading…" : "Predict My Colleges"}
        </button>

        <ToolError message={error} />

        {submitted && !error && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} colleges you can target</p>
              {results.some(c => c.isRecommended) && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600"><Sparkles className="w-3 h-3" /> Recommended picks highlighted</span>}
            </div>
            {isFallback && <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">No exact match for your score — here are top colleges to explore.</p>}
            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try a different exam or percentile.</p>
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
