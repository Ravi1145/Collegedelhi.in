"use client"
/**
 * ExamProfile — full detail UI for an exam, mirroring CollegeProfile structure:
 *   - Hero with breadcrumb, badges, name, key stats, Apply/Website CTAs
 *   - Quick stats bar (4 cards)
 *   - Sticky tab bar
 *   - Tab-switched content (one tab per topic)
 *   - Right sidebar (sticky) with lead form, featured colleges, blogs
 */
import { admissionYear } from "@/lib/text"
import { collegeHref } from "@/lib/collegeLink"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Calendar, Clock, Globe, Users, BookOpen, GraduationCap, ChevronRight, Award,
  Mail, Phone, FileText, IndianRupee, CheckCircle2, Languages, Star, Trophy,
  TrendingUp, Briefcase, MapPin, AlertCircle, Newspaper, Target, ListChecks,
  Calculator, Lightbulb, BarChart3, Book, ShieldCheck, X, Sparkles, Building2,
  ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"
import UnifiedLeadForm from "@/components/leads/UnifiedLeadForm"
import StickyAside from "@/components/ui/StickyAside"

const TYPE_COLOR: Record<string, string> = {
  National:      "bg-blue-500/20 text-blue-200 border-blue-400/30",
  State:         "bg-green-500/20 text-green-200 border-green-400/30",
  University:    "bg-purple-500/20 text-purple-200 border-purple-400/30",
  International: "bg-orange-500/20 text-orange-200 border-orange-400/30",
}

const TABS = [
  { id: "overview",     label: "Overview",       icon: BookOpen },
  { id: "dates",        label: "Important Dates", icon: Calendar },
  { id: "eligibility",  label: "Eligibility",    icon: ShieldCheck },
  { id: "pattern",      label: "Exam Pattern",   icon: Calculator },
  { id: "syllabus",     label: "Syllabus",       icon: Book },
  { id: "result",       label: "Result & Cutoff", icon: Trophy },
  { id: "counselling",  label: "Counselling",    icon: ListChecks },
  { id: "colleges",     label: "Accepting Colleges", icon: Building2 },
  { id: "preparation",  label: "Preparation",    icon: Lightbulb },
  { id: "career",       label: "Career Scope",   icon: Briefcase },
  { id: "centers",      label: "Exam Centers",   icon: MapPin },
  { id: "news",         label: "News & Updates", icon: Newspaper },
  { id: "faqs",         label: "FAQs",           icon: AlertCircle },
]

// A tab exists only when the record has something to show in it
const HAS: Record<string, (e: any) => unknown> = {
  overview:    () => true,
  dates:       e => e.importantDates?.length || e.applicationFees?.length || e.documentsRequired?.length,
  eligibility: e => e.eligibility,
  pattern:     e => e.patternDescription || e.duration || e.totalMarks || e.totalQuestions || e.patternSections?.length,
  syllabus:    e => e.syllabusTopics?.length,
  result:      e => e.resultInfo || e.previousCutoffs?.length,
  counselling: e => e.counsellingAuthority || e.counsellingWebsite || e.counsellingProcess?.length,
  colleges:    e => e.acceptingColleges?.length,
  preparation: e => e.preparationTimeline?.length || e.preparationTips?.length || e.bestBooks?.length || e.topCoachings?.length,
  career:      e => e.careerProspects,
  centers:     e => e.examCenters?.length,
  news:        e => e.newsUpdates?.length,
  faqs:        e => e.faqs?.length,
}

interface ExamProfileProps {
  exam: any
  featuredColleges: { name: string; slug: string; type?: string; naac_grade?: string }[]
  latestBlogs:      { slug: string; title: string; image_url?: string; category: string; published_at?: string }[]
}

