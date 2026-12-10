import Link from "next/link"
import { ArrowRight, Building2, BookOpen, Newspaper, PhoneCall, Clock } from "lucide-react"
import { RM } from "./theme"
import { RELATED_COURSES, RELATED_READS } from "@/data/roadmaps/related"
import type { Roadmap } from "@/data/roadmaps"

/**
 * Right rail for the roadmap detail page, mirroring the college profile:
 * a compact quick-facts card, then colleges, courses and further reading.
 * Everything is derived from static data, so no fetch can fail at build time.
 */
export default function RoadmapSidebar({ roadmap: r }: { roadmap: Roadmap }) {
  const courses = RELATED_COURSES[r.track] ?? []
  const reads = RELATED_READS[r.track] ?? []

  return (
    <>
      {/* Quick facts */}
      <Card title="At a glance">
        <dl className="space-y-2.5">
          <Fact term="Class" value={`Class ${r.class}`} />
          <Fact term="Track" value={r.track} />
          <Fact term="Intensity" value={r.difficulty} />
          <Fact term="Phases" value={`${r.timeline.length} study phases`} />
          <Fact term="Key exams" value={r.examFocus.slice(0, 3).join(", ")} />
        </dl>
      </Card>

      {/* Lead capture — the highest-intent slot on the page */}
      <div
        className="rounded-2xl border p-5"
        style={{ background: RM.orangeSoft, borderColor: RM.orangeLine }}
      >
        <h3 className="font-extrabold text-sm" style={{ color: RM.black }}>
          Confused about this stream?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: RM.grey }}>
          Twenty minutes with a counsellor, free. Marks, budget and a shortlist of Delhi NCR colleges.
        </p>
        <Link
          href="/counselling"
          className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold"
          style={{ background: RM.orange, color: RM.white }}
        >
          <PhoneCall className="w-3.5 h-3.5" /> Book free counselling
        </Link>
      </div>

      {/* Related colleges */}
      <Card title="Colleges this leads to" icon={Building2} moreHref="/colleges" moreLabel="All Delhi NCR colleges">
        <ul className="space-y-2.5">
          {r.delhiColleges.slice(0, 5).map(c => (
            <li key={c.name}>
              <Link href={c.href} className="group block">
                <p className="text-xs font-bold leading-snug" style={{ color: RM.black }}>
                  {c.name}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug line-clamp-2" style={{ color: RM.grey }}>
                  {c.note}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {/* Related courses */}
      {courses.length > 0 && (
        <Card title="Courses after this" icon={BookOpen} moreHref="/courses" moreLabel="All courses">
          <ul className="space-y-2">
            {courses.map(c => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="group flex items-start justify-between gap-2 py-1"
                >
                  <span>
                    <span className="block text-xs font-bold" style={{ color: RM.black }}>{c.label}</span>
                    {c.note && (
                      <span className="block text-[11px]" style={{ color: RM.grey }}>{c.note}</span>
                    )}
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    style={{ color: RM.orange }}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Further reading / tools */}
      {reads.length > 0 && (
        <Card title="Useful next" icon={Newspaper}>
          <ul className="space-y-2">
            {reads.map(x => (
              <li key={x.href}>
                <Link href={x.href} className="group flex items-start gap-2 py-1">
                  <span
                    className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: RM.navyMid }}
                    aria-hidden
                  />
                  <span>
                    <span className="block text-xs font-semibold" style={{ color: RM.black }}>{x.label}</span>
                    {x.note && (
                      <span className="block text-[11px]" style={{ color: RM.grey }}>{x.note}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Freshness — same signal the detail page footer carries */}
      <p className="text-[11px] flex items-center gap-1.5 px-1" style={{ color: RM.grey }}>
        <Clock className="w-3 h-3" />
        Updated {new Date(r.lastUpdated).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
      </p>
    </>
  )
}

/* ── pieces ─────────────────────────────────────────────────────────── */

function Card({
  title, icon: Icon, children, moreHref, moreLabel,
}: {
  title: string
  icon?: React.ElementType
  children: React.ReactNode
  moreHref?: string
  moreLabel?: string
}) {
  return (
    <div className="bg-white rounded-2xl border p-5" style={{ borderColor: RM.line }}>
      <h3
        className="font-extrabold text-sm flex items-center gap-2 mb-3.5"
        style={{ color: RM.black }}
      >
        {Icon && <Icon className="w-4 h-4" style={{ color: RM.navyMid }} />}
        {title}
      </h3>
      {children}
      {moreHref && (
        <Link
          href={moreHref}
          className="mt-3.5 pt-3 border-t flex items-center gap-1 text-[11px] font-bold"
          style={{ borderColor: RM.line, color: RM.navyMid }}
        >
          {moreLabel} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  )
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-[11px] shrink-0" style={{ color: RM.grey }}>{term}</dt>
      <dd className="text-[11px] font-bold text-right" style={{ color: RM.black }}>{value}</dd>
    </div>
  )
}
