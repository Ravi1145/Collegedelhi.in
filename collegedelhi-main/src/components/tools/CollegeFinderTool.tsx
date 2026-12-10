"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Compass, GraduationCap, Percent, Sparkles, ArrowRight } from "lucide-react"
import type { College } from "@/types"
import { finalizeToolResults } from "@/lib/toolResults"
import { useAllColleges } from "@/lib/useAllColleges"
import { canonicalStream, matchesStream, matchesCourse, checkCutoff, examOptions } from "@/lib/collegeMatch"
import ToolResultCard from "./ToolResultCard"
import { TOOL_ACCENTS } from "./toolAccents"
import { LocationField, StreamField, BudgetField, ScholarshipField, passesLocation, passesBudget, passesScholarship, BUDGET_MAX, ToolError, Required, errorRing } from "./toolFilters"

const CATEGORIES = ["Open", "OBC", "EWS", "SC", "ST"] as const

/**
 * College Finder — takes course, exam, exam score/percentile, location,
 * scholarship preference and category, then matches colleges against their
 * real published cutoffs (not a guessed heuristic). Uses the shared tool
 * logic: matches lead the list and CollegeDelhi-recommended colleges are woven
 * in at random positions; empty results fall back to top colleges.
 *
 * Used both embedded on the college detail page and as a standalone tool.
 */
export default function CollegeFinderTool({
  defaultStream = "All",
  embedded = false,
  accent = "orange",
}: {
  defaultStream?: string
  embedded?: boolean
  accent?: string
}) {
  const a = TOOL_ACCENTS[accent] ?? TOOL_ACCENTS.orange
  const { colleges: all, loading } = useAllColleges()

  const [course, setCourse] = useState("")
  // The college page passes its own free-text stream ("Multi-Disciplinary (…)"),
  // which is not a dropdown value — map it onto one we actually offer.
  const [stream, setStream] = useState(() => canonicalStream(defaultStream))
  const [exam, setExam] = useState("Any")
  // Kept as text so an empty score can be told apart from a real 0 and blocked.
  const [score, setScore] = useState("")
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Open")
  const [location, setLocation] = useState("Any")
  const [budget, setBudget] = useState(BUDGET_MAX)
  const [scholarshipOnly, setScholarshipOnly] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  // Bumped on every search so recommended colleges re-shuffle.
  const [runId, setRunId] = useState(0)
  // "Please fill …" message for the mandatory fields (Course, and the score
  // once an exam is picked). Results stay hidden while this is set.
  const [error, setError] = useState("")

  const exams = useMemo(() => examOptions(all), [all])

  const { results, isFallback } = useMemo(() => {
    if (!submitted) return { results: [] as College[], isFallback: false }

    const scored = all
      .filter(c => matchesStream(c, stream))
      .filter(c => matchesCourse(c, course))
      .filter(c => passesLocation(c, location) && passesBudget(c, budget) && passesScholarship(c, scholarshipOnly))
      .map(c => ({ college: c, cutoff: exam === "Any" ? null : checkCutoff(c, exam, course, category, Number(score)) }))
      .filter(({ cutoff }) => exam === "Any" || (cutoff !== null && cutoff.hasData && cutoff.matched))

    // Safest matches (biggest cushion above the published cutoff) first
    scored.sort((x, y) => (y.cutoff?.margin ?? 0) - (x.cutoff?.margin ?? 0))
    const matches = scored.map(s => s.college)

    return finalizeToolResults(matches, all, { stream: stream === "All" ? undefined : stream, limit: 12 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, runId, all, course, stream, exam, score, category, location, budget, scholarshipOnly])

  const search = () => {
    if (!course.trim()) {
      setError("Please fill the Course field to find colleges.")
      setSubmitted(false)
      return
    }
    if (exam !== "Any" && !score.trim()) {
      setError(`Please fill your ${exam} score / percentile.`)
      setSubmitted(false)
      return
    }
    setError("")
    setSubmitted(true)
    setRunId(n => n + 1)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className={`flex items-center gap-2 px-6 py-4 border-b border-gray-50 bg-gradient-to-r ${a.header} to-white`}>
        <Compass className={`w-4 h-4 ${a.icon} shrink-0`} />
        <h2 className="font-bold text-gray-900 text-base">College Finder</h2>
        <span className={`ml-auto text-[10px] font-bold ${a.badge} px-2 py-0.5 rounded-full`}>TOOL</span>
      </div>

      <div className="p-6">
        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5" /> Course <Required />
            </label>
            <input
              value={course}
              onChange={e => { setCourse(e.target.value); if (error) setError("") }}
              placeholder="e.g. Computer Science, MBA, BDS"
              className={`w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400${errorRing(!!error && !course.trim())}`}
            />
          </div>
          <StreamField value={stream} onChange={setStream} />
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Entrance Exam</label>
            <select value={exam} onChange={e => setExam(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white">
              {exams.map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Category</label>
            <select value={category} onChange={e => setCategory(e.target.value as (typeof CATEGORIES)[number])} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white">
              {CATEGORIES.map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <LocationField value={location} onChange={setLocation} colleges={all} />
          {/* Exam score — typed input (marks or percentile) */}
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
              <Percent className="w-3.5 h-3.5" /> Your Exam Score / Percentile {exam !== "Any" && <>({exam}) <Required /></>}
            </label>
            <input
              type="number" min={0} max={1000} step={0.5} value={score}
              onChange={e => { setScore(e.target.value); if (error) setError("") }}
              disabled={exam === "Any"}
              placeholder="e.g. 98.5 or 650"
              className={`w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 disabled:opacity-40 disabled:bg-gray-50${errorRing(!!error && exam !== "Any" && !score.trim())}`}
            />
            {exam === "Any"
              ? <p className="text-[11px] text-gray-400 mt-1">Select an exam to match against real cutoffs.</p>
              : <p className="text-[11px] text-gray-400 mt-1">Enter your percentile or marks — matched against published cutoffs.</p>}
          </div>
          <BudgetField value={budget} onChange={setBudget} />
          <ScholarshipField id="finder-scholarship-only" checked={scholarshipOnly} onChange={setScholarshipOnly} />
        </div>

        <button onClick={search} disabled={loading} className={`mt-4 w-full sm:w-auto px-6 py-2.5 rounded-xl ${a.btn} text-white font-semibold text-sm shadow-lg transition-colors disabled:opacity-60`}>
          {loading ? "Loading colleges…" : "Find Colleges"}
        </button>

        <ToolError message={error} />

        {/* Results */}
        {submitted && !error && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold text-gray-800">{results.length} colleges for you</p>
              {results.some(c => c.isRecommended) && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600">
                  <Sparkles className="w-3 h-3" /> Recommended picks highlighted
                </span>
              )}
            </div>

            {isFallback && (
              <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">
                {exam === "Any"
                  ? "No exact match for your criteria — here are top colleges you can explore."
                  : "No college has a published cutoff you clear for this exam/category yet — here are top colleges you can explore instead."}
              </p>
            )}

            {results.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No colleges found. Try a different course, exam or location.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.map(c => <ToolResultCard key={c.slug} college={c} />)}
              </div>
            )}

            {!embedded && (
              <Link href="/colleges" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700">
                Browse all colleges <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
