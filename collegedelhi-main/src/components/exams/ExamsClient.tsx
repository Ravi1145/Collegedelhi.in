"use client"
/**
 * ExamsClient — listing for /exams with the same single-active-filter rule
 * as colleges/courses. Active filter lives in the URL so the header reacts
 * and the link is shareable.
 */
import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import {
  Filter, X, ChevronDown, ChevronUp, RotateCcw, Search, Calendar, Clock,
  Award, SlidersHorizontal, ArrowRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
// Same-origin proxy to the Express backend (app/api/backend), avoids CORS.
const API_URL = "/api/backend"
import { ExamCardSkeleton, LoadMoreButton } from "@/components/ui/Skeletons"

const CATEGORIES = ["Engineering", "Medical", "Management", "Law", "Design", "Architecture", "Pharmacy", "Science", "Arts", "Commerce"]
const TYPES      = ["National", "State", "University", "International"]
const MODES      = ["Online", "Offline", "Both"]
const STREAMS    = ["Engineering", "MBA", "Medical", "Law", "Architecture", "Design", "Commerce", "Pharmacy"]

type FilterKind = "category" | "type" | "mode" | "stream"
const FILTER_KINDS: FilterKind[] = ["category", "type", "mode", "stream"]

const TYPE_COLOR: Record<string, string> = {
  National:      "bg-blue-100 text-blue-700",
  State:         "bg-green-100 text-green-700",
  University:    "bg-purple-100 text-purple-700",
  International: "bg-orange-100 text-orange-700",
}

const CATEGORY_ACCENT: Record<string, string> = {
  Engineering:  "bg-indigo-500",
  Medical:      "bg-red-500",
  Management:   "bg-amber-500",
  Law:          "bg-teal-500",
  Architecture: "bg-violet-500",
  Design:       "bg-pink-500",
  Pharmacy:     "bg-emerald-500",
  Science:      "bg-cyan-500",
  Arts:         "bg-rose-500",
  Commerce:     "bg-yellow-500",
}

function FilterSection({ title, children, defaultOpen = true }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 pb-4 mb-4 last:border-0 last:mb-0 last:pb-0">
      <button onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-sm font-semibold text-gray-800 mb-3">
        {title}
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && children}
    </div>
  )
}

function CheckboxGroup({ options, selected, onChange }: {
  options: string[]; selected: string[]; onChange: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      {options.map(opt => (
        <label key={opt} className="flex items-center gap-2 cursor-pointer group">
          <input type="checkbox" checked={selected.includes(opt)} onChange={() => onChange(opt)}
            className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-400" />
          <span className={cn("text-sm transition-colors",
            selected.includes(opt) ? "text-orange-600 font-medium" : "text-gray-600 group-hover:text-gray-900")}>
            {opt}
          </span>
        </label>
      ))}
    </div>
  )
}

interface Exam {
  _id: string
  name: string
  fullName?: string
  shortName?: string
  slug: string
  type: string
  category: string
  streams?: string[]
  examMode?: string
  conductedBy?: string
  description?: string
  duration?: string
  totalMarks?: number
  totalCandidates?: string
  importantDates?: { event: string; date: string }[]
  highlights?: { title: string; value: string }[]
  totalAcceptingColleges?: string
}

