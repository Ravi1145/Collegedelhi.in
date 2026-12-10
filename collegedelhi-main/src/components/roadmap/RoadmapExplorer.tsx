"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import {
  Search, X, ArrowRight, Clock, Target, GraduationCap,
  SlidersHorizontal, Sparkles, ChevronRight,
} from "lucide-react"
import { RM } from "@/components/roadmap/theme"
import {
  CLASSES, CLASS_BLURB, TRACKS_BY_CLASS, ROADMAPS,
  allExamFocus, allDifficulties,
  type Roadmap, type RoadmapClass,
} from "@/data/roadmaps"

/**
 * Two-step selector plus filters.
 *
 * Twenty roadmaps shown at once is a wall. So: pick a class, then see that
 * class's tracks. Filter state lives in the URL — a filtered view can be
 * shared and linked, the same convention the college and online listings use.
 */

const DIFFICULTY_TINT: Record<string, { bg: string; fg: string }> = {
  "Moderate":  { bg: "#E9F7EF", fg: "#1B7A43" },
  "High":      { bg: RM.orangeSoft, fg: RM.orangeDark },
  "Very High": { bg: "#FDE8E8", fg: "#B42318" },
}

export default function RoadmapExplorer() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const selectedClass = (Number(params.get("class")) || null) as RoadmapClass | null
  const exam = params.get("exam")
  const difficulty = params.get("difficulty")
  const query = params.get("q") ?? ""

  const [searchDraft, setSearchDraft] = useState(query)
  const [showFilters, setShowFilters] = useState(false)

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (value === null || value === "" || next.get(key) === value) next.delete(key)
    else next.set(key, value)
    router.push(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false })
  }

  const clearAll = () => {
    setSearchDraft("")
    router.push(pathname, { scroll: false })
  }

  const hasFilters = Boolean(exam || difficulty || query)

  /** Published roadmaps surviving the active filters. */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ROADMAPS.filter(r => {
      if (selectedClass && r.class !== selectedClass) return false
      if (exam && !r.examFocus.includes(exam)) return false
      if (difficulty && r.difficulty !== difficulty) return false
      if (q) {
        const haystack = [
          r.title, r.track, r.tagline, r.forWhom,
          ...r.examFocus, ...r.careers.map(c => c.role),
        ].join(" ").toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [selectedClass, exam, difficulty, query])

  /**
   * With a class selected we show that class's full track matrix — published
   * ones as links, the rest as honest "coming soon" tiles. Filters only ever
   * narrow published roadmaps, so any active filter drops the placeholders.
   */
  const cells = useMemo(() => {
    if (!selectedClass) return []
    return TRACKS_BY_CLASS[selectedClass].map(track => ({
      track,
      roadmap: filtered.find(r => r.track === track),
      exists: ROADMAPS.some(r => r.class === selectedClass && r.track === track),
    }))
  }, [selectedClass, filtered])

  return (
    <div className="space-y-8">
      {/* ── Search + filter bar ───────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border p-4 sm:p-5" style={{ borderColor: RM.line }}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: RM.grey }} />
            <input
              type="text"
              value={searchDraft}
              onChange={e => setSearchDraft(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") setParam("q", searchDraft) }}
              placeholder="Search a stream, exam or career — PCM, NEET, lawyer…"
              aria-label="Search roadmaps"
              className="w-full pl-10 pr-10 py-3 rounded-xl border text-sm outline-none focus:ring-2 transition"
              style={{ borderColor: RM.line, color: RM.black }}
            />
            {searchDraft && (
              <button
                onClick={() => { setSearchDraft(""); setParam("q", null) }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" style={{ color: RM.grey }} />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters(v => !v)}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition"
            style={{
              borderColor: showFilters || hasFilters ? RM.navyMid : RM.line,
              color: showFilters || hasFilters ? RM.navyMid : RM.black,
              background: showFilters || hasFilters ? RM.navySoft : RM.white,
            }}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasFilters && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: RM.orange }}>
                {[exam, difficulty, query].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="mt-5 pt-5 border-t space-y-5" style={{ borderColor: RM.line }}>
            <FilterRow label="Exam focus">
              {allExamFocus().map(e => (
                <Chip key={e} active={exam === e} onClick={() => setParam("exam", e)}>{e}</Chip>
              ))}
            </FilterRow>

            <FilterRow label="Intensity">
              {allDifficulties().map(d => (
                <Chip key={d} active={difficulty === d} onClick={() => setParam("difficulty", d)}>{d}</Chip>
              ))}
            </FilterRow>

            {hasFilters && (
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: RM.orange }}
              >
                <X className="w-3.5 h-3.5" /> Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Step 1: pick a class ──────────────────────────────────────── */}
      <section>
        <StepHeading step={1} title="Which class are you in?" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CLASSES.map(cls => {
            const active = selectedClass === cls
            const count = ROADMAPS.filter(r => r.class === cls).length
            return (
              <button
                key={cls}
                onClick={() => setParam("class", String(cls))}
                aria-pressed={active}
                className="text-left rounded-2xl border p-4 sm:p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                style={{
                  borderColor: active ? RM.navyMid : RM.line,
                  background: active ? RM.navySoft : RM.white,
                  boxShadow: active ? `inset 0 0 0 1px ${RM.navyMid}` : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl font-extrabold" style={{ color: active ? RM.navyMid : RM.black }}>
                    {cls}
                  </span>
                  <GraduationCap className="w-5 h-5" style={{ color: active ? RM.navyMid : RM.grey }} />
                </div>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: RM.grey }}>
                  {CLASS_BLURB[cls]}
                </p>
                <p className="mt-2 text-[11px] font-semibold" style={{ color: count ? RM.orange : RM.grey }}>
                  {count ? `${count} roadmap${count > 1 ? "s" : ""} ready` : "Coming soon"}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* ── Step 2: pick a track ──────────────────────────────────────── */}
      {selectedClass ? (
        <section>
          <StepHeading
            step={2}
            title={selectedClass <= 10 ? "Which goal are you working towards?" : "Which stream did you take?"}
          />
          {selectedClass <= 10 && (
            <p className="-mt-3 mb-4 text-sm" style={{ color: RM.grey }}>
              There are no streams in Class 9 and 10 — you pick a stream after Class 10. What changes now is
              what you are <em>preparing</em> for.
            </p>
          )}

          {cells.every(c => !c.roadmap) ? (
            <EmptyState hasFilters={hasFilters} onClear={clearAll} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cells.map(cell =>
                cell.roadmap
                  ? <RoadmapCard key={cell.track} roadmap={cell.roadmap} />
                  : hasFilters
                    ? null
                    : <ComingSoonCard key={cell.track} track={cell.track} cls={selectedClass} />
              )}
            </div>
          )}
        </section>
      ) : (
        /* No class chosen — show everything published so the page is never empty. */
        <section>
          <StepHeading step={2} title="Or jump straight to a ready roadmap" />
          {filtered.length === 0 ? (
            <EmptyState hasFilters={hasFilters} onClear={clearAll} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(r => <RoadmapCard key={r.slug} roadmap={r} />)}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

/* ── pieces ─────────────────────────────────────────────────────────── */

function StepHeading({ step, title }: { step: number; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span
        className="w-7 h-7 rounded-full grid place-items-center text-xs font-bold text-white shrink-0"
        style={{ background: RM.navyMid }}
      >
        {step}
      </span>
      <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: RM.black }}>{title}</h2>
    </div>
  )
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide mb-2.5" style={{ color: RM.grey }}>{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="px-3 py-1.5 rounded-full border text-xs font-semibold transition"
      style={{
        background: active ? RM.navyMid : RM.white,
        color: active ? RM.white : RM.black,
        borderColor: active ? RM.navyMid : RM.line,
      }}
    >
      {children}
    </button>
  )
}

function RoadmapCard({ roadmap: r }: { roadmap: Roadmap }) {
  const tint = DIFFICULTY_TINT[r.difficulty] ?? DIFFICULTY_TINT.Moderate
  return (
    <Link
      href={`/roadmap/${r.slug}`}
      className="group flex flex-col rounded-2xl border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
      style={{ borderColor: RM.line }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: RM.navyMid }}>
            Class {r.class}
          </p>
          <h3 className="mt-1 text-lg font-extrabold leading-snug" style={{ color: RM.black }}>
            {r.track}
          </h3>
        </div>
        <span
          className="px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap"
          style={{ background: tint.bg, color: tint.fg }}
        >
          {r.difficulty}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed flex-1" style={{ color: RM.grey }}>
        {r.tagline}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {r.examFocus.slice(0, 3).map(e => (
          <span
            key={e}
            className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
            style={{ background: RM.navySoft, color: RM.navy }}
          >
            {e}
          </span>
        ))}
        {r.examFocus.length > 3 && (
          <span className="px-2 py-0.5 text-[11px] font-semibold" style={{ color: RM.grey }}>
            +{r.examFocus.length - 3}
          </span>
        )}
      </div>

      <div className="mt-4 pt-4 border-t flex items-center justify-between" style={{ borderColor: RM.line }}>
        <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: RM.grey }}>
          <Clock className="w-3.5 h-3.5" /> {r.timeline.length} phases
        </span>
        <span
          className="inline-flex items-center gap-1 text-sm font-bold group-hover:gap-2 transition-all"
          style={{ color: RM.orange }}
        >
          View roadmap <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  )
}

