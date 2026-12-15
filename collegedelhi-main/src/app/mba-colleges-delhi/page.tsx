import Link from "next/link"
import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import { generateFAQSchema, generateBreadcrumbSchema, generateCourseSchema, generateArticleSchema } from "@/lib/seo"
import TopicalHub from "@/components/seo/TopicalHub"
import ReviewedByline from "@/components/seo/ReviewedByline"
import DeepGuide from "@/components/seo/DeepGuide"
import ContentTrust, { type Source } from "@/components/seo/ContentTrust"
import { mbaGuide } from "@/data/deepGuides"
import { CheckCircle, TrendingUp, Award, BookOpen, Star } from "lucide-react"
import StreamCollegesTable from "@/components/colleges/StreamCollegesTable"
import { SITE_URL } from "@/lib/site"

// Every figure below comes from the college's own 2026-27 admission, fee or placement page, or from
// the data the college submitted to NIRF. The per-college guides in src/content/colleges hold the
// full detail and the source links; update both together.
const LAST_CHECKED = "2026-12-15"
const YEAR = admissionYear()

export const generateMetadata = staticMetadata({
  title: `MBA Colleges in Delhi NCR ${YEAR}: Fees, NIRF Rank & Placements`,
  absoluteTitle: true,
  description: `Top MBA colleges in Delhi NCR for ${YEAR} admission: FMS, MDI, IIFT, IMT, IMI, FORE, Great Lakes, Jaipuria and more. Official fees (₹2.8L–₹26.6L), NIRF 2025 ranks and placement data.`,
  path: "/mba-colleges-delhi",
  keywords: [
    "mba colleges in delhi",
    "best mba colleges in delhi",
    "top mba colleges in delhi",
    `mba colleges in delhi ${YEAR}`,
    "mba colleges in delhi ncr",
    "top 10 mba colleges in delhi",
    "list of mba colleges in delhi",
    "mba colleges in delhi with good placement",
    "mba colleges in delhi fees structure",
    "mba college ranking in delhi",
    "mba colleges in delhi government",
    "pgdm colleges delhi",
  ],
})
export const revalidate = 300

type Row = { name: string; slug: string; nirf: string; fee: string; placement: string; exams: string }

// Ordered by NIRF 2025 Management rank; FMS Delhi did not take part in NIRF 2025.
const colleges: Row[] = [
  { name: "MDI Gurgaon", slug: "mdi-gurgaon-management-development-institute", nirf: "9", fee: "₹26.55L (PGDM 2027-29)", placement: "Avg ₹29.5L, median ₹29.0L (2024-26)", exams: "CAT (GMAT for PGDM-IB)" },
  { name: "IIFT Delhi", slug: "indian-institute-of-foreign-trade-delhi", nirf: "17", fee: "Not published openly", placement: "Avg ₹31.3L (2023-25)", exams: "CAT" },
  { name: "IMT Ghaziabad", slug: "institute-of-management-technology-ghaziabad", nirf: "30", fee: "About ₹23L incl. hostel (provisional)", placement: "Avg ₹17.64L, median ₹16.5L (2026)", exams: "CAT, XAT, GMAT" },
  { name: "IMI New Delhi", slug: "international-management-institute-new-delhi", nirf: "40", fee: "₹24.03L (PGDM 2027-29)", placement: "Median ₹16.61L (2024-25, NIRF data)", exams: "CAT, XAT, GMAT" },
  { name: "Jaipuria Institute of Management, Noida", slug: "jaipuria-institute-of-management-noida", nirf: "41", fee: "₹16.5L (PGDM)", placement: "Median ₹8.85L (2023-24, NIRF data)", exams: "CAT, XAT, CMAT, MAT, GMAT" },
  { name: "Great Lakes Gurgaon", slug: "great-lakes-institute-of-management-gurgaon", nirf: "50", fee: "₹13.35L (₹19.82L with hostel)", placement: "Avg ₹12.1L (class of 2026)", exams: "CAT, XAT, GMAT" },
  { name: "FORE School of Management", slug: "fore-school-of-management-new-delhi", nirf: "59", fee: "₹23.24L (PGDM)", placement: "Avg ₹16.52L, median ₹16.2L (2024-26)", exams: "CAT, XAT, GMAT" },
  { name: "BIMTECH Greater Noida", slug: "bimtech-greater-noida", nirf: "61", fee: "₹14L tuition (PGDM)", placement: "Avg ₹11.1L, median ₹10.5L (2022-24)", exams: "CAT, XAT, GMAT, CMAT" },
  { name: "JIMS Rohini", slug: "jims-rohini", nirf: "90", fee: "₹10.75L (PGDM 2026-28)", placement: "Median ₹9.83L (2024-25, NIRF data)", exams: "CAT, XAT, CMAT, GMAT, MAT" },
  { name: "LBSIM Delhi", slug: "lal-bahadur-shastri-institute-of-management-delhi", nirf: "101–125 band", fee: "See LBSIM fee PDF", placement: "Median ₹12.05L (2023-24, NIRF data)", exams: "CAT, XAT, GMAT" },
  { name: "FMS Delhi (University of Delhi)", slug: "faculty-of-management-studies-delhi", nirf: "Did not take part in 2025", fee: "About ₹2.8L (MBA, 2 years)", placement: "Avg ₹32.27L, median ₹29.59L (2024-26)", exams: "CAT only" },
]

