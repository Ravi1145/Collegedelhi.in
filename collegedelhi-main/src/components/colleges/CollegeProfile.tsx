"use client"
import { admissionYear } from "@/lib/text"
import { collegeHref } from "@/lib/collegeLink"
import { useState, useEffect } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  MapPin, Phone, Mail, Globe, Award, TrendingUp, Users, BookOpen,
  Star, ChevronRight, MessageSquare, Building2, CheckCircle2,
  GraduationCap, Landmark, Wifi, Home, Trophy, ChevronDown, ChevronUp,
  IndianRupee, Percent, Calendar, BarChart2, Layers, Briefcase
} from "lucide-react"
import { College } from "@/types"
import type { CollegeDetails } from "@/lib/db"
import { formatCurrency, formatFeesRange, getNaacColor, getTypeColor, cn } from "@/lib/utils"
import EnquiryForm from "@/components/leads/EnquiryForm"
import CounsellingBooking from "@/components/leads/CounsellingBooking"
import CompareButton from "@/components/ui/CompareButton"
import StickyAside from "@/components/ui/StickyAside"
import ReviewSection from "@/components/colleges/ReviewSection"
import FacultyCards from "@/components/colleges/FacultyCards"
import GalleryGrid from "@/components/colleges/GalleryGrid"
import NewsFeed from "@/components/colleges/NewsFeed"

// recharts is heavy (~100KB) and both charts sit behind tab clicks — load on demand only.
const PlacementCharts = dynamic(() => import("@/components/colleges/PlacementCharts"), { ssr: false })
const ROICalculatorEmbed = dynamic(() => import("@/components/colleges/ROICalculatorEmbed"), { ssr: false })
import SimilarColleges from "@/components/colleges/SimilarColleges"
import FeesComparison from "@/components/colleges/FeesComparison"
import AskQuestion from "@/components/colleges/AskQuestion"
import WhatsNew from "@/components/colleges/WhatsNew"
import TabInfoSections from "@/components/colleges/TabInfoSections"
import CollegeFinderTool from "@/components/tools/CollegeFinderTool"
import CollegePredictorTool from "@/components/tools/CollegePredictorTool"
import PlacementFinderTool from "@/components/tools/PlacementFinderTool"
import TopRankedFinderTool from "@/components/tools/TopRankedFinderTool"
import CourseFinderTool from "@/components/tools/CourseFinderTool"
import CollegeTypeFinderTool from "@/components/tools/CollegeTypeFinderTool"
// import HostelCollegeFinderTool from "@/components/tools/HostelCollegeFinderTool" // temporarily disabled
import NaacFinderTool from "@/components/tools/NaacFinderTool"

// Standard documents typically required for admission (shown when college has none set)
const DOCS = [
  "10th & 12th mark sheets and passing certificates",
  "Entrance exam scorecard / admit card",
  "Transfer Certificate (TC) & Migration Certificate",
  "Category / caste certificate (if applicable)",
  "Domicile / nationality certificate",
  "Passport-size photographs",
  "Valid photo ID (Aadhaar / PAN / Passport)",
  "Income certificate (for scholarships / fee waivers)",
]
// Same-origin proxy to the Express backend (app/api/backend): no CORS, NCR filtering applies.
const BACKEND_API_URL = "/api/backend"

// Inline base64 covers are huge; only use real URLs or small data URIs.
function usableCover(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined
  if (value.startsWith("data:") && value.length > 20_000) return undefined
  return value
}

// Real exam-specific listing pages don't all follow a predictable slug pattern
// (e.g. "JEE Main" -> /jee-colleges-delhi, not /jee-main-colleges-delhi), and some
// exams (AILET, GATE, etc.) have no dedicated page at all — map known exams to
// their real page rather than guessing a slug that may 404.
const EXAM_PAGE_MAP: Record<string, string> = {
  "jee main": "/jee-colleges-delhi",
  "jee": "/jee-colleges-delhi",
  "jee advanced": "/jee-colleges-delhi",
  "neet": "/neet-colleges-delhi",
  "neet ug": "/neet-colleges-delhi",
  "cuet": "/cuet-colleges-delhi",
  "cuet ug": "/cuet-colleges-delhi",
  "cat": "/cat-colleges-delhi",
  "xat": "/xat-colleges-delhi-ncr",
  "mat": "/mat-colleges-delhi",
  "cet": "/cet-colleges-delhi",
  "ipu cet": "/cet-colleges-delhi",
}
const examPageHref = (exam: string) => EXAM_PAGE_MAP[exam.trim().toLowerCase()]

// Same problem for college "type" (e.g. "Central University", "Deemed (Institute
// of Eminence)") — most types have no dedicated listing page, and the ones that
// exist don't follow a predictable slug either.
const TYPE_PAGE_MAP: Record<string, string> = {
  "government": "/government-colleges-delhi",
}
const typePageHref = (type: string) => TYPE_PAGE_MAP[type.trim().toLowerCase()]


interface CollegeProfileProps {
  college: College
  details?: CollegeDetails
}

const TABS = [
  { id: "overview",    label: "Overview" },
  { id: "courses",     label: "Courses & Fees" },
  { id: "admissions",  label: "Admissions" },
  { id: "placements",  label: "Placements" },
  { id: "cutoffs",     label: "Cutoffs" },
  { id: "rankings",    label: "Rankings" },
  { id: "scholarships",label: "Scholarships" },
  { id: "facilities",  label: "Facilities" },
  { id: "faculty",     label: "Faculty" },
  { id: "gallery",     label: "Gallery" },
  { id: "news",        label: "News" },
  { id: "alumni",      label: "Alumni" },
  { id: "reviews",     label: "Reviews" },
  { id: "faqs",        label: "FAQs" },
]