function ComingSoonCard({ track, cls }: { track: string; cls: number }) {
  return (
    <div
      className="rounded-2xl border border-dashed p-5 flex flex-col"
      style={{ borderColor: RM.line, background: RM.cream }}
    >
      <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: RM.grey }}>
        Class {cls}
      </p>
      <h3 className="mt-1 text-lg font-extrabold leading-snug" style={{ color: RM.grey }}>{track}</h3>
      <p className="mt-3 text-sm flex-1" style={{ color: RM.grey }}>
        This roadmap is being written and verified.
      </p>
      <Link
        href="/counselling"
        className="mt-4 inline-flex items-center gap-1 text-sm font-bold"
        style={{ color: RM.navyMid }}
      >
        Ask a counsellor instead <ChevronRight className="w-4 h-4" />
      </Link>
    </div>
  )
}

function EmptyState({ hasFilters, onClear }: { hasFilters: boolean; onClear: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed p-10 text-center" style={{ borderColor: RM.line }}>
      <Target className="w-8 h-8 mx-auto mb-3" style={{ color: RM.grey }} />
      <p className="font-bold" style={{ color: RM.black }}>No roadmap matches this combination</p>
      <p className="mt-1 text-sm" style={{ color: RM.grey }}>
        {hasFilters ? "Try removing a filter." : "These roadmaps are still being written."}
      </p>
      {hasFilters && (
        <button
          onClick={onClear}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background: RM.orange }}
        >
          <Sparkles className="w-4 h-4" /> Clear filters
        </button>
      )}
    </div>
  )
}