const sources: Source[] = [
  { label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" },
  { label: "FMS Delhi: final placement report 2024-26", url: "https://fms-images.b-cdn.net/placement-reports/final-placement-report-2024-2026-037ccc9f-c300-4a1a-90ed-83e66858c7f2.pdf" },
  { label: "MDI Gurgaon: PGDM admissions 2027-29", url: "https://www.mdi.ac.in" },
  { label: "IIFT: admissions", url: "https://www.iift.ac.in" },
  { label: "IMI New Delhi: PGDM admission", url: "https://www.imi.edu/delhi/pgdm-admission" },
  { label: "Great Lakes Gurgaon: PGDM financials", url: "https://www.greatlakes.edu.in/gurgaon/pgdm/fees" },
  { label: "JIMS Rohini: PGDM", url: "https://www.jimsrohini.org/pgdm.aspx" },
  { label: "CAT 2026 official website", url: "https://iimcat.ac.in" },
  { label: "XAT 2027 bulletin", url: "https://xatonline.in/assets/pdf/xat-bulletin-2027.pdf" },
]

const faqs = [
  { question: `Which is the best MBA college in Delhi NCR for ${YEAR}?`, answer: "By NIRF 2025 Management rank, MDI Gurgaon (9th) is the highest-ranked business school in Delhi NCR, followed by IIFT Delhi (17th). FMS Delhi did not take part in NIRF 2025, but it reported the highest average CTC in Delhi NCR for 2024-26 (₹32.27 lakh) at a fee of about ₹2.8 lakh, so it is usually the first choice for candidates with a very high CAT score." },
  { question: "What is the fee for MBA in Delhi?", answer: "Fees range from about ₹2.8 lakh at FMS Delhi to ₹26.55 lakh at MDI Gurgaon for the 2027-29 batch. Other published fees: IMI New Delhi ₹24.03 lakh, FORE ₹23.24 lakh, IMT Ghaziabad about ₹23 lakh including hostel, Jaipuria Noida ₹16.5 lakh, BIMTECH ₹14 lakh tuition, Great Lakes Gurgaon ₹13.35 lakh and JIMS Rohini ₹10.75 lakh. IIFT does not publish its fee openly." },
  { question: "Which Delhi MBA college has the best placements?", answer: "FMS Delhi reported an average CTC of ₹32.27 lakh and a median of ₹29.59 lakh for 2024-26. IIFT reported an average of ₹31.3 lakh for 2023-25, and MDI Gurgaon an average of ₹29.5 lakh and median of ₹29.0 lakh for 2024-26. Compare medians where you can, because a few high offers can lift an average." },
  { question: "Which MBA colleges in Delhi NCR accept XAT?", answer: "IMT Ghaziabad, IMI New Delhi, FORE, Great Lakes Gurgaon, BIMTECH, Jaipuria Noida, JIMS Rohini and LBSIM all accept XAT 2027. FMS Delhi, MDI Gurgaon and IIFT admit through CAT." },
  { question: "Which MBA colleges in Delhi NCR accept CMAT or MAT?", answer: "Jaipuria Noida and JIMS Rohini accept both CMAT and MAT. BIMTECH accepts CMAT, and MAT for some programmes. FMS, MDI, IIFT, IMI, FORE, IMT Ghaziabad, Great Lakes and LBSIM do not accept CMAT or MAT for their main programmes." },
  { question: `When is CAT for ${YEAR} MBA admission?`, answer: `CAT 2026, the exam used for ${YEAR} admissions, was held on 29 November 2026. The IIMs say results are likely in the first week of January 2027. XAT 2027 is on 3 January 2027 and CMAT 2027 on 11 February 2027.` },
  { question: "Is FMS Delhi better than MDI Gurgaon?", answer: "On cost, yes: FMS charges about ₹2.8 lakh for two years against ₹26.55 lakh at MDI. Their 2024-26 placement figures are close (FMS average ₹32.27 lakh, median ₹29.59 lakh; MDI average ₹29.5 lakh, median ₹29.0 lakh). MDI is ranked 9th in NIRF 2025 and has a residential campus, while FMS did not take part in NIRF 2025. Both admit through CAT." },
  { question: "What percentile do I need for MBA colleges in Delhi?", answer: "Most Delhi NCR schools do not publish a percentile cutoff, because they combine the test score with academics, work experience, diversity and interviews. MDI Gurgaon's 2024-26 batch had an average CAT percentile of 96. Percentile 'cutoffs' on other websites are estimates; use each college's published selection weightage instead." },
]

const breadcrumbs = [
  { name: "Home", url: "/" },
  { name: "Colleges", url: "/colleges" },
  { name: "MBA colleges in Delhi", url: "/mba-colleges-delhi" },
]

const exams = [
  { exam: "CAT 2026", date: "29 November 2026 (held)", colleges: "FMS Delhi, MDI Gurgaon, IIFT, IMT Ghaziabad, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria, JIMS" },
  { exam: "XAT 2027", date: "3 January 2027", colleges: "IMT Ghaziabad, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria, JIMS" },
  { exam: "CMAT 2027", date: "11 February 2027", colleges: "Jaipuria Noida, BIMTECH, JIMS Rohini" },
  { exam: "MAT", date: "Several sessions a year", colleges: "Jaipuria Noida, JIMS Rohini, BIMTECH (some programmes)" },
  { exam: "GMAT", date: "Year-round", colleges: "IMT Ghaziabad, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria, JIMS; MDI for PGDM-IB only" },
]

export default function MBACollegesDelhiPage() {
  const faqSchema = generateFAQSchema(faqs)
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs)
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `MBA colleges in Delhi NCR ${YEAR}`,
    description: "MBA and PGDM schools in Delhi NCR, ordered by NIRF 2025 Management rank, with official fees and placement data",
    numberOfItems: colleges.length,
    itemListElement: colleges.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `${SITE_URL}${collegeHref(c.slug)}`,
    })),
  }

  const courseSchema = generateCourseSchema({
    name: "Master of Business Administration (MBA) in Delhi",
    description: "Two-year MBA and PGDM programmes offered by business schools in Delhi NCR, including FMS Delhi, MDI Gurgaon, IIFT, IMI and FORE.",
    provider: "CollegeDelhi.in",
    duration: "P2Y",
    url: "/mba-colleges-delhi",
    fees: { min: 280000, max: 2655310 },
  })

  const articleSchema = generateArticleSchema({
    title: `MBA Colleges in Delhi NCR ${YEAR}`,
    description: "MBA colleges in Delhi NCR compared by NIRF 2025 rank, official fees and placement data.",
    author: "CollegeDelhi Editorial Team",
    datePublished: "2026-01-01",
    dateModified: LAST_CHECKED,
    url: "/mba-colleges-delhi",
    category: "MBA",
  })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <main className="bg-white min-h-screen">
        {/* Breadcrumb */}
        <nav className="bg-gray-50 border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
              <li><Link href="/" className="hover:text-red-700">Home</Link></li>
              <li>/</li>
              <li><Link href="/colleges" className="hover:text-red-700">Colleges</Link></li>
              <li>/</li>
              <li className="text-gray-900 font-medium">MBA colleges in Delhi</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] text-white py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-600/30 text-red-300 text-sm font-medium px-4 py-2 rounded-full mb-4">
                <Award className="w-4 h-4" />
                Updated for {YEAR} admissions
              </div>
              <ReviewedByline lastUpdated="December 2026" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
                MBA colleges in Delhi NCR {YEAR}
              </h1>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                Compare Delhi NCR business schools by NIRF 2025 rank, official fees (about ₹2.8 lakh to ₹26.6 lakh) and the placement figures each school publishes.
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-1 text-green-400"><CheckCircle className="w-4 h-4" /> NIRF 2025 ranks</span>
                <span className="flex items-center gap-1 text-green-400"><CheckCircle className="w-4 h-4" /> Fees from college websites</span>
                <span className="flex items-center gap-1 text-green-400"><CheckCircle className="w-4 h-4" /> Sources listed</span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick answer */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-green-50 border-l-4 border-green-500 rounded-xl p-5 sm:p-6">
            <h2 className="text-lg font-bold text-green-800 mb-2">Quick answer: best MBA colleges in Delhi NCR</h2>
            <p className="text-green-900 text-sm leading-relaxed">
              <strong>MDI Gurgaon</strong> is the highest-ranked business school in Delhi NCR (NIRF 2025 Management rank 9), followed by <strong>IIFT Delhi</strong> (17), <strong>IMT Ghaziabad</strong> (30) and <strong>IMI New Delhi</strong> (40).{" "}
              <strong>FMS Delhi</strong> did not take part in NIRF 2025, but it reported the highest average CTC in the region for 2024-26 (₹32.27 lakh) at a fee of about ₹2.8 lakh. FMS, MDI and IIFT admit through CAT; most other schools also accept XAT and GMAT, and Jaipuria Noida, BIMTECH and JIMS Rohini accept CMAT.
            </p>
          </div>
        </section>

        {/* Top 3 cards */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Top MBA colleges in Delhi NCR at a glance</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { badge: "Best value", tag: "Not in NIRF 2025", name: "FMS Delhi (Faculty of Management Studies)", avg: "₹32.27L avg, ₹29.59L median (2024-26)", fee: "About ₹2.8L for 2 years", exam: "CAT only", href: "/colleges/faculty-of-management-studies-delhi", tone: "red" },
              { badge: "Highest NIRF rank", tag: "NIRF 2025: 9", name: "MDI Gurgaon (Management Development Institute)", avg: "₹29.5L avg, ₹29.0L median (2024-26)", fee: "₹26.55L (2027-29)", exam: "CAT (GMAT for PGDM-IB)", href: "/colleges/mdi-gurgaon-management-development-institute", tone: "blue" },
              { badge: "International business", tag: "NIRF 2025: 17", name: "IIFT Delhi (Indian Institute of Foreign Trade)", avg: "₹31.3L avg (2023-25)", fee: "Not published openly", exam: "CAT", href: "/colleges/indian-institute-of-foreign-trade-delhi", tone: "green" },
            ].map((c) => (
              <div key={c.name} className={`border rounded-2xl p-5 ${c.tone === "red" ? "border-2 border-red-200 bg-red-50" : "border-gray-200 bg-white"}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-white text-xs font-bold px-3 py-1 rounded-full ${c.tone === "red" ? "bg-red-600" : c.tone === "blue" ? "bg-blue-500" : "bg-green-600"}`}>{c.badge}</span>
                  <span className="text-xs text-gray-500">{c.tag}</span>
                </div>
                <h3 className="font-bold text-gray-900 text-base mb-3">{c.name}</h3>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  <li className="flex gap-2"><TrendingUp className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" /><span>Placements: <strong>{c.avg}</strong></span></li>
                  <li className="flex gap-2"><BookOpen className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" /><span>Fee: <strong>{c.fee}</strong></span></li>
                  <li className="flex gap-2"><Star className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" /><span>Exam: <strong>{c.exam}</strong></span></li>
                </ul>
                <Link href={c.href} className="mt-4 block text-center bg-gray-900 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
                  View full profile →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Verified comparison */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Fees, NIRF rank and placements compared</h2>
          <p className="text-sm text-gray-600 mb-4">Ordered by NIRF 2025 Management rank. Fees are for the whole programme as published by each college; placement figures are the latest each college has published.</p>
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">College</th>
                  <th className="px-4 py-3 text-left font-semibold">NIRF 2025</th>
                  <th className="px-4 py-3 text-left font-semibold">Total fee</th>
                  <th className="px-4 py-3 text-left font-semibold">Placements</th>
                  <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Exams accepted</th>
                </tr>
              </thead>
              <tbody>
                {colleges.map((c, i) => (
                  <tr key={c.slug} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-3 font-semibold"><Link href={collegeHref(c.slug)} className="text-red-700 hover:underline">{c.name}</Link></td>
                    <td className="px-4 py-3 text-gray-700">{c.nirf}</td>
                    <td className="px-4 py-3 text-gray-700">{c.fee}</td>
                    <td className="px-4 py-3 text-gray-700">{c.placement}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs hidden md:table-cell">{c.exams}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Live table from the college database */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <StreamCollegesTable stream="MBA" keywords={["management", "business", "pgdm"]} />
        </section>

        {/* Admission process */}
        <section className="bg-gray-50 py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">MBA admission process {YEAR}: Delhi NCR colleges</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: "1", title: "Entrance exam", desc: "CAT 2026 (29 November 2026) for FMS, MDI and IIFT. XAT 2027 (3 January), CMAT 2027 (11 February) or GMAT for schools that accept them.", color: "bg-red-50 border-red-200" },
                { step: "2", title: "Apply to colleges", desc: "Each college has its own application form and fee, separate from the exam. Deadlines run from December to February.", color: "bg-blue-50 border-blue-200" },
                { step: "3", title: "Interview rounds", desc: "Shortlisted candidates take some mix of group discussion, written test, extempore and personal interview, usually between January and April.", color: "bg-purple-50 border-purple-200" },
                { step: "4", title: "Final merit list", desc: "Colleges combine the test score with academics, work experience, diversity and interview marks using their published weightage.", color: "bg-green-50 border-green-200" },
              ].map(({ step, title, desc, color }) => (
                <div key={step} className={`${color} border rounded-2xl p-5`}>
                  <div className="text-3xl font-extrabold text-gray-300 mb-2">{step}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Exams */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Which entrance exams do Delhi NCR MBA colleges accept?</h2>
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Exam</th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-left font-semibold">Delhi NCR colleges that accept it</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((row, i) => (
                  <tr key={row.exam} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-3 font-semibold text-red-700">{row.exam}</td>
                    <td className="px-4 py-3 text-gray-700">{row.date}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{row.colleges}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-gray-600">
            Read the full guides: <Link href="/exams/cat" className="text-red-700 hover:underline">CAT 2026</Link>,{" "}
            <Link href="/exams/xat" className="text-red-700 hover:underline">XAT 2027</Link> and{" "}
            <Link href="/exams/cmat" className="text-red-700 hover:underline">CMAT 2027</Link>.
          </p>
        </section>

        {/* FAQ */}
        <section className="bg-gray-50 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 text-center">FAQs: MBA colleges in Delhi {YEAR}</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">{faq.question}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
            <ContentTrust className="mt-6" updated={LAST_CHECKED} sources={sources} />
          </div>
        </section>

        {/* Related guides */}
        <section className="py-10 bg-surface">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related MBA guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: "FMS Delhi: fees, admission and placements", href: "/colleges/faculty-of-management-studies-delhi" },
                { label: "IIFT Delhi: MBA (IB) admission", href: "/colleges/indian-institute-of-foreign-trade-delhi" },
                { label: "MDI Gurgaon: PGDM admission", href: "/colleges/mdi-gurgaon-management-development-institute" },
                { label: "Government MBA colleges in Delhi", href: "/government-mba-colleges-delhi" },
                { label: "MBA in Finance: Delhi colleges", href: "/mba-in-finance-delhi" },
                { label: "MBA in Marketing: Delhi colleges", href: "/mba-in-marketing-delhi" },
                { label: "MBA in HR: Delhi colleges", href: "/mba-in-hr-delhi" },
                { label: "MBA in Operations: Delhi colleges", href: "/mba-in-operations-delhi" },
                { label: "Executive MBA in Delhi", href: "/executive-mba-delhi" },
                { label: "MBA colleges in Gurgaon", href: "/mba-colleges-gurgaon" },
                { label: "MBA colleges in Greater Noida", href: "/mba-colleges-greater-noida" },
                { label: "MBA colleges in Noida", href: "/mba-colleges-noida" },
                { label: "MBA colleges by placement", href: "/mba-colleges-delhi-placement" },
                { label: "Low fees MBA colleges in Delhi", href: "/low-fees-mba-colleges-delhi" },
                { label: "MBA without CAT (XAT, CMAT, MAT)", href: "/mba-admission-delhi-without-cat" },
                { label: "FMS Delhi vs MDI Gurgaon", href: "/fms-delhi-vs-mdi-gurgaon" },
                { label: "PGDM vs MBA", href: "/pgdm-vs-mba-delhi" },
                { label: "PGDM colleges in Delhi NCR", href: "/pgdm-colleges-delhi" },
                { label: "Private MBA colleges in Delhi", href: "/private-mba-colleges-delhi" },
                { label: "MBA scholarships in Delhi", href: "/mba-colleges-delhi-scholarship" },
                { label: "CAT colleges in Delhi", href: "/cat-colleges-delhi" },
                { label: "XAT colleges in Delhi NCR", href: "/xat-colleges-delhi-ncr" },
              ].map(({ label, href }) => (
                <Link key={href} href={href} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 hover:border-red-200 hover:shadow transition-all group">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-red-700 transition-colors">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Topical hub */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <TopicalHub
            pillarTitle="MBA Colleges in Delhi NCR: Complete Guide"
            pillarKeyword="MBA colleges in Delhi"
            spokeLinks={[
              { label: "FMS Delhi MBA admission", href: "/colleges/faculty-of-management-studies-delhi", description: "CAT-only selection, fee about ₹2.8L" },
              { label: "MDI Gurgaon PGDM", href: "/colleges/mdi-gurgaon-management-development-institute", description: "NIRF 9, selection weightage" },
              { label: "PGDM colleges in Delhi NCR", href: "/pgdm-colleges-delhi", description: "PGDM vs MBA, top institutes" },
              { label: "Private MBA colleges in Delhi", href: "/private-mba-colleges-delhi", description: "IMI, FORE, LBSIM, BIMTECH" },
              { label: "Online MBA in Delhi", href: "/online-mba-delhi", description: "Distance and online options" },
              { label: "Low fees MBA colleges", href: "/low-fees-mba-colleges-delhi", description: "Government and budget options" },
              { label: "MBA without CAT", href: "/mba-admission-delhi-without-cat", description: "Colleges accepting XAT, CMAT, MAT" },
              { label: "Part-time MBA in Delhi", href: "/part-time-mba-delhi", description: "For working professionals" },
              { label: "CAT 2026 guide", href: "/exams/cat", description: "Dates, pattern, colleges" },
            ]}
            relatedPillarLinks={[
              { label: "Engineering Colleges Delhi", href: "/engineering-colleges-delhi" },
              { label: "Medical Colleges Delhi", href: "/medical-colleges-delhi" },
              { label: "Best Colleges in Delhi", href: "/best-colleges-in-delhi" },
              { label: "DU Colleges Delhi", href: "/du-colleges-delhi" },
              { label: "Government Colleges Delhi", href: "/government-colleges-delhi" },
            ]}
          />
        </div>

        {/* CTA */}
        <section className="bg-gradient-to-r from-red-600 to-red-700 py-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">Find the right MBA college for you</h2>
            <p className="text-red-100 mb-6 text-sm sm:text-base">Use the free AI College Finder or talk to a counsellor for a shortlist based on your score and budget.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href="/ai-finder" className="bg-white text-red-700 font-bold px-8 py-3 rounded-2xl hover:bg-red-50 transition-colors text-sm">
                Try AI MBA Finder
              </Link>
              <Link href="/counselling" className="bg-red-800 text-white font-bold px-8 py-3 rounded-2xl hover:bg-red-900 transition-colors text-sm">
                Free counselling session
              </Link>
            </div>
          </div>
        </section>
        <DeepGuide guide={mbaGuide} />
      </main>
    </>
  )
}