export default function ExamProfile({ exam, featuredColleges, latestBlogs }: ExamProfileProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const tabs = TABS.filter(t => HAS[t.id](exam))
  const [websiteGateOpen, setWebsiteGateOpen] = useState(false)
  const [enquiryOpen, setEnquiryOpen] = useState(false)

  const openOfficialWebsite = () => {
    if (!exam.officialWebsite) return
    window.open(exam.officialWebsite, "_blank", "noopener,noreferrer")
  }

  // Pre-compute commonly needed dates
  const appDate    = exam.importantDates?.find((d: any) => d.event?.toLowerCase().includes("application"))?.date
  const examDate   = exam.importantDates?.find((d: any) => d.event?.toLowerCase().includes("exam"))?.date
  const resultDate = exam.importantDates?.find((d: any) => d.event?.toLowerCase().includes("result"))?.date

  return (
    <div>
      {/* ── Modals ─────────────────────────────────────────── */}
      <UnifiedLeadForm
        mode="modal"
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        sourceTag="exam_page"
        title={`Enquire about ${exam.name}`}
        submitLabel="Send Enquiry →"
      />

      <UnifiedLeadForm
        mode="modal"
        open={websiteGateOpen}
        onClose={() => setWebsiteGateOpen(false)}
        sourceTag="exam_page"
        title={`Visit ${exam.name} Official Website`}
        subtitle="Share your details and we'll redirect you to the official site. Our counsellor will also reach out for free guidance."
        submitLabel="Submit & Visit Website →"
        onSuccess={openOfficialWebsite}
      />

      {/* ── HERO ───────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-0">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-blue-300 mb-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/exams" className="hover:text-white">Exams</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white truncate">{exam.name}</span>
          </nav>

          {/* Main row — name + CTAs */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={cn("text-xs font-semibold px-3 py-1 rounded-full border", TYPE_COLOR[exam.type] ?? "bg-gray-500/20 text-gray-200 border-gray-400/30")}>
                  {exam.type}
                </span>
                <span className="bg-white/15 text-white text-xs px-3 py-1 rounded-full">{exam.category}</span>
                {exam.examMode && <span className="bg-white/10 text-white text-xs px-3 py-1 rounded-full">{exam.examMode}</span>}
                {exam.examFrequency && <span className="bg-white/10 text-white text-xs px-3 py-1 rounded-full">{exam.examFrequency}</span>}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1 leading-tight">
                {exam.name} {exam.cycleYear || admissionYear()}
              </h1>
              {exam.fullName && <p className="text-blue-200 text-sm sm:text-base mb-2">{exam.fullName}</p>}
              {exam.conductedBy && (
                <p className="text-xs text-blue-300 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" /> Conducted by {exam.conductedBy}
                </p>
              )}
            </div>

            {/* CTAs */}
            <div className="hidden sm:flex flex-col gap-2 flex-shrink-0">
              <button onClick={() => setEnquiryOpen(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors">
                Enquire Now
              </button>
              {exam.officialWebsite && (
                <button onClick={() => setWebsiteGateOpen(true)}
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors text-center">
                  Official Website
                </button>
              )}
            </div>
          </div>

          {/* Mobile-only CTAs */}
          <div className="flex sm:hidden gap-2 mb-4">
            <button onClick={() => setEnquiryOpen(true)}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors">
              Enquire Now
            </button>
            {exam.officialWebsite && (
              <button onClick={() => setWebsiteGateOpen(true)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors text-center">
                Official Website
              </button>
            )}
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <StatCard label="Exam Date"     value={examDate || "TBA"}                     icon={Calendar} />
            <StatCard label="Application"   value={appDate  || "TBA"}                     icon={FileText} />
            <StatCard label="Total Marks"   value={exam.totalMarks ? String(exam.totalMarks) : (exam.duration || "—")} icon={Trophy} />
            <StatCard label="Mode"          value={exam.examMode || "—"}                  icon={Globe} />
          </div>

          {/* Tab Bar — responsive across all screens:
              · Mobile / tablet: horizontal scroll with subtle edge-fade hints
              · Desktop (lg+): all 13 tabs fit comfortably with smaller padding
              · Active tab: orange fill chip (always visible, not just bottom border) */}
          <div className="relative border-t border-white/10 -mx-4 sm:mx-0">
            {/* Left + right edge fades — only on small screens where scroll might happen */}
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#0A1628] to-transparent z-10 lg:hidden" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#1E3A5F] to-transparent z-10 lg:hidden" />

            <div className="flex gap-1 overflow-x-auto scrollbar-hide px-4 sm:px-0 py-2 snap-x snap-mandatory lg:snap-none">
              {tabs.map(tab => {
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "snap-start flex-shrink-0 inline-flex items-center gap-1.5",
                      "px-3 sm:px-3.5 lg:px-2.5 xl:px-3 py-2 sm:py-2.5",
                      "text-[13px] lg:text-xs xl:text-sm font-medium rounded-lg transition-all whitespace-nowrap",
                      active
                        ? "bg-orange-500 text-white shadow-sm"
                        : "text-blue-200 hover:text-white hover:bg-white/10"
                    )}
                  >
                    <tab.icon className="w-3.5 h-3.5 lg:hidden xl:inline" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY GRID ──────────────────────────────────────── */}
      <div className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8 items-start">

            {/* MAIN */}
            <div className="lg:col-span-2 space-y-6">

              {/* Every panel is in the HTML (search engines read it); only the chosen one is shown */}
              {tabs.map(({ id }) => {
                const Panel = PANELS[id]
                return (
                  <div key={id} hidden={activeTab !== id} className={activeTab === id ? "space-y-6" : undefined}>
                    <Panel exam={exam} setActiveTab={setActiveTab} />
                  </div>
                )
              })}
            </div>

            {/* SIDEBAR */}
            <StickyAside className="space-y-4 pr-1">

              <UnifiedLeadForm
                mode="inline"
                sourceTag="exam_page"
                title={`Free Counselling for ${exam.name}`}
                subtitle="Get personalised guidance for your exam preparation and college selection."
                submitLabel="Get Free Counselling →"
              />

              {featuredColleges.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3.5 border-b border-gray-100 bg-[#0A1628]">
                    <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
                    <h3 className="text-sm font-extrabold text-white">Featured Colleges</h3>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {featuredColleges.map((c, i) => (
                      <Link key={c.slug} href={collegeHref(c.slug)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50/50 transition-colors group">
                        <span className="text-xs font-extrabold text-gray-400 w-5 shrink-0">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 group-hover:text-orange-600 truncate">{c.name}</p>
                          <p className="text-[11px] text-gray-400">{c.type ?? "College"}{c.naac_grade ? ` · NAAC ${c.naac_grade}` : ""}</p>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 shrink-0" />
                      </Link>
                    ))}
                    <div className="px-4 py-3 bg-gray-50">
                      <Link href="/colleges" className="text-xs font-bold text-orange-600 hover:underline">View All Colleges →</Link>
                    </div>
                  </div>
                </div>
              )}

              {latestBlogs.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                      <span className="text-orange-500">📰</span> Latest Articles
                    </h3>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {latestBlogs.map(a => {
                      const d = a.published_at
                        ? new Date(a.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                        : ""
                      return (
                        <Link key={a.slug} href={`/blog/${a.slug}`}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-orange-50/30 transition-colors group">
                          {a.image_url ? (
                            <Image src={a.image_url} alt={a.title} width={56} height={56}
                              className="w-14 h-14 rounded-lg object-cover shrink-0 bg-gray-100" />
                          ) : (
                            <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-2xl shrink-0">📄</div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-orange-600">{a.title}</p>
                            <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                              <span className="text-orange-500">●</span> {a.category}{d ? ` · ${d}` : ""}
                            </p>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                  <div className="px-4 py-2.5 bg-gray-50">
                    <Link href="/blog" className="text-xs font-bold text-orange-600 hover:underline">View All Articles →</Link>
                  </div>
                </div>
              )}
            </StickyAside>
          </div>
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// SHARED COMPONENTS
// ════════════════════════════════════════════════════════════════
function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="bg-white/10 rounded-xl p-3">
      <div className="flex items-center gap-2 mb-0.5">
        <Icon className="w-3.5 h-3.5 text-orange-400" />
        <p className="text-xs text-blue-300">{label}</p>
      </div>
      <p className="text-sm font-bold text-white line-clamp-1">{value}</p>
    </div>
  )
}

function SectionCard({ title, icon: Icon, children, action }: {
  title: string; icon: any; children: React.ReactNode; action?: React.ReactNode
}) {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
            <Icon className="w-4 h-4 text-orange-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  )
}

function InfoTile({ label, value, color = "gray" }: { label: string; value: string; color?: "blue" | "purple" | "green" | "orange" | "red" | "gray" | "yellow" }) {
  const map: Record<string, string> = {
    blue:   "bg-blue-50 text-blue-700",
    purple: "bg-purple-50 text-purple-700",
    green:  "bg-green-50 text-green-700",
    orange: "bg-orange-50 text-orange-700",
    red:    "bg-red-50 text-red-700",
    gray:   "bg-gray-50 text-gray-700",
    yellow: "bg-yellow-50 text-yellow-700",
  }
  return (
    <div className={`${map[color]} rounded-xl p-3`}>
      <p className="text-xs opacity-80">{label}</p>
      <p className="text-sm font-bold mt-0.5">{value}</p>
    </div>
  )
}

function Empty({ msg }: { msg: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
      <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
      <p className="text-gray-500 text-sm">{msg}</p>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// TABS
// ════════════════════════════════════════════════════════════════

const PANELS: Record<string, React.ComponentType<{ exam: any; setActiveTab: (t: string) => void }>> = {
  overview: OverviewTab, dates: DatesTab, eligibility: EligibilityTab, pattern: PatternTab, syllabus: SyllabusTab,
  result: ResultTab, counselling: CounsellingTab, colleges: CollegesTab, preparation: PreparationTab,
  career: CareerTab, centers: CentersTab, news: NewsTab, faqs: FaqsTab,
}
// ════════════════════════════════════════════════════════════════

function OverviewTab({ exam, setActiveTab }: { exam: any; setActiveTab: (t: string) => void }) {
  return (
    <>
      <SectionCard title={`About ${exam.name}`} icon={BookOpen}>
        {exam.about ? (
          <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line mb-4">{exam.about}</p>
        ) : (
          <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line mb-4">{exam.description || exam.overview}</p>
        )}

        {exam.highlights?.length > 0 && (
          <div className="bg-orange-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-500" /> Key Highlights
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {exam.highlights.map((h: any, i: number) => (
                <div key={i} className="bg-white rounded-lg p-2.5 border border-orange-100">
                  <p className="text-[10px] uppercase text-orange-600 font-semibold">{h.title}</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{h.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Contact & Conducting Body" icon={Award}>
        <table className="w-full text-sm">
          <tbody>
            <TableRow label="Conducted By"      value={exam.conductedBy} />
            <TableRow label="Conducting Body"   value={exam.conductingBody} />
            <TableRow label="Official Website"  value={exam.officialWebsite && <a href={exam.officialWebsite} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline break-all">{exam.officialWebsite}</a>} />
            <TableRow label="Helpline Email"    value={exam.helplineEmail} />
            <TableRow label="Helpline Phone"    value={exam.helplinePhone} />
            <TableRow label="Languages"         value={exam.languages?.join(", ")} />
            <TableRow label="Streams"           value={exam.streams?.join(", ")} />
            <TableRow label="Exam Mode"         value={exam.examMode} />
            <TableRow label="Frequency"         value={exam.examFrequency} />
          </tbody>
        </table>

        {exam.importantDates?.length > 0 && <button onClick={() => setActiveTab("dates")} className="text-xs text-orange-600 font-semibold mt-4 hover:underline flex items-center gap-1">
          View All Important Dates <ChevronRight className="w-3 h-3" />
        </button>}
      </SectionCard>

      {exam.yearWiseStats?.length > 0 && (
        <SectionCard title="Year-Wise Statistics" icon={BarChart3}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y border-gray-200">
                <tr>
                  <Th>Year</Th><Th>Registrations</Th><Th>Appeared</Th><Th>Qualified</Th><Th>Qualifying Score</Th><Th>Top Score</Th>
                </tr>
              </thead>
              <tbody>
                {exam.yearWiseStats.map((s: any, i: number) => (
                  <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50/50"}>
                    <Td bold>{s.year}</Td><Td>{s.registrations}</Td><Td>{s.appeared}</Td><Td>{s.qualified}</Td><Td>{s.qualifyingScore}</Td><Td>{s.topScore}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </>
  )
}

function DatesTab({ exam }: { exam: any }) {
  return (
    <>
      {exam.importantDates?.length > 0 && (
        <SectionCard title={`${exam.name} ${exam.cycleYear || admissionYear()} — Important Dates`} icon={Calendar}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y border-gray-200">
                <tr><Th>Event</Th><Th>Date</Th><Th className="hidden sm:table-cell">Note</Th></tr>
              </thead>
              <tbody>
                {exam.importantDates.map((d: any, i: number) => (
                  <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50/50"}>
                    <Td bold>{d.event}</Td>
                    <Td>{d.date}</Td>
                    <Td className="text-gray-500 text-xs hidden sm:table-cell">{d.note}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {exam.applicationFees?.length > 0 && (
        <SectionCard title="Application Fee" icon={IndianRupee}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {exam.applicationFees.map((f: any, i: number) => (
              <div key={i} className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-4 text-center">
                <p className="text-xs text-gray-600 mb-1">{f.category}</p>
                <p className="text-2xl font-extrabold text-orange-600">₹{f.amount}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3 italic">Fees are non-refundable. Payment via Net Banking / Debit Card / Credit Card / UPI.</p>
        </SectionCard>
      )}

      {exam.documentsRequired?.length > 0 && (
        <SectionCard title="Documents Required for Application" icon={FileText}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {exam.documentsRequired.map((d: string, i: number) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  )
}

function EligibilityTab({ exam }: { exam: any }) {
  if (!exam.eligibility) return <Empty msg="Eligibility details will be updated soon." />
  const e = exam.eligibility
  return (
    <>
      <SectionCard title="Eligibility Criteria" icon={ShieldCheck}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {e.minAge && <InfoTile label="Min Age" value={e.minAge} color="blue" />}
          {e.maxAge && <InfoTile label="Max Age" value={e.maxAge} color="purple" />}
          {e.minPercentage > 0 && <InfoTile label="Min %" value={`${e.minPercentage}%`} color="green" />}
          {e.attempts && <InfoTile label="Attempts" value={e.attempts} color="orange" />}
        </div>

        {e.requiredSubjects?.length > 0 && (
          <div className="mb-5">
            <p className="text-sm font-semibold text-gray-800 mb-2">Required Subjects</p>
            <div className="flex flex-wrap gap-2">
              {e.requiredSubjects.map((s: string, i: number) => (
                <span key={i} className="bg-blue-50 text-blue-700 border border-blue-100 text-xs px-3 py-1.5 rounded-full font-medium">{s}</span>
              ))}
            </div>
          </div>
        )}

        {e.details && (
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs uppercase text-gray-500 font-semibold mb-2">Full Eligibility Details</p>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{e.details}</p>
          </div>
        )}
      </SectionCard>

      {exam.reservation?.length > 0 && (
        <SectionCard title="Reservation Policy" icon={Users}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y border-gray-200">
                <tr><Th>Category</Th><Th>Reservation</Th><Th>Description</Th></tr>
              </thead>
              <tbody>
                {exam.reservation.map((r: any, i: number) => (
                  <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50/50"}>
                    <Td bold>{r.category}</Td><Td>{r.percentage}</Td><Td>{r.description}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </>
  )
}

function PatternTab({ exam }: { exam: any }) {
  return (
    <>
      <SectionCard title="Exam Pattern" icon={Calculator}>
        {exam.patternDescription && (
          <p className="text-sm text-gray-600 mb-5 leading-relaxed bg-blue-50 rounded-xl p-4 border-l-4 border-blue-400">{exam.patternDescription}</p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {exam.duration       && <InfoTile label="Duration"        value={exam.duration} color="blue" />}
          {exam.totalMarks     && <InfoTile label="Total Marks"     value={String(exam.totalMarks)} color="green" />}
          {exam.totalQuestions && <InfoTile label="Total Questions" value={String(exam.totalQuestions)} color="orange" />}
          {exam.negativeMarking&& <InfoTile label="Negative Marking" value={exam.negativeMarking} color="red" />}
        </div>

        {exam.patternSections?.length > 0 && (
          <>
            <h3 className="text-sm font-bold text-gray-900 mb-3">Section-wise Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-y border-gray-200">
                  <tr><Th>Section</Th><Th>Questions</Th><Th>Marks</Th><Th className="hidden sm:table-cell">Time</Th><Th className="hidden sm:table-cell">Negative</Th></tr>
                </thead>
                <tbody>
                  {exam.patternSections.map((p: any, i: number) => (
                    <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50/50"}>
                      <Td bold>{p.section}</Td><Td>{p.questions}</Td><Td>{p.marks}</Td>
                      <Td className="hidden sm:table-cell">{p.time}</Td>
                      <Td className="hidden sm:table-cell">{p.negativeMarking}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-3 mt-5">
          <InfoTile label="Calculator" value={exam.calculatorAllowed ? "Allowed" : "Not Allowed"} color={exam.calculatorAllowed ? "green" : "red"} />
          {exam.applicationMode && <InfoTile label="Application Mode" value={exam.applicationMode} color="gray" />}
        </div>
      </SectionCard>

      {(exam.examDayTips?.length > 0 || exam.allowedItems?.length > 0 || exam.prohibitedItems?.length > 0) && (
        <SectionCard title="Exam Day Guide" icon={AlertCircle}>
          {exam.examDayTips?.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-bold text-gray-900 mb-3">Important Tips</h3>
              <ul className="space-y-2">
                {exam.examDayTips.map((t: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {exam.allowedItems?.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <h4 className="font-bold text-green-800 text-sm mb-2">✓ Allowed</h4>
                <ul className="space-y-1">
                  {exam.allowedItems.map((it: string, i: number) => (
                    <li key={i} className="text-xs text-green-700">• {it}</li>
                  ))}
                </ul>
              </div>
            )}
            {exam.prohibitedItems?.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <h4 className="font-bold text-red-800 text-sm mb-2">✗ Prohibited</h4>
                <ul className="space-y-1">
                  {exam.prohibitedItems.map((it: string, i: number) => (
                    <li key={i} className="text-xs text-red-700">• {it}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </SectionCard>
      )}
    </>
  )
}

function SyllabusTab({ exam }: { exam: any }) {
  if (!exam.syllabusTopics?.length) return <Empty msg="Syllabus will be updated soon." />
  return (
    <SectionCard title={`${exam.name} Syllabus`} icon={Book}>
      <div className="space-y-3">
        {exam.syllabusTopics.map((s: any, i: number) => (
          <details key={i} className="group bg-gray-50 rounded-xl border border-gray-100" open={i === 0}>
            <summary className="flex items-center justify-between cursor-pointer px-4 py-3 font-semibold text-gray-800 text-sm">
              <span className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                {s.subject}
                <span className="text-xs text-gray-400 font-normal">({s.topics?.length ?? 0} topics)</span>
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform" />
            </summary>
            <div className="px-4 pb-4">
              <div className="flex flex-wrap gap-2">
                {s.topics?.map((t: string, j: number) => (
                  <span key={j} className="bg-white text-gray-700 text-xs px-3 py-1.5 rounded-full border border-gray-200 hover:border-orange-300 hover:text-orange-600 transition-colors">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </details>
        ))}
      </div>
      {exam.syllabusNote && (
        <div className="mt-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-xl p-3">
          <p className="text-xs text-blue-800 italic">📌 {exam.syllabusNote}</p>
        </div>
      )}
    </SectionCard>
  )
}

function ResultTab({ exam }: { exam: any }) {
  const r = exam.resultInfo
  return (
    <>
      {r && (
        <SectionCard title="Result & Scorecard" icon={Trophy}>
          <table className="w-full text-sm">
            <tbody>
              <TableRow label="How to Check Result"   value={r.howToCheck} />
              <TableRow label="Scorecard Components"   value={r.scorecard} />
              <TableRow label="Score Validity"         value={r.validity} />
              <TableRow label="Tie-Breaking Policy"   value={r.tieBreaking} />
              <TableRow label="Normalisation"         value={r.normalisation} />
              <TableRow label="Counselling Start"     value={r.counsellingStart} />
            </tbody>
          </table>
        </SectionCard>
      )}

      {exam.previousCutoffs?.length > 0 && (
        <SectionCard title="Previous Year Cutoffs" icon={Target}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y border-gray-200">
                <tr><Th>Year</Th><Th>College</Th><Th>Program</Th><Th>General</Th><Th className="hidden sm:table-cell">OBC</Th><Th className="hidden sm:table-cell">SC</Th><Th className="hidden sm:table-cell">ST</Th></tr>
              </thead>
              <tbody>
                {exam.previousCutoffs.map((c: any, i: number) => (
                  <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50/50"}>
                    <Td>{c.year}</Td><Td bold>{c.college}</Td><Td className="text-xs">{c.program}</Td>
                    <Td>{c.general}</Td>
                    <Td className="hidden sm:table-cell">{c.obc}</Td>
                    <Td className="hidden sm:table-cell">{c.sc}</Td>
                    <Td className="hidden sm:table-cell">{c.st}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </>
  )
}

function CounsellingTab({ exam }: { exam: any }) {
  return (
    <>
      {(exam.counsellingAuthority || exam.counsellingWebsite) && (
        <SectionCard title="Counselling Authority" icon={ListChecks}>
          <table className="w-full text-sm">
            <tbody>
              <TableRow label="Authority"       value={exam.counsellingAuthority} />
              <TableRow label="Website"          value={exam.counsellingWebsite && <a href={exam.counsellingWebsite} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline break-all">{exam.counsellingWebsite}</a>} />
            </tbody>
          </table>
        </SectionCard>
      )}

      {exam.counsellingProcess?.length > 0 && (
        <SectionCard title="Counselling Process" icon={ListChecks}>
          <div className="space-y-3">
            {exam.counsellingProcess.map((s: any, i: number) => (
              <div key={i} className="flex gap-4 bg-gray-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-full bg-orange-500 text-white font-bold flex items-center justify-center text-sm shrink-0">{s.step}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-gray-900 text-sm">{s.title}</h3>
                    {s.duration && <span className="text-xs text-orange-600 font-semibold">{s.duration}</span>}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </>
  )
}

function CollegesTab({ exam }: { exam: any }) {
  if (!exam.acceptingColleges?.length) return <Empty msg="Accepting colleges list will be updated soon." />
  return (
    <SectionCard title="Top Colleges Accepting This Exam" icon={Building2}
      action={exam.totalAcceptingColleges && (
        <span className="text-xs text-gray-500">Total: <span className="font-bold text-gray-900">{exam.totalAcceptingColleges}</span></span>
      )}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {exam.acceptingColleges.map((c: any, i: number) => (
          <Link key={i} href={c.slug ? collegeHref(c.slug) : "/colleges"}
            className="flex items-start gap-3 bg-gray-50 hover:bg-orange-50 border border-gray-100 hover:border-orange-200 rounded-xl p-3 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-orange-500 font-bold text-sm shrink-0">{i + 1}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 group-hover:text-orange-600 truncate">{c.name}</p>
              {c.cutoff && <p className="text-xs text-gray-500 mt-0.5">Cutoff: {c.cutoff}</p>}
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-orange-500" />
          </Link>
        ))}
      </div>
    </SectionCard>
  )
}

function PreparationTab({ exam }: { exam: any }) {
  return (
    <>
      {exam.preparationTimeline?.length > 0 && (
        <SectionCard title="Recommended Preparation Timeline" icon={Calendar}>
          <div className="space-y-4">
            {exam.preparationTimeline.map((t: any, i: number) => (
              <div key={i} className="border-l-4 border-orange-400 pl-4 pb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="font-bold text-gray-900 text-sm">{t.phase} <span className="text-gray-400 font-normal text-xs">({t.weeks})</span></h3>
                  {t.hoursPerDay && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">{t.hoursPerDay} hrs/day</span>}
                </div>
                <p className="text-sm text-gray-600 mb-2">{t.focus}</p>
                {t.tips?.length > 0 && (
                  <ul className="space-y-1">
                    {t.tips.map((tip: string, j: number) => (
                      <li key={j} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <span className="text-orange-400">▸</span> {tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {exam.preparationTips?.length > 0 && (
        <SectionCard title="Preparation Tips" icon={Lightbulb}>
          <ul className="space-y-2">
            {exam.preparationTips.map((t: string, i: number) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {exam.bestBooks?.length > 0 && (
        <SectionCard title="Recommended Books" icon={Book}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {exam.bestBooks.map((b: string, i: number) => (
              <div key={i} className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3">
                <span className="text-lg">📚</span>
                <span className="text-sm text-blue-800 font-medium">{b}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {exam.topCoachings?.length > 0 && (
        <SectionCard title="Top Coaching Institutes" icon={GraduationCap}>
          <div className="flex flex-wrap gap-2">
            {exam.topCoachings.map((c: string, i: number) => (
              <span key={i} className="bg-purple-50 text-purple-700 border border-purple-200 text-sm px-4 py-2 rounded-full font-medium">{c}</span>
            ))}
          </div>
        </SectionCard>
      )}
    </>
  )
}

function CareerTab({ exam }: { exam: any }) {
  const c = exam.careerProspects
  if (!c) return <Empty msg="Career information will be updated soon." />
  return (
    <SectionCard title="Career Scope After Qualifying" icon={Briefcase}>
      {c.description && <p className="text-sm text-gray-600 mb-5 leading-relaxed">{c.description}</p>}

      {c.avgStartingSalary && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 mb-5">
          <p className="text-xs uppercase text-green-700 font-semibold">Average Starting Salary</p>
          <p className="text-2xl font-extrabold text-green-700 mt-1">{c.avgStartingSalary}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {c.jobRoles?.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-blue-500" /> Career Roles
            </h3>
            <ul className="space-y-1.5">
              {c.jobRoles.map((j: string, i: number) => (
                <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />{j}
                </li>
              ))}
            </ul>
          </div>
        )}

        {c.higherStudies?.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-purple-500" /> Higher Studies
            </h3>
            <ul className="space-y-1.5">
              {c.higherStudies.map((h: string, i: number) => (
                <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />{h}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {c.topRecruiters?.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-orange-500" /> Top Recruiters
          </h3>
          <div className="flex flex-wrap gap-2">
            {c.topRecruiters.map((r: string, i: number) => (
              <span key={i} className="bg-orange-50 text-orange-700 border border-orange-200 text-xs px-3 py-1.5 rounded-full">{r}</span>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  )
}

function CentersTab({ exam }: { exam: any }) {
  if (!exam.examCenters?.length) return <Empty msg="Exam centers list will be updated closer to the exam date." />
  return (
    <SectionCard title="Exam Centers / Cities" icon={MapPin}
      action={exam.totalExamCities && (
        <span className="text-xs text-gray-500">Total: <span className="font-bold text-gray-900">{exam.totalExamCities}</span></span>
      )}>
      <div className="flex flex-wrap gap-2">
        {exam.examCenters.map((c: string, i: number) => (
          <span key={i} className="bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-full border border-gray-200 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-700 transition-colors">
            <MapPin className="w-3 h-3 inline mr-1 text-orange-500" />{c}
          </span>
        ))}
      </div>
    </SectionCard>
  )
}

function NewsTab({ exam }: { exam: any }) {
  if (!exam.newsUpdates?.length) return <Empty msg="No news updates yet." />
  const cardCls = "group flex items-start gap-3 border-l-4 border-orange-400 bg-orange-50/30 rounded-r-xl p-3"
  return (
    <SectionCard title="Latest News & Updates" icon={Newspaper}>
      <div className="space-y-3">
        {exam.newsUpdates.map((n: any, i: number) => {
          const inner = (
            <>
              <div className="shrink-0 w-12 h-12 rounded-lg bg-white border border-orange-200 flex flex-col items-center justify-center">
                <Newspaper className="w-4 h-4 text-orange-500" />
                {n.tag && <span className="text-[9px] uppercase font-bold text-orange-600">{n.tag}</span>}
              </div>
              <div className="flex-1 min-w-0">
                {n.date && <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">{n.date}</p>}
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{n.title}</h3>
                {n.link && (
                  <span className="text-xs text-orange-600 mt-1 inline-flex items-center gap-1 font-semibold">
                    Read full news <ExternalLink className="w-3 h-3" />
                  </span>
                )}
              </div>
            </>
          )
          // When a link is present the entire card becomes clickable and opens the source.
          return n.link ? (
            <a key={i} href={n.link} target="_blank" rel="noopener noreferrer"
              className={cn(cardCls, "hover:bg-orange-50 hover:border-orange-500 transition-colors cursor-pointer")}>
              {inner}
            </a>
          ) : (
            <div key={i} className={cardCls}>{inner}</div>
          )
        })}
      </div>
    </SectionCard>
  )
}

function FaqsTab({ exam }: { exam: any }) {
  if (!exam.faqs?.length) return <Empty msg="FAQs will be added soon." />
  return (
    <SectionCard title="Frequently Asked Questions" icon={AlertCircle}>
      <div className="space-y-3">
        {exam.faqs.map((f: any, i: number) => (
          <details key={i} className="group border border-gray-200 rounded-xl">
            <summary className="flex items-center justify-between cursor-pointer p-4 text-gray-800 font-medium text-sm hover:bg-gray-50 rounded-xl">
              {f.question}
              <ChevronRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform" />
            </summary>
            <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{f.answer}</p>
          </details>
        ))}
      </div>
    </SectionCard>
  )
}

// ════════════════════════════════════════════════════════════════
// Tiny table helpers
// ════════════════════════════════════════════════════════════════
function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn("text-left px-3 py-2.5 font-semibold text-gray-700", className)}>{children}</th>
}
function Td({ children, bold, className }: { children: React.ReactNode; bold?: boolean; className?: string }) {
  return <td className={cn("px-3 py-2.5", bold ? "text-gray-900 font-medium" : "text-gray-700", className)}>{children}</td>
}
function TableRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null
  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="py-2.5 px-3 text-xs text-gray-500 w-1/3">{label}</td>
      <td className="py-2.5 px-3 text-sm text-gray-800 font-medium">{value}</td>
    </tr>
  )
}
