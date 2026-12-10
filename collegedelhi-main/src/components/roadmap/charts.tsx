import { RM, CHART_SERIES, MONTHS } from "./theme"
import type { CareerPath, ExamTarget, StudySplit, TimelineBlock } from "@/data/roadmaps/types"

/**
 * Four visualisations for the roadmap detail page. All are server-rendered SVG
 * or plain CSS — no chart library, so nothing is added to the client bundle and
 * the numbers are present in the HTML for crawlers.
 */

/* ── 1. Timeline progress track ─────────────────────────────────────── */

export function TimelineTrack({ timeline }: { timeline: TimelineBlock[] }) {
  return (
    <div
      className="rounded-2xl border p-5 overflow-x-auto"
      style={{ borderColor: RM.line, background: RM.white }}
    >
      <p className="text-xs font-bold uppercase tracking-wide mb-4" style={{ color: RM.grey }}>
        The two years at a glance
      </p>
      <ol className="flex items-stretch gap-0 min-w-[640px]">
        {timeline.map((t, i) => (
          <li key={t.period} className="flex-1 flex flex-col">
            <div className="flex items-center">
              <span
                className="w-7 h-7 rounded-full grid place-items-center text-[11px] font-bold shrink-0 text-white"
                style={{ background: i === 0 ? RM.orange : RM.navyMid }}
              >
                {i + 1}
              </span>
              {i < timeline.length - 1 && (
                <span className="h-1 flex-1" style={{ background: RM.navyLine }} aria-hidden />
              )}
            </div>
            <p className="mt-2.5 pr-3 text-[11px] font-bold leading-tight" style={{ color: RM.black }}>
              {t.period}
            </p>
            <p className="mt-1 pr-3 text-[10px] leading-snug line-clamp-3" style={{ color: RM.grey }}>
              {t.milestone}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ── 2. Salary range chart ──────────────────────────────────────────── */

/** "₹4–12 LPA at entry" → [4, 12]. Anything unparseable returns null. */
function parseSalary(s: string): [number, number] | null {
  const m = s.match(/₹\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/)
  if (!m) return null
  const lo = Number(m[1]), hi = Number(m[2])
  return Number.isFinite(lo) && Number.isFinite(hi) && hi >= lo ? [lo, hi] : null
}

export function SalaryChart({ careers }: { careers: CareerPath[] }) {
  const rows = careers
    .map(c => ({ role: c.role, range: parseSalary(c.salary), raw: c.salary }))
    .filter((r): r is { role: string; range: [number, number]; raw: string } => r.range !== null)

  if (rows.length === 0) return null

  const max = Math.max(...rows.map(r => r.range[1]))
  const ticks = [0, Math.round(max / 2), max]

  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: RM.line, background: RM.white }}>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RM.grey }}>
        Entry-level salary bands
      </p>
      <p className="mt-1 text-[11px]" style={{ color: RM.grey }}>
        Lakhs per annum. Bar shows the typical range, not a guaranteed figure.
      </p>

      <div className="mt-5 space-y-3">
        {rows.map(r => {
          const [lo, hi] = r.range
          const left = (lo / max) * 100
          const width = Math.max(((hi - lo) / max) * 100, 2)
          return (
            <div key={r.role}>
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <span className="text-xs font-semibold truncate" style={{ color: RM.black }}>{r.role}</span>
                <span className="text-[11px] font-bold whitespace-nowrap" style={{ color: RM.green }}>
                  ₹{lo}–{hi}L
                </span>
              </div>
              <div className="h-2.5 rounded-full relative" style={{ background: RM.navySoft }}>
                <div
                  className="absolute h-2.5 rounded-full"
                  style={{ left: `${left}%`, width: `${width}%`, background: RM.navyMid }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-3 border-t flex justify-between" style={{ borderColor: RM.line }}>
        {ticks.map(t => (
          <span key={t} className="text-[10px]" style={{ color: RM.grey }}>₹{t}L</span>
        ))}
      </div>
    </div>
  )
}

/* ── 3. Exam calendar strip ─────────────────────────────────────────── */

export function ExamCalendar({ exams }: { exams: ExamTarget[] }) {
  const withMonths = exams.filter(e => e.months?.length)
  if (withMonths.length === 0) return null

  return (
    <div
      className="rounded-2xl border p-5 overflow-x-auto"
      style={{ borderColor: RM.line, background: RM.white }}
    >
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RM.grey }}>
        When these exams fall
      </p>
      <p className="mt-1 text-[11px]" style={{ color: RM.grey }}>
        Typical windows. Confirm exact dates on the official exam site every year.
      </p>

      <div className="mt-5 min-w-[620px]">
        <div className="grid grid-cols-[130px_repeat(12,1fr)] gap-x-1 mb-2">
          <span />
          {MONTHS.map(m => (
            <span key={m} className="text-[10px] text-center font-semibold" style={{ color: RM.grey }}>
              {m}
            </span>
          ))}
        </div>

        {withMonths.map((e, i) => (
          <div
            key={e.name}
            className="grid grid-cols-[130px_repeat(12,1fr)] gap-x-1 items-center py-1.5"
            style={{ borderTop: i === 0 ? undefined : `1px solid ${RM.line}` }}
          >
            <span className="text-[11px] font-semibold pr-2 truncate" style={{ color: RM.black }} title={e.name}>
              {e.name}
            </span>
            {MONTHS.map((m, idx) => {
              const on = e.months.includes(idx + 1)
              return (
                <span
                  key={m}
                  className="h-5 rounded"
                  style={{ background: on ? CHART_SERIES[i % CHART_SERIES.length] : RM.navySoft }}
                  title={on ? `${e.name} — ${m}` : undefined}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── 4. Study-time donut ────────────────────────────────────────────── */

export function StudyMixDonut({ mix }: { mix: StudySplit[] }) {
  if (!mix?.length) return null

  const total = mix.reduce((s, m) => s + m.percent, 0) || 100
  const R = 60, C = 2 * Math.PI * R
  let offset = 0

  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: RM.line, background: RM.white }}>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RM.grey }}>
        Where your study time should go
      </p>
      <p className="mt-1 text-[11px]" style={{ color: RM.grey }}>
        Counsellor guidance for a normal week — not an official board weightage.
      </p>

      <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
        <svg viewBox="0 0 160 160" className="w-36 h-36 shrink-0" role="img" aria-label="Study time split by subject">
          <circle cx="80" cy="80" r={R} fill="none" stroke={RM.navySoft} strokeWidth="24" />
          {mix.map((m, i) => {
            const frac = m.percent / total
            const dash = `${C * frac} ${C * (1 - frac)}`
            const el = (
              <circle
                key={m.subject}
                cx="80" cy="80" r={R}
                fill="none"
                stroke={CHART_SERIES[i % CHART_SERIES.length]}
                strokeWidth="24"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                transform="rotate(-90 80 80)"
              />
            )
            offset += C * frac
            return el
          })}
          <text
            x="80" y="76" textAnchor="middle"
            style={{ fontSize: 20, fontWeight: 800, fill: RM.black }}
          >
            {mix.length}
          </text>
          <text x="80" y="94" textAnchor="middle" style={{ fontSize: 9, fill: RM.grey }}>
            subjects
          </text>
        </svg>

        <ul className="flex-1 w-full space-y-2">
          {mix.map((m, i) => (
            <li key={m.subject} className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ background: CHART_SERIES[i % CHART_SERIES.length] }}
                aria-hidden
              />
              <span className="text-xs flex-1 truncate" style={{ color: RM.black }}>{m.subject}</span>
              <span className="text-xs font-bold" style={{ color: RM.navyMid }}>{m.percent}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
