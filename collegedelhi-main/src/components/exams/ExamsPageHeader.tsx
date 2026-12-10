"use client"
/**
 * ExamsPageHeader — reacts to the active URL filter (?category=…, ?type=…,
 * ?mode=…, ?stream=…) to update title and description.
 */
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Award, Calendar, BookOpen } from "lucide-react"

const STATS = [
  { icon: Award,    label: "All Entrance Exams", sub: "National, State & University" },
  { icon: Calendar, label: "2026 Schedule",      sub: "Latest dates and pattern" },
  { icon: BookOpen, label: "All Streams",        sub: "Engineering to Law" },
]

function deriveHeader(p: URLSearchParams) {
  const category = p.get("category")
  const type     = p.get("type")
  const mode     = p.get("mode")
  const stream   = p.get("stream")
  if (category) return { title: `${category} Entrance Exams 2026`, desc: `Complete list of ${category} entrance exams in India. Dates, eligibility, pattern, syllabus and accepting colleges.` }
  if (type)     return { title: `${type}-Level Entrance Exams 2026`, desc: `${type}-level entrance exams for college admissions. Compare dates, eligibility and colleges.` }
  if (mode)     return { title: `${mode} Entrance Exams 2026`, desc: `${mode} entrance exams. Filter by stream, type and dates.` }
  if (stream)   return { title: `${stream} Entrance Exams 2026`, desc: `Entrance exams for ${stream} college admissions. Dates, eligibility, pattern and accepting colleges.` }
  return {
    title: "Entrance Exam Calendar 2026",
    desc:  "All important entrance exam dates for engineering, MBA, medical, law and design admissions. Eligibility, pattern, syllabus and accepting colleges.",
  }
}

export default function ExamsPageHeader() {
  const sp = useSearchParams()
  const { title, desc } = deriveHeader(new URLSearchParams(sp?.toString() ?? ""))
  return (
    <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="flex items-center gap-2 text-xs text-blue-300 mb-5">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <span className="text-white">Entrance Exams</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{title}</h1>
        <p className="text-blue-200 max-w-2xl text-base mb-8">{desc}</p>
        <div className="flex flex-wrap gap-6">
          {STATS.map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="font-bold text-white text-sm">{label}</p>
                <p className="text-blue-300 text-xs">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
