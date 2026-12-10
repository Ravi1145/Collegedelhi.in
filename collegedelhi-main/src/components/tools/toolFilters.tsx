"use client"

/**
 * Shared "common filters" used across every finder tool — the same inputs the
 * College Finder exposes (Stream, Location, Max Annual Budget, Scholarship-only),
 * so any tool can offer them consistently. Each helper is additive: it never
 * narrows results unless the user actually sets the filter.
 *
 * The matching itself lives in lib/collegeMatch.ts, which reads the college's
 * real data (courses_fees, hostel_info, placement_stats…) instead of the flat
 * columns that are blank on most records.
 */
import { MapPin, Award } from "lucide-react"
import type { College } from "@/types"
import {
  STREAM_OPTIONS, locationOptions, matchesLocation, matchesBudget, matchesScholarship,
} from "@/lib/collegeMatch"

export { STREAM_OPTIONS }

export const BUDGET_MAX = 2500000

/** True when the college passes the optional location filter. */
export function passesLocation(c: College, location: string): boolean {
  return matchesLocation(c, location)
}

/** True when the college's minimum annual fee is within budget. */
export function passesBudget(c: College, budget: number): boolean {
  return matchesBudget(c, budget, BUDGET_MAX)
}

/** True when the college offers scholarships (or the filter is off). */
export function passesScholarship(c: College, only: boolean): boolean {
  return matchesScholarship(c, only)
}

const selectCls = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 bg-white"

/** Red asterisk shown next to a mandatory field's label. */
export function Required() {
  return <span className="text-red-500" aria-hidden="true">*</span>
}

/**
 * "Please fill …" banner shown when a mandatory field is empty. Tools render it
 * right under the search button and clear their results while it is visible, so
 * a blank Course can never silently return a full college list.
 */
export function ToolError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mt-3 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
      {message}
    </p>
  )
}

/** Red outline for a field the user left empty. */
export const errorRing = (invalid: boolean) => (invalid ? " border-red-400 bg-red-50/40" : "")

/**
 * Location dropdown. Pass the loaded college list and the options are built from
 * the areas that actually exist in the data, so every choice has results behind
 * it (the old hardcoded list offered areas no college was tagged with).
 */
export function LocationField({
  value, onChange, colleges = [],
}: { value: string; onChange: (v: string) => void; colleges?: College[] }) {
  const options = colleges.length ? locationOptions(colleges) : ["Any"]
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
        <MapPin className="w-3.5 h-3.5" /> Location
      </label>
      <select value={value} onChange={e => onChange(e.target.value)} className={selectCls}>
        {options.map(x => <option key={x} value={x}>{x}</option>)}
      </select>
    </div>
  )
}

export function StreamField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Stream</label>
      <select value={value} onChange={e => onChange(e.target.value)} className={selectCls}>
        {STREAM_OPTIONS.map(x => <option key={x} value={x}>{x}</option>)}
      </select>
    </div>
  )
}

export function BudgetField({ value, onChange, label = "Max Annual Budget" }: { value: number; onChange: (v: number) => void; label?: string }) {
  const budgetLabel = value >= BUDGET_MAX ? "Any" : `₹${(value / 100000).toFixed(1)}L/yr`
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center justify-between">
        <span>{label}</span><span className="text-orange-600 font-bold">{budgetLabel}</span>
      </label>
      <input type="range" min={50000} max={BUDGET_MAX} step={50000} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full accent-orange-500" />
      <div className="flex justify-between text-[10px] text-gray-400 mt-1"><span>₹50K</span><span>₹25L+</span></div>
    </div>
  )
}

export function ScholarshipField({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <div className="sm:col-span-2 flex items-center gap-2">
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-orange-500" />
      <label htmlFor={id} className="text-sm text-gray-600 flex items-center gap-1">
        <Award className="w-3.5 h-3.5 text-gray-400" /> Only show colleges offering scholarships
      </label>
    </div>
  )
}
