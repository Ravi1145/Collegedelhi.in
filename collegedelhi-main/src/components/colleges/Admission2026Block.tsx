import Link from "next/link"
import { CalendarDays, FileCheck, TrendingUp, IndianRupee, ClipboardList } from "lucide-react"
import type { Admission2026 } from "@/data/admission2026"

// Server-rendered "Admission 2026" section for college pages that receive
// "X admission 2026" queries — keeps the H2 and facts in the raw HTML.
export default function Admission2026Block({ collegeName, data }: { collegeName: string; data: Admission2026 }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-orange-500" />
          {collegeName} Admission 2026 — Dates, Cutoff &amp; Process
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="bg-blue-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><FileCheck className="w-3.5 h-3.5" /> Entrance Exam</p>
            <p className="font-semibold text-blue-900 text-sm mt-1">{data.exam}</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> Exam Dates</p>
            <p className="font-semibold text-orange-900 text-sm mt-1">{data.examDates}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><ClipboardList className="w-3.5 h-3.5" /> Application Window</p>
            <p className="font-semibold text-green-900 text-sm mt-1">{data.applyWindow}</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> Counselling</p>
            <p className="font-semibold text-purple-900 text-sm mt-1">{data.counselling}</p>
          </div>
        </div>

        <div className="border-l-4 border-orange-400 bg-orange-50/60 rounded-r-xl p-3 mb-3">
          <p className="text-xs font-bold text-gray-700 flex items-center gap-1 mb-1"><TrendingUp className="w-3.5 h-3.5" /> Cutoff Snapshot</p>
          <p className="text-sm text-gray-700">{data.cutoffSnapshot}</p>
        </div>
        <div className="border-l-4 border-green-400 bg-green-50/60 rounded-r-xl p-3 mb-5">
          <p className="text-xs font-bold text-gray-700 flex items-center gap-1 mb-1"><IndianRupee className="w-3.5 h-3.5" /> Fees</p>
          <p className="text-sm text-gray-700">{data.feesNote}</p>
        </div>

        <h3 className="font-bold text-gray-900 text-sm mb-3">How to Apply — Step by Step</h3>
        <ol className="space-y-2 mb-5">
          {data.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm text-gray-600">
              <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-2">
          <Link href="/delhi-college-admission-calendar-2026" className="text-xs bg-gray-100 hover:bg-orange-50 hover:text-orange-700 text-gray-700 px-3 py-1.5 rounded-full border border-gray-200 transition-colors">
            Delhi Admission Calendar 2026
          </Link>
          <Link href="/cutoffs" className="text-xs bg-gray-100 hover:bg-orange-50 hover:text-orange-700 text-gray-700 px-3 py-1.5 rounded-full border border-gray-200 transition-colors">
            All Cutoffs
          </Link>
          <Link href="/counselling" className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-full font-semibold">
            Free Admission Counselling
          </Link>
        </div>
      </div>
    </section>
  )
}
