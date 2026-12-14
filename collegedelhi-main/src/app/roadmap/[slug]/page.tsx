import { pageMeta } from "@/lib/pageMeta"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  BookOpen, CalendarDays, ClipboardList, Briefcase, Building2,
  CheckCircle2, XCircle, AlertTriangle, PhoneCall, ArrowLeft, ArrowRight, Clock,
} from "lucide-react"
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
} from "@/lib/seo"
import { RM } from "@/components/roadmap/theme"
import { TimelineTrack, SalaryChart, ExamCalendar, StudyMixDonut } from "@/components/roadmap/charts"
import RoadmapSidebar from "@/components/roadmap/RoadmapSidebar"
import StickyAside from "@/components/ui/StickyAside"
import { ROADMAPS, getRoadmap } from "@/data/roadmaps"

/** Every roadmap is a real HTML file at build time — JS-rendered content indexes poorly. */
export function generateStaticParams() {
  return ROADMAPS.map(r => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const r = getRoadmap(slug)
  if (!r) return pageMeta({ title: "Roadmap not found", description: "", path: `/roadmap/${slug}` })

  return pageMeta({
    title: `${r.title} 2026 — Subjects, Timeline, Exams & Careers`,
    description: r.tagline,
    path: `/roadmap/${r.slug}`,
    keywords: [
      `class ${r.class} ${r.track.toLowerCase()}`,
      `class ${r.class} ${r.track.toLowerCase()} subjects`,
      `${r.track.toLowerCase()} career options`,
      ...r.examFocus.map(e => `${e.toLowerCase()} preparation`),
    ],
  })
}

export default async function RoadmapDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const r = getRoadmap(slug)
  if (!r) notFound()

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Roadmaps", url: "/roadmap" },
    { name: r.title, url: `/roadmap/${r.slug}` },
  ])
  const faqSchema = generateFAQSchema(r.faqs)

  /** HowTo markup: the timeline is literally a step-by-step procedure. */
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: r.title,
    description: r.tagline,
    totalTime: "P2Y",
    step: r.timeline.map((t, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: t.period,
      text: `${t.school} ${t.prep}`,
    })),
  }

  const siblings = ROADMAPS.filter(x => x.class === r.class && x.slug !== r.slug)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />

      <main style={{ background: RM.cream }}>
        {/* ── 1. Snapshot ───────────────────────────────────────────── */}
        <section style={{ background: RM.navy }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1.5 text-xs font-semibold mb-5"
              style={{ color: RM.navyText }}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All roadmaps
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <Badge>Class {r.class}</Badge>
              <Badge>{r.track}</Badge>
              <Badge>{r.difficulty} intensity</Badge>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white leading-tight">{r.title}</h1>
            <p className="mt-3 text-base sm:text-lg max-w-3xl" style={{ color: RM.navyText }}>{r.tagline}</p>

            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <InfoTile label="Who this is for" value={r.forWhom} />
              <InfoTile label="How long" value={r.duration} />
            </div>
          </div>
        </section>

        {/* Main column left, sticky rail right — same split as the college profile. */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-12">
          {/* ── 2. Subjects ─────────────────────────────────────────── */}
          <Block icon={BookOpen} title="Subjects you will study" n={1}>
            <div className="grid sm:grid-cols-2 gap-4">
              <SubjectList label="Core subjects" items={r.subjects.core} accent={RM.navyMid} />
              <SubjectList label="Common electives" items={r.subjects.optional} accent={RM.orange} />
            </div>
            <div className="mt-4">
              <StudyMixDonut mix={r.studyMix} />
            </div>
            <Callout tone="info" title="Board differences worth knowing">
              {r.subjects.boardNote}
            </Callout>
          </Block>

          {/* ── 3. Timeline ─────────────────────────────────────────── */}
          <Block icon={CalendarDays} title="Month-by-month timeline" n={2}>
            <p className="text-sm mb-6" style={{ color: RM.grey }}>
              School syllabus and competitive preparation run in parallel — not one after the other.
              Each phase lists both, plus the checkpoint that tells you whether you are on track.
            </p>

            <div className="mb-6">
              <TimelineTrack timeline={r.timeline} />
            </div>

            <ol className="relative space-y-5 pl-6 sm:pl-8">
              <span
                className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-0.5"
                style={{ background: RM.navyLine }}
                aria-hidden
              />
              {r.timeline.map((t, i) => (
                <li key={t.period} className="relative">
                  <span
                    className="absolute -left-6 sm:-left-8 top-5 w-4 h-4 rounded-full border-2 bg-white"
                    style={{ borderColor: RM.navyMid }}
                    aria-hidden
                  />
                  <div className="rounded-2xl border bg-white p-5" style={{ borderColor: RM.line }}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                        style={{ background: RM.navySoft, color: RM.navy }}
                      >
                        Phase {i + 1}
                      </span>
                      <h3 className="font-extrabold" style={{ color: RM.black }}>{t.period}</h3>
                    </div>
                    <dl className="mt-4 space-y-3 text-sm">
                      <TimelineRow term="In school" desc={t.school} />
                      <TimelineRow term="In parallel" desc={t.prep} />
                    </dl>
                    <p
                      className="mt-4 pt-3 border-t text-sm font-semibold flex items-start gap-2"
                      style={{ borderColor: RM.line, color: RM.orangeDark }}
                    >
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{t.milestone}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <CtaStrip
              heading="Want this as a plan you can stick on the wall?"
              body="A counsellor can turn this into a schedule around your school timings and coaching."
              label="Get a personalised plan"
            />
          </Block>

          {/* ── 4. Exams ────────────────────────────────────────────── */}
          <Block icon={ClipboardList} title="Exams to target" n={3}>
            <div className="mb-5">
              <ExamCalendar exams={r.exams} />
            </div>
            <div className="space-y-3">
              {r.exams.map(e => (
                <div key={e.name} className="rounded-2xl border bg-white p-5" style={{ borderColor: RM.line }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-extrabold" style={{ color: RM.black }}>{e.name}</h3>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap"
                      style={{ background: RM.orangeSoft, color: RM.orangeDark }}
                    >
                      <Clock className="w-3 h-3" /> {e.when}
                    </span>
                  </div>
                  <p className="mt-3 text-sm" style={{ color: RM.grey }}>
                    <strong style={{ color: RM.black }}>Eligibility: </strong>{e.eligibility}
                  </p>
                  <p className="mt-2 text-sm" style={{ color: RM.grey }}>
                    <strong style={{ color: RM.black }}>Why it matters: </strong>{e.why}
                  </p>
                  {e.href && (
                    <Link
                      href={e.href}
                      className="mt-3 inline-flex items-center gap-1 text-sm font-bold"
                      style={{ color: RM.navyMid }}
                    >
                      Exam details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </Block>

          {/* ── 5. Careers ──────────────────────────────────────────── */}
          <Block icon={Briefcase} title="Where this leads — careers & salary bands" n={4}>
            <div className="mb-5">
              <SalaryChart careers={r.careers} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {r.careers.map(c => (
                <div key={c.role} className="rounded-2xl border bg-white p-5" style={{ borderColor: RM.line }}>
                  <h3 className="font-extrabold" style={{ color: RM.black }}>{c.role}</h3>
                  <p
                    className="mt-1.5 inline-block px-2 py-0.5 rounded-md text-xs font-bold"
                    style={{ background: "#E9F7EF", color: "#1B7A43" }}
                  >
                    {c.salary}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: RM.grey }}>{c.path}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs" style={{ color: RM.grey }}>
              Salary bands are entry-level ranges for Delhi NCR and comparable metros, and move every hiring
              cycle. Treat them as direction, not as a promise.
            </p>
          </Block>

          {/* ── 6. Delhi NCR colleges ────────────────────────────────────── */}
          <Block icon={Building2} title="Delhi NCR colleges this stream leads to" n={5}>
            <div className="grid sm:grid-cols-2 gap-3">
              {r.delhiColleges.map(c => (
                <Link
                  key={c.name}
                  href={c.href}
                  className="group rounded-2xl border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderColor: RM.line }}
                >
                  <h3 className="font-extrabold flex items-center justify-between gap-2" style={{ color: RM.black }}>
                    {c.name}
                    <ArrowRight
                      className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                      style={{ color: RM.orange }}
                    />
                  </h3>
                  <p className="mt-2 text-sm" style={{ color: RM.grey }}>{c.note}</p>
                </Link>
              ))}
            </div>
          </Block>

          {/* ── 7. Do's, Don'ts, mistakes ───────────────────────────── */}
          <Block icon={CheckCircle2} title="Do's, don'ts and the mistakes we see most" n={6}>
            <div className="grid sm:grid-cols-2 gap-4">
              <RuleList title="Do" items={r.dos} icon={CheckCircle2} tone={{ bg: "#E9F7EF", fg: "#1B7A43" }} />
              <RuleList title="Don't" items={r.donts} icon={XCircle} tone={{ bg: "#FDE8E8", fg: "#B42318" }} />
            </div>
            <div
              className="mt-4 rounded-2xl border p-5"
              style={{ background: RM.orangeSoft, borderColor: RM.orangeLine }}
            >
              <h3
                className="font-extrabold flex items-center gap-2 text-sm uppercase tracking-wide"
                style={{ color: RM.orangeDark }}
              >
                <AlertTriangle className="w-4 h-4" /> Common mistakes
              </h3>
              <ul className="mt-3 space-y-2">
                {r.mistakes.map(m => (
                  <li key={m} className="text-sm flex gap-2" style={{ color: RM.black }}>
                    <span style={{ color: RM.orange }}>•</span>{m}
                  </li>
                ))}
              </ul>
            </div>
          </Block>

          {/* ── FAQs ────────────────────────────────────────────────── */}
          <Block icon={ClipboardList} title="Questions students actually ask" n={7}>
            <div className="space-y-3">
              {r.faqs.map(f => (
                <details
                  key={f.question}
                  className="group rounded-2xl border bg-white p-5"
                  style={{ borderColor: RM.line }}
                >
                  <summary
                    className="font-bold cursor-pointer list-none flex items-start justify-between gap-3"
                    style={{ color: RM.black }}
                  >
                    {f.question}
                    <span
                      className="shrink-0 text-xl leading-none transition-transform group-open:rotate-45"
                      style={{ color: RM.orange }}
                      aria-hidden
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: RM.grey }}>{f.answer}</p>
                </details>
              ))}
            </div>
          </Block>

          {/* ── 8. CTA ──────────────────────────────────────────────── */}
          <section
            className="rounded-2xl border p-6 sm:p-8"
            style={{ background: RM.navySoft, borderColor: RM.navyLine }}
          >
            <h2 className="text-xl sm:text-2xl font-extrabold" style={{ color: RM.black }}>
              Not sure this is the right stream for you?
            </h2>
            <p className="mt-2 text-sm max-w-2xl" style={{ color: RM.grey }}>
              A counsellor will go through your marks, interests and budget, and shortlist the streams
              and Delhi NCR colleges worth considering. It costs nothing and takes about twenty minutes.
            </p>
            <Link
              href="/counselling"
              className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
              style={{ background: RM.orange, color: RM.white }}
            >
              <PhoneCall className="w-4 h-4" /> Book free counselling
            </Link>
          </section>

          {/* Sibling roadmaps — internal linking, and a real comparison aid. */}
          {siblings.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold mb-4" style={{ color: RM.black }}>
                Compare with other Class {r.class} streams
              </h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {siblings.map(s => (
                  <Link
                    key={s.slug}
                    href={`/roadmap/${s.slug}`}
                    className="rounded-2xl border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                    style={{ borderColor: RM.line }}
                  >
                    <p className="font-extrabold" style={{ color: RM.black }}>{s.track}</p>
                    <p className="mt-1 text-xs line-clamp-2" style={{ color: RM.grey }}>{s.tagline}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <p className="text-xs" style={{ color: RM.grey }}>
            Last verified: {new Date(r.lastUpdated).toLocaleDateString("en-IN", {
              day: "numeric", month: "long", year: "numeric",
            })}. Exam dates and eligibility change every cycle — always confirm on the official exam website.
          </p>
            </div>

            {/* ── Sticky rail ─────────────────────────────────────── */}
            <StickyAside className="space-y-5 pr-1">
              <RoadmapSidebar roadmap={r} />
            </StickyAside>
          </div>
        </div>
      </main>
    </>
  )
}

/* ── pieces ─────────────────────────────────────────────────────────── */

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="px-2.5 py-1 rounded-full text-[11px] font-bold"
      style={{ background: "rgba(255,255,255,.14)", color: RM.white }}
    >
      {children}
    </span>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,.08)" }}>
      <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: RM.navyText }}>{label}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-white">{value}</p>
    </div>
  )
}

function Block({
  icon: Icon, title, n, children,
}: {
  icon: React.ElementType; title: string; n: number; children: React.ReactNode
}) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-5">
        <span className="w-9 h-9 rounded-xl grid place-items-center shrink-0" style={{ background: RM.navySoft }}>
          <Icon className="w-4.5 h-4.5" style={{ color: RM.navyMid, width: 18, height: 18 }} />
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold" style={{ color: RM.black }}>
          <span className="mr-2" style={{ color: RM.grey }}>{n}.</span>{title}
        </h2>
      </div>
      {children}
    </section>
  )
}

function SubjectList({ label, items, accent }: { label: string; items: string[]; accent: string }) {
  return (
    <div className="rounded-2xl border bg-white p-5" style={{ borderColor: RM.line }}>
      <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: accent }}>{label}</p>
      <ul className="space-y-2">
        {items.map(s => (
          <li key={s} className="text-sm flex items-start gap-2" style={{ color: RM.black }}>
            <span style={{ color: accent }}>•</span>{s}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Callout({ tone, title, children }: { tone: "info"; title: string; children: React.ReactNode }) {
  return (
    <div
      className="mt-4 rounded-2xl border p-5"
      style={{ background: tone === "info" ? RM.navySoft : RM.orangeSoft, borderColor: RM.navyLine }}
    >
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RM.navy }}>{title}</p>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: RM.black }}>{children}</p>
    </div>
  )
}

function TimelineRow({ term, desc }: { term: string; desc: string }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wide" style={{ color: RM.grey }}>{term}</dt>
      <dd className="mt-0.5 leading-relaxed" style={{ color: RM.black }}>{desc}</dd>
    </div>
  )
}

function RuleList({
  title, items, icon: Icon, tone,
}: {
  title: string; items: string[]; icon: React.ElementType; tone: { bg: string; fg: string }
}) {
  return (
    <div className="rounded-2xl border bg-white p-5" style={{ borderColor: RM.line }}>
      <h3
        className="font-extrabold flex items-center gap-2 text-sm uppercase tracking-wide px-2 py-1 rounded-lg w-fit"
        style={{ background: tone.bg, color: tone.fg }}
      >
        <Icon className="w-4 h-4" /> {title}
      </h3>
      <ul className="mt-3 space-y-2.5">
        {items.map(i => (
          <li key={i} className="text-sm flex gap-2 leading-relaxed" style={{ color: RM.black }}>
            <span style={{ color: tone.fg }}>•</span>{i}
          </li>
        ))}
      </ul>
    </div>
  )
}

function CtaStrip({ heading, body, label }: { heading: string; body: string; label: string }) {
  return (
    <div
      className="mt-6 rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between"
      style={{ background: RM.orangeSoft, borderColor: RM.orangeLine }}
    >
      <div>
        <p className="font-extrabold" style={{ color: RM.black }}>{heading}</p>
        <p className="mt-1 text-sm" style={{ color: RM.grey }}>{body}</p>
      </div>
      <Link
        href="/counselling"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap"
        style={{ background: RM.orange, color: RM.white }}
      >
        <PhoneCall className="w-4 h-4" /> {label}
      </Link>
    </div>
  )
}