export default function ExamsClient() {
  const sp = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(sp?.get("search") || "")
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  // Render window — show first 24 instantly, "Load more" reveals +24
  const [visibleCount, setVisibleCount] = useState(24)

  const activeFilter = useMemo<{ kind: FilterKind; value: string } | null>(() => {
    for (const k of FILTER_KINDS) {
      const v = sp?.get(k)
      if (v) return { kind: k, value: v }
    }
    return null
  }, [sp])

  const setFilter = (kind: FilterKind | null, value?: string) => {
    const params = new URLSearchParams()
    if (kind && value) params.set(kind, value)
    if (search.trim()) params.set("search", search.trim())
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const toggleFilter = (kind: FilterKind, val: string) => {
    if (activeFilter?.kind === kind && activeFilter.value === val) setFilter(null)
    else setFilter(kind, val)
  }

  const selectedCategory = activeFilter?.kind === "category" ? [activeFilter.value] : []
  const selectedType     = activeFilter?.kind === "type"     ? [activeFilter.value] : []
  const selectedMode     = activeFilter?.kind === "mode"     ? [activeFilter.value] : []
  const selectedStream   = activeFilter?.kind === "stream"   ? [activeFilter.value] : []
  const activeCount = activeFilter ? 1 : 0
  const resetFilters = () => setFilter(null)

  // Fetch exams (with retry — same Atlas M0 flakiness as elsewhere)
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const run = async (attempt = 1): Promise<void> => {
      try {
        const r = await fetch(`${API_URL}/exams?status=published&limit=50`, { cache: "no-store" })
        const d = await r.json()
        if (d?.success && Array.isArray(d.data) && d.data.length > 0) {
          if (!cancelled) setExams(d.data)
          return
        }
        throw new Error(d?.message || "empty")
      } catch (err) {
        if (cancelled || attempt >= 4) return
        await new Promise(res => setTimeout(res, 800 * attempt))
        return run(attempt + 1)
      }
    }
    run().finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  // Filter + search
  const filtered = useMemo(() => {
    let res = [...exams]
    if (search.trim()) {
      const q = search.toLowerCase()
      res = res.filter(e =>
        e.name?.toLowerCase().includes(q) ||
        e.fullName?.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q) ||
        e.conductedBy?.toLowerCase().includes(q)
      )
    }
    if (activeFilter) {
      const v = activeFilter.value
      switch (activeFilter.kind) {
        case "category": res = res.filter(e => e.category === v); break
        case "type":     res = res.filter(e => e.type === v); break
        case "mode":     res = res.filter(e => e.examMode === v || e.examMode === "Both"); break
        case "stream":   res = res.filter(e => e.streams?.includes(v)); break
      }
    }
    return res
  }, [exams, search, activeFilter])

  // Reset the render window to the top whenever the result set changes.
  // Depend on a stable string (not the searchParams object) so "Load more" isn't reset.
  useEffect(() => { setVisibleCount(24) }, [sp?.toString(), search])

  const filterContent = (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-orange-500" />
          <h2 className="font-bold text-gray-900">Filters</h2>
          {activeCount > 0 && <span className="bg-orange-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">{activeCount}</span>}
        </div>
        {activeCount > 0 && (
          <button onClick={resetFilters} className="flex items-center gap-1 text-xs text-gray-500 hover:text-orange-600 transition-colors">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      <FilterSection title="Category">
        <CheckboxGroup options={CATEGORIES} selected={selectedCategory} onChange={v => toggleFilter("category", v)} />
      </FilterSection>

      <FilterSection title="Exam Type / Level">
        <CheckboxGroup options={TYPES} selected={selectedType} onChange={v => toggleFilter("type", v)} />
      </FilterSection>

      <FilterSection title="Exam Mode" defaultOpen={false}>
        <CheckboxGroup options={MODES} selected={selectedMode} onChange={v => toggleFilter("mode", v)} />
      </FilterSection>

      <FilterSection title="Stream" defaultOpen={false}>
        <CheckboxGroup options={STREAMS} selected={selectedStream} onChange={v => toggleFilter("stream", v)} />
      </FilterSection>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6">

        {/* ── Sidebar ─────────────────────────────────────── */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="lg:hidden mb-4">
            <button onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:border-orange-300 transition-colors">
              <Filter className="w-4 h-4" /> Filters
              {activeCount > 0 && <span className="bg-orange-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{activeCount}</span>}
            </button>
          </div>
          <div className="hidden lg:block lg:sticky lg:top-24">{filterContent}</div>
        </div>

        {/* ── Main ───────────────────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* Toolbar */}
          <div className="flex items-center gap-3 mb-5 bg-white rounded-xl border border-gray-100 px-4 py-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search exams..."
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-orange-400" />
            </div>
            <p className="text-sm text-gray-500 shrink-0">
              <span className="font-semibold text-gray-900">{filtered.length}</span> exams
            </p>
          </div>

          {/* Active filter chip */}
          {activeFilter && (
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 border border-orange-200 text-xs font-semibold px-3 py-1 rounded-full">
                {activeFilter.value}
                <button onClick={resetFilters} className="hover:text-orange-900"><X className="w-3 h-3" /></button>
              </span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Array.from({ length: 6 }).map((_, i) => <ExamCardSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SlidersHorizontal className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No exams found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your filter or search query</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.slice(0, visibleCount).map(exam => <ExamCard key={exam._id || exam.slug} exam={exam} />)}
              </div>
              {visibleCount < filtered.length && (
                <LoadMoreButton
                  onClick={() => setVisibleCount(n => n + 24)}
                  shown={Math.min(visibleCount, filtered.length)}
                  total={filtered.length}
                  label="exams"
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <span className="font-bold text-gray-900">Filters</span>
              <button onClick={() => setMobileFiltersOpen(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-5">{filterContent}</div>
            <div className="px-5 pb-8 pt-2 flex gap-3">
              <button onClick={resetFilters} className="flex-1 border border-gray-200 rounded-xl py-3 text-sm font-medium text-gray-700">Reset</button>
              <button onClick={() => setMobileFiltersOpen(false)} className="flex-1 bg-orange-500 text-white rounded-xl py-3 text-sm font-semibold">
                Apply {activeCount > 0 && `(${activeCount})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ExamCard({ exam }: { exam: Exam }) {
  const appDate    = exam.importantDates?.find(d => d.event?.toLowerCase().includes("application"))?.date
  const examDate   = exam.importantDates?.find(d => d.event?.toLowerCase().includes("exam"))?.date
  const resultDate = exam.importantDates?.find(d => d.event?.toLowerCase().includes("result"))?.date
  const accent = CATEGORY_ACCENT[exam.category] || "bg-gray-300"

  return (
    <Link href={`/exams/${exam.slug}`} className="group block">
      <article className="bg-white rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all overflow-hidden h-full flex flex-col">
        <div className={cn("h-1 w-full", accent)} />
        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate">{exam.name}</h3>
              <p className="text-xs text-gray-500 line-clamp-1">{exam.fullName}</p>
            </div>
            <span className={cn("shrink-0 text-[10px] font-bold px-2 py-1 rounded-full", TYPE_COLOR[exam.type] || "bg-gray-100 text-gray-600")}>
              {exam.type}
            </span>
          </div>

          {exam.conductedBy && <p className="text-[11px] text-gray-400 mb-3">By {exam.conductedBy}</p>}

          {exam.description && <p className="text-sm text-gray-600 mb-4 line-clamp-2">{exam.description}</p>}

          {/* Dates row */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {appDate && <DateBox label="Application" date={appDate} tone="gray" />}
            {examDate && <DateBox label="Exam" date={examDate} tone="orange" />}
            {resultDate && <DateBox label="Result" date={resultDate} tone="green" />}
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3 mt-auto">
            {exam.examMode && <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{exam.examMode}</span>}
            {exam.duration && <span className="inline-flex items-center gap-1">⏱ {exam.duration}</span>}
            {exam.totalAcceptingColleges && <span className="inline-flex items-center gap-1"><Award className="w-3 h-3" />{exam.totalAcceptingColleges} colleges</span>}
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{exam.category}</span>
              {exam.streams?.slice(0, 2).map(s =>
                <span key={s} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{s}</span>
              )}
            </div>
            <span className="text-xs font-semibold text-orange-600 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
              View Details <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}

function DateBox({ label, date, tone }: { label: string; date: string; tone: "gray" | "orange" | "green" }) {
  const map = {
    gray:   { bg: "bg-gray-50",   text: "text-gray-500" },
    orange: { bg: "bg-orange-50", text: "text-orange-600" },
    green:  { bg: "bg-green-50",  text: "text-green-600" },
  }[tone]
  return (
    <div className={cn("rounded-xl p-2.5", map.bg)}>
      <p className={cn("text-[10px] mb-0.5 flex items-center gap-1", map.text)}>
        <Calendar className="w-3 h-3" /> {label}
      </p>
      <p className="text-xs font-semibold text-gray-800 leading-tight line-clamp-1">{date}</p>
    </div>
  )
}