function SectionCard({ id, title, icon: Icon, children }: { id?: string; title: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <div id={id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden scroll-mt-28">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-50">
        {Icon && <Icon className="w-4 h-4 text-orange-500 flex-shrink-0" />}
        <h2 className="font-bold text-gray-900 text-base">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function TableRow({ label, value, highlight }: { label: string; value: React.ReactNode; highlight?: boolean }) {
  return (
    <tr className={cn("border-b border-gray-50 last:border-0", highlight && "bg-orange-50/50")}>
      <td className="py-3 pr-4 text-sm text-gray-500 font-medium w-2/5">{label}</td>
      <td className="py-3 text-sm text-gray-900 font-semibold">{value}</td>
    </tr>
  )
}

function StatBox({ label, value, accent = "blue" }: { label: string; value: string | number; accent?: "blue" | "green" | "purple" | "orange" }) {
  const cls: Record<string, string> = {
    blue:   "bg-blue-50 text-blue-700",
    green:  "bg-green-50 text-green-700",
    purple: "bg-purple-50 text-purple-700",
    orange: "bg-orange-50 text-orange-700",
  }
  return (
    <div className={`rounded-xl p-3 ${cls[accent]}`}>
      <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">{label}</p>
      <p className="text-lg font-extrabold mt-0.5">{value}</p>
    </div>
  )
}

// Parse composite cutoff strings into readable parts.
//   "NATA: 80+ marks / MAH AR CAT: 70+ percentile"
//     → [{ exam: "NATA", value: "80+ marks" }, { exam: "MAH AR CAT", value: "70+ percentile" }]
//   "B.Arch: 55%+ + CET Score" → [{ exam: "B.Arch", value: "55%+ + CET Score" }]
type CutoffPart = { exam?: string; value: string }
function parseCutoffValue(raw?: string): CutoffPart[] {
  if (!raw) return []
  const trimmed = String(raw).trim()
  if (!trimmed || trimmed === "—") return []
  return trimmed.split(/\s*\/\s*/).map(seg => {
    const m = seg.match(/^([A-Za-z][A-Za-z0-9 .\-]*?):\s*(.+)$/)
    if (m) return { exam: m[1].trim(), value: m[2].trim() }
    return { value: seg.trim() }
  }).filter(p => p.value)
}

function CutoffCell({ raw, tone }: { raw?: string; tone: string }) {
  const parts = parseCutoffValue(raw)
  if (!parts.length) return <span className="text-gray-300">—</span>
  return (
    <div className="space-y-1 text-left">
      {parts.map((p, i) => (
        <div key={i} className={`text-[11px] leading-snug rounded-md border px-2 py-1 ${tone}`}>
          {p.exam && <span className="block text-[9px] font-bold uppercase tracking-wider opacity-70">{p.exam}</span>}
          <span className="font-semibold whitespace-normal break-words">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function CollegeProfile({ college, details }: CollegeProfileProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const openOfficialWebsite = () => {
    if (!college.website) return
    window.open(college.website, "_blank", "noopener,noreferrer")
  }
  const [backendCourses, setBackendCourses] = useState<any[]>([])
  const [featuredColleges, setFeaturedColleges] = useState<any[]>([])
  const [latestBlogs, setLatestBlogs] = useState<any[]>([])
  // Real, dated news about this college (Google News via our backend, cached
  // there for 6h). Empty is normal for smaller colleges — What's New tops the
  // grid up with blog posts.
  const collegeNews: any[] = []

  // Featured colleges + latest blogs for sidebar
  useEffect(() => {
    fetch(`${BACKEND_API_URL}/colleges?featured=true&limit=6`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          const filtered = (d.data || []).filter((c: any) => c.slug !== college.slug).slice(0, 5)
          setFeaturedColleges(filtered)
        }
      })
      .catch(() => {})
    // 8 rather than 4: the sidebar still shows 4, but What's New may need up to
    // 8 blog cards when a college has little or no news coverage.
    fetch(`${BACKEND_API_URL}/blogs?limit=8`)
      .then(r => r.json())
      .then(d => { if (d.success) setLatestBlogs(d.data || []) })
      .catch(() => {})
    fetch(`${BACKEND_API_URL}/courses/college/${college.slug}`)
      .then(r => r.json())
      .then(d => { if (d.success) setBackendCourses(d.data || []) })
      .catch(() => {})
  }, [college.slug])

  // Lead prompt (College Pune opens its form on arrival; here it waits). Once per visitor, after about
  // 25 seconds or half-way down the page, never straight after a click from search: Google penalises
  // pop-ups that cover content right after arrival, mostly on mobile.
  useEffect(() => {
    const KEY = "cd_college_prompt_v1"
    try { if (localStorage.getItem(KEY)) return } catch { /* storage blocked: still prompt once per page view */ }
    let fired = false
    const open = () => {
      if (fired) return
      fired = true
      try { localStorage.setItem(KEY, "1") } catch { /* ignore */ }
      setEnquiryOpen(true)
    }
    const timer = setTimeout(open, 25000)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && window.scrollY / max > 0.5) open()
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => { clearTimeout(timer); window.removeEventListener("scroll", onScroll) }
  }, [])

  // Full overview content - rendered on the Overview tab and again below
  // every other tab's own content, so each menu shows the complete overview.
  // Overview shows every section; each other tab shows only its related
  // sections. Reviews (read + write) render on every tab.
  const tabShows = (tabs: string[]) => activeTab === "overview" || tabs.includes(activeTab)

  // Admin-entered count wins; otherwise fall back to however many course rows exist.
  const coursesCount = college.courses_count || details?.courses_fees?.length || 0

  const overviewContent = (
    <>
                {/* What's New — card grid of blogs + news (overview) */}
                {tabShows([]) && (
                  <WhatsNew news={details?.news} liveNews={collegeNews} blogs={latestBlogs} collegeName={college.shortName} />
                )}

                {tabShows([]) && (<>
                {/* About */}
                <SectionCard title={`About ${college.name}`} icon={BookOpen}>
                  <p className="text-gray-600 leading-relaxed text-sm mb-4">{college.description}</p>
                  {college.history && (
                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-900 text-sm mb-2">History &amp; Background</h3>
                      <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">{college.history}</p>
                    </div>
                  )}
                  {college.highlights.length > 0 && (
                    <div className="bg-orange-50 rounded-xl p-4">
                      <h3 className="font-semibold text-gray-900 text-sm mb-3">Key Highlights</h3>
                      <ul className="space-y-2">
                        {college.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                            <CheckCircle2 className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {details?.accreditations?.length ? (
                    <div className="mt-4 bg-emerald-50 rounded-xl p-4">
                      <h3 className="font-semibold text-gray-900 text-sm mb-3">Accreditations &amp; Approvals</h3>
                      <div className="flex flex-wrap gap-2">
                        {details.accreditations.map((a, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5 bg-white border border-emerald-200 rounded-lg px-3 py-1.5 text-sm text-gray-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span className="font-semibold text-gray-900">{a.body}</span>
                            {a.grade ? <span>{a.grade}</span> : null}
                            {a.valid_till ? <span className="text-xs text-gray-500">till {a.valid_till}</span> : null}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </SectionCard>

                </>)}
                {tabShows(["news"]) && (<>
                {/* News & Announcements */}
                {details?.news?.length ? (
                  <div id="sec-news" className="scroll-mt-28">
                    <SectionCard title={`Latest News & Updates — ${college.shortName}`} icon={MessageSquare}>
                      <NewsFeed news={details.news} />
                    </SectionCard>
                  </div>
                ) : null}

                </>)}
                {tabShows([]) && (<>
                {/* Highlights Table */}
                <SectionCard title={`${college.shortName} Highlights`} icon={Layers}>
                  <table className="w-full">
                    <tbody>
                      {college.established ? <TableRow label="Established" value={college.established} /> : null}
                      <TableRow label="Type" value={college.type} />
                      <TableRow label="Location" value={college.address} />
                      <TableRow label="Affiliation" value={college.affiliation} />
                      {college.naac && <TableRow label="NAAC Grade" value={<span className="font-bold text-blue-700">NAAC {college.naac}</span>} highlight />}
                      {college.nirfRank && <TableRow label="NIRF Rank" value={`#${college.nirfRank}`} highlight />}
                      {details?.campus_area && <TableRow label="Campus Area" value={details.campus_area} />}
                      {details?.total_students && <TableRow label="Total Students" value={details.total_students.toLocaleString()} />}
                      {details?.faculty_count && <TableRow label="Faculty" value={details.faculty_count.toLocaleString()} />}
                      {details?.student_faculty_ratio && <TableRow label="Student:Faculty Ratio" value={details.student_faculty_ratio} />}
                      <TableRow label="Courses Offered" value={college.courses.join(", ")} />
                      <TableRow label="Entrance Exams" value={college.entranceExams.join(", ")} />
                      <TableRow label="Hostel" value={college.hostel ? "Available" : "Not Available"} />
                      {college.website && <TableRow label="Official Website" value={<a href={college.website} target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline text-xs">{college.website}</a>} />}
                    </tbody>
                  </table>
                </SectionCard>

                </>)}
                {tabShows(["courses"]) && (<>
                {/* Specializations */}
                {college.specializations.length > 0 && (
                  <SectionCard title="Specializations Offered" icon={GraduationCap}>
                    <div className="flex flex-wrap gap-2">
                      {college.specializations.map(s => (
                        <span key={s} className="bg-blue-50 text-blue-700 text-xs px-3 py-1.5 rounded-full border border-blue-100 font-medium">{s}</span>
                      ))}
                    </div>
                  </SectionCard>
                )}

                </>)}
                {tabShows(["placements"]) && (<>
                {/* Top Recruiters */}
                {college.topRecruiters.length > 0 && (
                  <SectionCard title="Top Recruiters" icon={Trophy}>
                    <div className="flex flex-wrap gap-2">
                      {college.topRecruiters.map(r => (
                        <span key={r} className="bg-gray-50 border border-gray-200 text-gray-700 text-sm px-3 py-1.5 rounded-lg">{r}</span>
                      ))}
                    </div>
                  </SectionCard>
                )}

                </>)}
                {tabShows(["admissions", "courses"]) && (<>
                {/* Entrance Exams */}
                {college.entranceExams.length > 0 && (
                  <SectionCard title="Entrance Exams Accepted" icon={GraduationCap}>
                    <div className="flex flex-wrap gap-2">
                      {college.entranceExams.map(e => (
                        <Link key={e} href="/exams" className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">{e}</Link>
                      ))}
                    </div>
                  </SectionCard>
                )}

                </>)}
                {tabShows([]) && (<>
                {/* GEO Content Block — AI-readable direct answers */}
                <section className="geo-content bg-blue-50 rounded-2xl border border-blue-100 p-6 text-sm text-gray-700 leading-relaxed space-y-3">
                  <h2 className="font-bold text-gray-900 text-base">
                    {college.name} — Key Facts for {admissionYear()}
                  </h2>
                  <p>
                    <strong>{college.name}</strong> ({college.shortName}) is a {college.type.toLowerCase()} college
                    located in {college.location}{college.established ? `, established in ${college.established}` : ''}.
                    {college.naac && ` It holds NAAC ${college.naac} accreditation`}
                    {college.nirfRank ? ` and is ranked #${college.nirfRank} in NIRF 2025.` : '.'}
                  </p>
                  {(college.feesRange.max > 0 || college.avgPlacement > 0 || college.highestPlacement > 0) && (
                    <p>
                      {college.feesRange.max > 0 && (
                        <>
                          <strong>Fees:</strong> Annual fees at {college.shortName} range from{' '}
                          ₹{(college.feesRange.min / 100000).toFixed(1)}L to ₹{(college.feesRange.max / 100000).toFixed(1)}L per year
                          depending on the program.{' '}
                        </>
                      )}
                      {college.avgPlacement > 0 && (
                        <>
                          <strong>Placements:</strong> The average placement package is ₹{(college.avgPlacement / 100000).toFixed(1)} LPA.{' '}
                        </>
                      )}
                      {college.highestPlacement > 0 && <>The highest package is ₹{(college.highestPlacement / 100000).toFixed(1)} LPA.</>}
                    </p>
                  )}
                  {college.entranceExams.length > 0 && (
                    <p>
                      <strong>Admission:</strong> {college.shortName} accepts{' '}
                      {college.entranceExams.join(', ')} for admission.
                      Candidates must score the required cutoff in these exams to be eligible.
                    </p>
                  )}
                  {college.topRecruiters.length > 0 && (
                    <p>
                      <strong>Top Recruiters:</strong>{' '}
                      {college.topRecruiters.slice(0, 6).join(', ')}{college.topRecruiters.length > 6 ? ' and more.' : '.'}
                    </p>
                  )}
                  {college.hostel && (
                    <p>
                      <strong>Hostel:</strong> {college.shortName} offers on-campus hostel facility for boys and girls.
                    </p>
                  )}
                  <p className="text-xs text-gray-400 pt-1">
                    Source: collegedelhi.in · Data verified April 2026
                  </p>
                </section>

                </>)}
                {tabShows(["courses"]) && (<>
                {/* Backend courses — linked via topColleges */}
                {backendCourses.length > 0 && (
                  <SectionCard title="Courses Available at This College" icon={GraduationCap}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {backendCourses.map((c: any) => (
                        <Link key={c._id} href={`/courses/${c.slug}`}
                          className="group border border-gray-100 rounded-xl p-4 hover:border-orange-300 hover:bg-red-50/30 transition-all">
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">{c.level}</span>
                            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-orange-600 transition-colors" />
                          </div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-orange-700 transition-colors">{c.name}</p>
                          {c.fullName && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{c.fullName}</p>}
                          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                            {c.duration && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{c.duration}</span>}
                            {c.fees?.min > 0 && <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" />{c.fees.min >= 100000 ? `${(c.fees.min/100000).toFixed(1)}L` : `${(c.fees.min/1000).toFixed(0)}K`}+</span>}
                            {c.avgSalary?.min > 0 && <span className="flex items-center gap-1 text-green-600"><TrendingUp className="w-3 h-3" />{(c.avgSalary.min/100000).toFixed(1)} LPA+</span>}
                          </div>
                          {c.entranceExams?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {c.entranceExams.slice(0, 3).map((e: string, i: number) => (
                                <span key={i} className="bg-gray-100 text-gray-600 text-[10px] px-1.5 py-0.5 rounded">{e}</span>
                              ))}
                            </div>
                          )}
                        </Link>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <Link href="/courses" className="text-sm text-orange-700 hover:text-orange-800 font-medium flex items-center gap-1">
                        View All Courses <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </SectionCard>
                )}
                {/* Courses & Fees inside Overview */}
                {details?.courses_fees?.length ? (
                  <SectionCard id="sec-courses" title="Courses & Fees" icon={IndianRupee}>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Program</th>
                            <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Duration</th>
                            <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Eligibility</th>
                            <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Fees</th>
                          </tr>
                        </thead>
                        <tbody>
                          {details.courses_fees.slice(0, 6).map((c, i) => {
                            // Course-detail chips — only the ones this course actually has,
                            // shown under the programme name so the table stays narrow.
                            const chips = [
                              c.course_level && { label: c.course_level, tone: "bg-purple-50 text-purple-700" },
                              c.mode_of_study && { label: c.mode_of_study, tone: "bg-blue-50 text-blue-700" },
                              c.exam && { label: c.exam, tone: "bg-green-50 text-green-700" },
                              c.seat_breakup && { label: `${c.seat_breakup} seats`, tone: "bg-gray-100 text-gray-600" },
                              c.median_salary ? { label: `Median ${formatCurrency(c.median_salary)}`, tone: "bg-orange-50 text-orange-700" } : null,
                              c.type_of_university && { label: c.type_of_university, tone: "bg-gray-100 text-gray-600" },
                            ].filter(Boolean) as { label: string; tone: string }[]
                            return (
                              <tr key={i} className="border-t border-gray-100">
                                <td className="py-2 px-3 font-semibold text-gray-900">
                                  {c.program || "—"}
                                  {chips.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {chips.map((ch, ci) => (
                                        <span key={ci} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${ch.tone}`}>{ch.label}</span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2 px-3 text-gray-600 align-top">{c.duration || "—"}</td>
                                <td className="py-2 px-3 text-gray-600 text-xs align-top">{c.eligibility || "—"}</td>
                                <td className="py-2 px-3 text-right font-bold text-gray-900 align-top">{c.total_fees ? formatCurrency(c.total_fees) : "—"}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                    {details.courses_fees.length > 6 && (
                      <button onClick={() => setActiveTab("courses")} className="text-xs text-orange-600 font-semibold mt-3 hover:underline flex items-center gap-1">
                        See all {details.courses_fees.length} courses <ChevronRight size={12} />
                      </button>
                    )}
                  </SectionCard>
                ) : null}

                </>)}
                {tabShows(["courses"]) && (<>
                {/* ROI & Break-even calculator (embedded tool) */}
                <SectionCard title="ROI & Break-even Calculator" icon={BarChart2}>
                  {college.feesRange.max > 0 && college.avgPlacement > 0 && <ROICalculatorEmbed feesMin={college.feesRange.min} feesMax={college.feesRange.max} avgPackage={college.avgPlacement} />}
                </SectionCard>
                {/* Fees comparison with similar colleges */}
                <SectionCard title={`Fees Comparison — Similar ${college.stream} Colleges`} icon={IndianRupee}>
                  <FeesComparison current={college} />
                </SectionCard>
                {/* Tool — Course Finder (course-related, blue) */}
                <CourseFinderTool defaultStream={college.stream} embedded accent="blue" />
                </>)}

                {/* Tool — College Finder (overview, orange) */}
                {tabShows([]) && <CollegeFinderTool defaultStream={college.stream} embedded accent="orange" />}

                {tabShows(["admissions"]) && (<>
                {/* Admission Process */}
                {details?.admission_process?.length ? (
                  <SectionCard id="sec-admissions" title={`Admission Process ${admissionYear()}`} icon={CheckCircle2}>
                    <div className="space-y-3">
                      {details.admission_process.map((step, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex-shrink-0 w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {step.step}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{step.title}</p>
                            <p className="text-xs text-gray-600 mt-0.5">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                ) : null}

                </>)}
                {tabShows(["placements"]) && (<>
                {/* Placement Highlights */}
                {((details as any)?.placement_stats?.length || college.avgPlacement > 0 || college.highestPlacement > 0) && (
                  <SectionCard id="sec-placements" title="Placement Highlights" icon={Trophy}>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      {college.avgPlacement > 0 && <StatBox label="Avg Package" value={`₹${(college.avgPlacement / 100000).toFixed(1)} LPA`} accent="green" />}
                      {/* Median is a more honest figure than the average — show
                          it right beside it whenever the admin has entered one. */}
                      {college.median_placement ? (
                        <StatBox label="Median Package" value={`₹${(college.median_placement / 100000).toFixed(1)} LPA`} accent="green" />
                      ) : null}
                      {college.highestPlacement > 0 && <StatBox label="Highest" value={`₹${(college.highestPlacement / 100000).toFixed(1)} LPA`} accent="green" />}
                      {(details as any)?.placement_stats?.[0]?.placed_percent && (
                        <StatBox label="Placement %" value={`${(details as any).placement_stats[0].placed_percent}%`} accent="blue" />
                      )}
                      {(details as any)?.placement_stats?.[0]?.companies && (
                        <StatBox label="Companies" value={`${(details as any).placement_stats[0].companies}+`} accent="purple" />
                      )}
                    </div>
                    {(details as any)?.placement_stats?.length ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Program</th>
                              <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Avg</th>
                              <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Highest</th>
                              <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">% Placed</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(details as any).placement_stats.map((p: any, i: number) => (
                              <tr key={i} className="border-t border-gray-100">
                                <td className="py-2 px-3 font-semibold text-gray-900">{p.program}</td>
                                <td className="py-2 px-3 text-right text-green-700 font-bold">₹{(p.avg_package / 100000).toFixed(1)} LPA</td>
                                <td className="py-2 px-3 text-right text-gray-700">₹{(p.highest_package / 100000).toFixed(1)} LPA</td>
                                <td className="py-2 px-3 text-right text-blue-700 font-semibold">{p.placed_percent}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}

                    {/* Placement charts — bars by programme + sector split */}
                    <div className="mt-5 pt-5 border-t border-gray-100">
                      <PlacementCharts details={details} avgPlacement={college.avgPlacement} highestPlacement={college.highestPlacement} />
                    </div>
                  </SectionCard>
                )}

                {/* Internships */}
                {college.internship && (
                  <SectionCard title="Internships & Industry Exposure" icon={Briefcase}>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{college.internship}</p>
                  </SectionCard>
                )}

                {/* Tool — Best Placement Colleges (green) */}
                <PlacementFinderTool defaultStream={college.stream} embedded accent="green" />
                </>)}
                {tabShows(["admissions"]) && (<>
                {/* Documents Required */}
                <SectionCard title="Documents Required" icon={CheckCircle2}>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {DOCS.map(d => (
                      <li key={d} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />{d}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-gray-400 mt-3">Typical documents — verify exact requirements with the college.</p>
                </SectionCard>
                {/* Ask a Question */}
                <SectionCard title={`Ask a Question about ${college.shortName}`} icon={MessageSquare}>
                  <AskQuestion collegeName={college.name} collegeSlug={college.slug} />
                </SectionCard>
                {/* Tools — College Predictor (rose) + Govt/Private Finder (teal) */}
                <CollegePredictorTool defaultStream={college.stream} embedded accent="rose" />
                <CollegeTypeFinderTool defaultStream={college.stream} embedded accent="teal" />
                </>)}

                {tabShows(["facilities"]) && (<>
                {/* How to Reach */}
                <SectionCard title="How to Reach" icon={MapPin}>
                  <p className="text-sm text-gray-700 mb-3">{college.address || college.location}</p>
                  {/* Admin-entered directions when available, else generic Delhi defaults. */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs font-semibold text-gray-800 mb-1">✈️ By Air</p><p className="text-xs text-gray-500">{college.how_to_reach?.by_air || "Nearest: Indira Gandhi International Airport (DEL)"}</p></div>
                    <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs font-semibold text-gray-800 mb-1">🚆 By Train</p><p className="text-xs text-gray-500">{college.how_to_reach?.by_train || "Nearest: New Delhi / Old Delhi Railway Station, Delhi Metro"}</p></div>
                    <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs font-semibold text-gray-800 mb-1">🚌 By Road</p><p className="text-xs text-gray-500">{college.how_to_reach?.by_road || "Connected via Delhi Metro, DTC buses & cabs"}</p></div>
                  </div>
                  <a href={`https://www.google.com/maps/search/${encodeURIComponent(college.name + " " + college.location)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-orange-600 font-semibold hover:text-orange-700">
                    View on Google Maps <ChevronRight className="w-4 h-4" />
                  </a>
                </SectionCard>
                </>)}

                {tabShows(["cutoffs"]) && (<>
                {/* Cutoffs */}
                {details?.cutoffs?.length ? (
                  <SectionCard id="sec-cutoffs" title="Previous Year Cutoffs" icon={Percent}>
                    {/* Card grid — works on all sizes, much clearer for text-heavy cutoffs */}
                    <div className="space-y-4">
                      {details.cutoffs.slice(0, 5).map((c, i) => {
                        const categories: { label: string; raw?: string; tone: string }[] = [
                          { label: "General", raw: c.general, tone: "bg-orange-50 text-orange-800 border-orange-200" },
                          { label: "OBC",     raw: c.obc,     tone: "bg-blue-50 text-blue-800 border-blue-200" },
                          { label: "EWS",     raw: c.ews,     tone: "bg-purple-50 text-purple-800 border-purple-200" },
                          { label: "SC",      raw: c.sc,      tone: "bg-green-50 text-green-800 border-green-200" },
                          { label: "ST",      raw: c.st,      tone: "bg-pink-50 text-pink-800 border-pink-200" },
                        ]
                        // Sectional percentiles (CAT-style). Empty for exams that
                        // publish a single figure per category.
                        const sections = [
                          { label: "Overall", value: c.overall_percent },
                          { label: "QA",      value: c.qa_percent },
                          { label: "DILR",    value: c.dilr_percent },
                          { label: "VARC",    value: c.varc_percent },
                        ].filter((s): s is { label: string; value: string } => Boolean(s.value))
                        return (
                          <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                            {/* Header strip */}
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                              <div className="flex items-center gap-2 min-w-0">
                                <p className="font-bold text-gray-900 text-sm leading-tight truncate">{c.program}</p>
                                {c.exam && (
                                  <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                                    {c.exam}
                                  </span>
                                )}
                              </div>
                              {c.year && (
                                <span className="text-[10px] font-bold bg-gray-900 text-white px-2 py-0.5 rounded-full">{c.year}</span>
                              )}
                            </div>

                            {/* Category grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-3">
                              {categories.map(cat => (
                                <div key={cat.label} className="border border-gray-100 rounded-lg p-2">
                                  <p className={`text-[10px] font-extrabold uppercase tracking-wider mb-1.5 px-1.5 py-0.5 rounded inline-block ${cat.tone.replace(/border-\S+/, "")}`}>
                                    {cat.label}
                                  </p>
                                  <CutoffCell raw={cat.raw} tone={cat.tone} />
                                </div>
                              ))}
                            </div>

                            {/* Section-wise percentiles — only for sectional exams like CAT */}
                            {sections.length > 0 && (
                              <div className="px-3 pb-3">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-1.5">
                                  Section-wise{c.category ? ` — ${c.category}` : ""}
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {sections.map(s => (
                                    <div key={s.label} className="border border-gray-100 rounded-lg p-2 bg-gray-50/60">
                                      <p className="text-[10px] font-bold text-gray-500 uppercase mb-0.5">{s.label}</p>
                                      <p className="text-sm font-extrabold text-gray-900">{s.value}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>

                    {/* Legend + view-all */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-50">
                      <p className="text-[11px] text-gray-400">
                        Cutoffs shown are closing scores/percentiles for the latest available year. Lower is generally better.
                      </p>
                      {details.cutoffs.length > 5 && (
                        <button onClick={() => setActiveTab("cutoffs")} className="text-xs text-orange-600 font-semibold hover:underline flex items-center gap-1 shrink-0">
                          See all {details.cutoffs.length} cutoffs <ChevronRight size={12} />
                        </button>
                      )}
                    </div>
                  </SectionCard>
                ) : null}

                </>)}
                {tabShows(["rankings"]) && (<>
                {/* Rankings */}
                {details?.rankings?.length ? (
                  <SectionCard id="sec-rankings" title="Rankings & Recognition" icon={Trophy}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {details.rankings.map((r, i) => (
                        <div key={i} className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-xl p-3">
                          <p className="text-xs text-gray-500 font-semibold uppercase">{r.agency} · {r.year}</p>
                          <p className="text-xl font-extrabold text-amber-700 mt-1">#{r.rank}</p>
                          <p className="text-xs text-gray-600 mt-0.5">{r.category}</p>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                ) : null}

                {/* Tools — Top Ranked (purple) + NAAC Accredited (indigo) */}
                <TopRankedFinderTool defaultStream={college.stream} embedded accent="purple" />
                <NaacFinderTool defaultStream={college.stream} embedded accent="indigo" />
                </>)}
                {tabShows(["scholarships"]) && (<>
                {/* Scholarships */}
                {details?.scholarships?.length ? (
                  <SectionCard id="sec-scholarships" title="Scholarships Available" icon={IndianRupee}>
                    <div className="space-y-2">
                      {details.scholarships.slice(0, 4).map((s, i) => (
                        <div key={i} className="border border-gray-100 rounded-xl p-3 hover:border-orange-200">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="font-semibold text-gray-900 text-sm">{s.name}</p>
                            <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded shrink-0">{s.amount}</span>
                          </div>
                          <p className="text-xs text-gray-600">{s.eligibility}</p>
                          {s.provider && <p className="text-[10px] text-gray-400 mt-1">By: {s.provider}</p>}
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                ) : null}

                </>)}
                {tabShows(["facilities"]) && (<>
                {/* Facilities */}
                {details?.facilities?.length ? (
                  <SectionCard id="sec-facilities" title="Campus Facilities" icon={Layers}>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {details.facilities.map((f, i) => (
                        <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50">
                          <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-gray-900">{f.name}</p>
                            {f.description && <p className="text-[10px] text-gray-500 mt-0.5">{f.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                ) : null}

                {/* Tool — Colleges with Hostel (amber) — temporarily disabled */}
                {/* <HostelCollegeFinderTool defaultStream={college.stream} embedded accent="amber" /> */}
                </>)}
                {tabShows(["gallery"]) && (<>
                {/* Gallery */}
                {details?.gallery?.length ? (
                  <div id="sec-gallery" className="scroll-mt-28">
                    <SectionCard title={`Campus Gallery — ${college.shortName}`} icon={Building2}>
                      <GalleryGrid gallery={details.gallery} collegeName={college.name} />
                    </SectionCard>
                  </div>
                ) : null}

                </>)}
                {tabShows(["faculty"]) && (<>
                {/* Faculty */}
                {details?.faculty?.length ? (
                  <div id="sec-faculty" className="scroll-mt-28">
                    <SectionCard title={`Faculty at ${college.shortName}`} icon={Users}>
                      <FacultyCards faculty={details.faculty} collegeName={college.name} />
                    </SectionCard>
                  </div>
                ) : null}

                </>)}
                {tabShows(["alumni"]) && (<>
                {/* Alumni */}
                <div id="sec-alumni" className="scroll-mt-28">
                  {details?.alumni?.length ? (
                    <SectionCard title="Notable Alumni" icon={Users}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {details.alumni.map((a, i) => (
                          <div key={i} className="flex items-center gap-3 border border-gray-100 rounded-xl p-4">
                            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-orange-600 font-bold text-sm">{a.name.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{a.name}</p>
                              <p className="text-xs text-gray-500">{a.designation}</p>
                              {a.batch && <p className="text-xs text-gray-400">Batch {a.batch}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </SectionCard>
                  ) : college.topRecruiters.length > 0 ? (
                    <SectionCard title="Where Alumni Work" icon={Users}>
                      <p className="text-sm text-gray-600 mb-3">Graduates from {college.name} have been recruited by:</p>
                      <div className="flex flex-wrap gap-2">
                        {college.topRecruiters.map(r => (
                          <span key={r} className="bg-white border border-gray-200 text-sm text-gray-700 px-3 py-1.5 rounded-lg">{r}</span>
                        ))}
                      </div>
                    </SectionCard>
                  ) : null}
                </div>

                </>)}
                {tabShows([]) && (<>
                {/* VS / quick compare */}
                <SectionCard title={`Compare ${college.shortName} vs Other Colleges`} icon={BarChart2}>
                  <p className="text-sm text-gray-600 mb-3">See how {college.shortName} stacks up against other colleges side-by-side — fees, placements, rankings &amp; more.</p>
                  <Link href="/compare" className="inline-flex items-center gap-2 bg-[#0A1628] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
                    Start a comparison <ChevronRight className="w-4 h-4" />
                  </Link>
                </SectionCard>
                {/* Similar / alternate colleges */}
                <SectionCard title={`Similar ${college.stream} Colleges`} icon={GraduationCap}>
                  <SimilarColleges mode="stream" value={college.stream} currentSlug={college.slug} title={`View all ${college.stream} colleges`} />
                </SectionCard>
                {/* Top colleges by location */}
                <SectionCard title="Top Colleges in Delhi" icon={MapPin}>
                  <SimilarColleges mode="city" value="Delhi" currentSlug={college.slug} title="Explore colleges by location" />
                </SectionCard>
                </>)}

                {tabShows(["faqs"]) && (<>
                {/* FAQs */}
                {details?.faqs?.length ? (
                  <SectionCard id="sec-faqs" title="Frequently Asked Questions" icon={BookOpen}>
                    <div className="space-y-2">
                      {details.faqs.slice(0, 4).map((f, i) => (
                        <details key={i} className="group border border-gray-100 rounded-xl">
                          <summary className="flex items-center justify-between cursor-pointer p-3 text-gray-800 font-semibold text-sm">
                            <span>{f.q}</span>
                            <ChevronRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform shrink-0" />
                          </summary>
                          <p className="px-3 pb-3 text-xs text-gray-600 leading-relaxed">{f.a}</p>
                        </details>
                      ))}
                    </div>
                    {details.faqs.length > 4 && (
                      <button onClick={() => setActiveTab("faqs")} className="text-xs text-orange-600 font-semibold mt-3 hover:underline flex items-center gap-1">
                        See all FAQs <ChevronRight size={12} />
                      </button>
                    )}
                  </SectionCard>
                ) : null}
                </>)}
                {/* Extra per-tab info sections (tables + bullet points) */}
                <TabInfoSections tab={activeTab} college={college} details={details} />

                {/* Reviews — shown on every tab (read + write) */}
                <div id="sec-reviews" className="scroll-mt-28">
                  <ReviewSection
                    collegeSlug={college.slug}
                    collegeName={college.name}
                    staticReviews={
                      (college as unknown as { reviews?: { id: number; studentName: string; course: string; year: string; rating: number; title: string; body: string; pros: string[]; cons: string[] }[] }).reviews ?? []
                    }
                    staticRating={college.reviewCount > 0 ? college.rating : 0}
                  />
                </div>

              </>
  )

  return (
    <div>
      <EnquiryForm
        collegeName={college.name}
        collegeSlug={college.slug}
        courses={college.courses}
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />

      {/* ── Hero Header ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-0">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-blue-300 mb-5">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/colleges" className="hover:text-white transition-colors">Colleges</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">{college.shortName}</span>
          </nav>

          <div className="flex items-start gap-5 mb-5">
            {/* Logo */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white flex-shrink-0 flex items-center justify-center shadow-lg overflow-hidden border border-white/20">
              {college.logo_base64 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={college.logo_base64}
                  alt={`${college.shortName} logo`}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <span className="text-gray-700 font-extrabold text-xs sm:text-sm leading-tight text-center px-1">
                  {college.shortName}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-3xl font-extrabold mb-1 leading-tight">{college.name}</h1>
              <div className="flex items-center gap-1.5 text-blue-300 text-sm mb-3">
                <MapPin className="w-3.5 h-3.5" />
                <span>{college.address}</span>
              </div>
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {college.naac && (
                  <span className={cn("text-xs px-2.5 py-1 rounded-full font-bold", getNaacColor(college.naac))}>
                    NAAC {college.naac}
                  </span>
                )}
                <span className={cn("text-xs px-2.5 py-1 rounded-full", getTypeColor(college.type))}>
                  {college.type}
                </span>
                {college.established > 0 && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-blue-200">
                    Estd. {college.established}
                  </span>
                )}
                {college.nirfRank && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-orange-500 text-white font-bold">
                    NIRF #{college.nirfRank}
                  </span>
                )}
                {college.courses.length > 0 && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-blue-200">
                    {college.courses.length} Courses
                  </span>
                )}
                {college.hostel && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/20 text-green-300">
                    Hostel Available
                  </span>
                )}
              </div>
            </div>

            {/* CTA buttons - desktop */}
            <div className="hidden sm:flex flex-col gap-2 flex-shrink-0">
              {college.apply_url ? (
                <a href={college.apply_url} target="_blank" rel="noopener noreferrer"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors text-center">
                  Apply Now
                </a>
              ) : (
                <button
                  onClick={() => setEnquiryOpen(true)}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
                >
                  Enquire Now
                </button>
              )}
              {college.website && (
                <button
                  onClick={() => openOfficialWebsite()}
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors text-center"
                >
                  Official Website
                </button>
              )}
              {college.brochure_url && (
                <a href={college.brochure_url} target="_blank" rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors text-center">
                  Download Brochure
                </a>
              )}
            </div>
          </div>

          {/* Mobile-only CTAs */}
          <div className="flex sm:hidden flex-wrap gap-2 mb-4">
            {college.apply_url ? (
              <a href={college.apply_url} target="_blank" rel="noopener noreferrer"
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors text-center">
                Apply Now
              </a>
            ) : (
              <button onClick={() => setEnquiryOpen(true)}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors">
                Enquire Now
              </button>
            )}
            {college.website && (
              <button onClick={() => openOfficialWebsite()}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors text-center">
                Official Website
              </button>
            )}
            {college.brochure_url && (
              <a href={college.brochure_url} target="_blank" rel="noopener noreferrer"
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors text-center">
                Brochure
              </a>
            )}
          </div>

          {/* Quick Stats Bar — always exactly 4 tiles so it stays a single row.
              Course count already shows as a chip above, and Median Package now
              lives in the Placements tab, so nothing is lost by capping here. */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {[
              { label: "Annual Fees", value: formatFeesRange(college.feesRange.min, college.feesRange.max), icon: IndianRupee },
              { label: "Avg Package", value: formatCurrency(college.avgPlacement), icon: TrendingUp },
              { label: "Highest Package", value: formatCurrency(college.highestPlacement), icon: Award },
              ...(college.reviewCount > 0 ? [{ label: "Rating", value: `${college.rating}/5 ⭐`, icon: Star }] : []),
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white/10 rounded-xl p-3">
                <p className="text-xs text-blue-300 mb-0.5">{label}</p>
                <p className="text-sm font-bold text-white">{value}</p>
              </div>
            ))}
          </div>

          {/* Tab Bar */}
          <div className="flex gap-0 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  // Each tab now renders its own related sections — scroll the
                  // content area up so the new content starts from the top.
                  document.getElementById("college-tab-content")?.scrollIntoView({ behavior: "smooth", block: "start" })
                }}
                className={cn(
                  "flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === tab.id
                    ? "border-orange-400 text-orange-400"
                    : "border-transparent text-blue-300 hover:text-white"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────────── */}
      <div id="college-tab-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">

            {/* ── OVERVIEW TAB ── */}
            {/* Every menu shows the same complete overview content */}
            {overviewContent}

          </div>

          {/* ── Sticky Sidebar ─────────────────────────────────── */}
          <StickyAside className="space-y-5 pr-1">
            {/* Two admin-managed banner slots stacked above Quick Info. Each
                slot holds any number of images and runs them as a slider;
                an empty slot renders nothing rather than a blank card. */}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-4">Quick Info</h3>
              <table className="w-full">
                <tbody>
                  {college.naac && <TableRow label="NAAC Grade" value={<span className="font-bold text-blue-700">NAAC {college.naac}</span>} />}
                  {college.nirfRank && <TableRow label="NIRF Rank" value={`#${college.nirfRank}`} />}
                  <TableRow label="Type" value={college.type} />
                  {college.established ? <TableRow label="Established" value={college.established} /> : null}
                  <TableRow label="Annual Fees" value={formatFeesRange(college.feesRange.min, college.feesRange.max)} />
                  <TableRow label="Avg Package" value={formatCurrency(college.avgPlacement)} />
                  {details?.total_students && <TableRow label="Students" value={details.total_students.toLocaleString()} />}
                </tbody>
              </table>

              <div className="mt-5 space-y-2.5">
                <button
                  onClick={() => setEnquiryOpen(true)}
                  className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  Enquire Now — Free
                </button>
                {college.website && (
                  <button
                    onClick={() => openOfficialWebsite()}
                    className="flex items-center justify-center gap-2 w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors text-sm"
                  >
                    <Globe className="w-4 h-4" />
                    Official Website
                  </button>
                )}
                <CompareButton collegeSlug={college.slug} collegeName={college.shortName} />
              </div>

              {(college.phone || college.email) && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                  {college.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>{college.phone}</span>
                    </div>
                  )}
                  {college.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <span className="truncate">{college.email}</span>
                    </div>
                  )}
                </div>
              )}

              {/* CTA Card */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
                  <h3 className="font-bold mb-1 text-sm">Free Admission Counseling</h3>
                  <p className="text-orange-100 text-xs mb-3">
                    {college.stream === "Engineering"
                      ? `JEE Main / JoSAA guidance for ${college.shortName ?? college.name}. 100% free.`
                      : college.stream === "Medical"
                      ? `NEET counselling for ${college.shortName ?? college.name}. 100% free.`
                      : college.stream === "MBA"
                      ? `CAT / CMAT / XAT guidance for ${college.shortName ?? college.name}. 100% free.`
                      : college.stream === "Law"
                      ? `CLAT / AILET guidance for ${college.shortName ?? college.name}. 100% free.`
                      : college.stream === "Architecture"
                      ? `NATA / JEE Paper 2 guidance for ${college.shortName ?? college.name}. 100% free.`
                      : `Get expert guidance for ${college.shortName ?? college.name} admissions. 100% free.`}
                  </p>
                  <Link href="/counselling" className="block text-center bg-white text-orange-600 font-bold text-sm rounded-xl py-2.5 hover:bg-orange-50 transition-colors">
                    Book Free Session
                  </Link>
                </div>
              </div>
            </div>

            {/* ── Featured Colleges (dynamic) ─────────────── */}
            {featuredColleges.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="bg-[#0A1628] px-4 py-3 flex items-center gap-2">
                  <Trophy size={15} className="text-orange-400" />
                  <h3 className="text-sm font-extrabold text-white">Top Featured Colleges</h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {featuredColleges.map((c: any, i: number) => (
                    <Link key={c.slug} href={collegeHref(c.slug)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50/40 transition-colors group">
                      <span className="text-xs font-extrabold text-gray-400 w-5 shrink-0">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate">
                          {c.name}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {c.type ?? "College"}{c.naac_grade ? ` · NAAC ${c.naac_grade}` : ""}{c.nirf_rank ? ` · NIRF #${c.nirf_rank}` : ""}
                        </p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 shrink-0 transition-colors" />
                    </Link>
                  ))}
                </div>
                <Link href="/colleges" className="block text-center px-4 py-2.5 bg-gray-50 text-xs font-bold text-orange-600 hover:underline">
                  View All Colleges →
                </Link>
              </div>
            )}

            {/* ── Latest Blogs (dynamic) ────────────────── */}
            {latestBlogs.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
                  <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                    <BookOpen size={15} className="text-orange-500" /> Latest from Blog
                  </h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {latestBlogs.slice(0, 4).map((b: any) => {
                    const d = b.publishedAt || b.createdAt
                    const dateStr = d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""
                    return (
                      <Link key={b.slug} href={`/blog/${b.slug}`}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-orange-50/30 transition-colors group">
                        {usableCover(b.coverImage) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={usableCover(b.coverImage)!} alt={b.title} width={56} height={56} loading="lazy"
                            className="w-14 h-14 rounded-lg object-cover shrink-0 bg-gray-100" />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center shrink-0">
                            <BookOpen size={20} className="text-orange-600" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-orange-600 transition-colors">
                            {b.title}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                            <span className="text-orange-500">●</span>
                            {b.category}{dateStr ? ` · ${dateStr}` : ""}
                          </p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
                <Link href="/blog" className="block text-center px-4 py-2.5 bg-gray-50 text-xs font-bold text-orange-600 hover:underline">
                  Read All Articles →
                </Link>
              </div>
            )}
          </StickyAside>
        </div>
      </div>

      {/* Related Searches */}
      <section className="border-t bg-white py-10 px-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Related Searches</h2>
          <div className="flex flex-wrap gap-2">
            {([
              { label: `Best ${college.stream} colleges in Delhi`, href: `/colleges?stream=${encodeURIComponent(college.stream)}` },
              typePageHref(college.type) ? { label: `${college.type} colleges in Delhi`, href: typePageHref(college.type)! } : null,
              { label: "Colleges with Best Placements in Delhi", href: "/top-placement-colleges-delhi" },
              { label: "NAAC A+ Colleges in Delhi", href: "/naac-a-plus-colleges-delhi" },
              { label: `Compare ${college.shortName}`, href: "/compare" },
              { label: "Free Admission Counselling", href: "/counselling" },
              college.entranceExams[0] && examPageHref(college.entranceExams[0])
                ? { label: `${college.entranceExams[0]} Colleges in Delhi`, href: examPageHref(college.entranceExams[0])! }
                : null,
              { label: "Low Fee Colleges in Delhi", href: "/low-fee-colleges-delhi" },
            ].filter(Boolean) as { label: string; href: string }[]).map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 hover:border-gray-300 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CounsellingBooking />
    </div>
  )
}
