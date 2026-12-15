import { staticMetadata } from "@/lib/pageMeta"
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import { CheckCircle } from "lucide-react"
import ContentTrust from "@/components/seo/ContentTrust"

export const revalidate = 300

export const generateMetadata = staticMetadata({
  title: "MBA Without CAT in Delhi NCR 2027: Colleges via XAT, CMAT, MAT",
  absoluteTitle: true,
  description:
    "Delhi NCR MBA and PGDM colleges you can join without CAT: XAT, CMAT, MAT and GMAT options at IMT, IMI, FORE, Great Lakes, Jaipuria, BIMTECH, JIMS and LBSIM, with official fees and 2027 exam dates.",
  path: "/mba-admission-delhi-without-cat",
  keywords: [
    "mba admission without cat delhi",
    "mba without cat delhi ncr",
    "mba colleges delhi mat score",
    "mba colleges delhi cmat",
    "xat colleges delhi",
    "pgdm without cat delhi",
  ],
})

// Exam acceptance and fees are taken from each college's 2027 admission and fee pages (see the
// college guides in src/content/colleges); exam dates from the official XAT, CMAT and CAT documents.
const LAST_CHECKED = "2026-12-15"

const examColleges = [
  {
    exam: "XAT 2027 (Xavier Aptitude Test)",
    frequency: "Once a year: 3 January 2027",
    difficulty: "Hard",
    colleges: [
      { name: "IMT Ghaziabad", fees: "About ₹23L incl. hostel", cutoff: "Also CAT, GMAT · NIRF 30" },
      { name: "IMI New Delhi", fees: "₹24.03L", cutoff: "Also CAT, GMAT · NIRF 40" },
      { name: "FORE School of Management", fees: "₹23.24L", cutoff: "Also CAT, GMAT · NIRF 59" },
      { name: "Great Lakes Gurgaon", fees: "₹13.35L (₹19.82L with hostel)", cutoff: "Also CAT, GMAT · NIRF 50" },
      { name: "Jaipuria Institute of Management, Noida", fees: "₹16.5L", cutoff: "Also CAT, CMAT, MAT, GMAT · NIRF 41" },
      { name: "BIMTECH, Greater Noida", fees: "₹14L tuition", cutoff: "Also CAT, CMAT, GMAT · NIRF 61" },
      { name: "LBSIM, Delhi", fees: "See LBSIM fee PDF", cutoff: "Also CAT, GMAT · NIRF 101–125" },
      { name: "JIMS Rohini", fees: "₹10.75L (2026-28)", cutoff: "Also CAT, CMAT, MAT, GMAT · NIRF 90" },
    ],
  },
  {
    exam: "CMAT 2027 (Common Management Admission Test, NTA)",
    frequency: "Once a year: 11 February 2027",
    difficulty: "Moderate",
    colleges: [
      { name: "Jaipuria Institute of Management, Noida", fees: "₹16.5L", cutoff: "Test score is 45% of final selection" },
      { name: "BIMTECH, Greater Noida", fees: "₹14L tuition", cutoff: "Also CAT, XAT, GMAT" },
      { name: "JIMS Rohini", fees: "₹10.75L (2026-28)", cutoff: "Also CAT, XAT, MAT, GMAT" },
    ],
  },
  {
    exam: "MAT (Management Aptitude Test, AIMA)",
    frequency: "Several sessions a year",
    difficulty: "Easy to moderate",
    colleges: [
      { name: "Jaipuria Institute of Management, Noida", fees: "₹16.5L", cutoff: "Accepts MAT for PGDM" },
      { name: "JIMS Rohini", fees: "₹10.75L (2026-28)", cutoff: "Accepts MAT (see JIMS's footnote on conditions)" },
      { name: "BIMTECH, Greater Noida", fees: "₹14L tuition", cutoff: "MAT only for some programmes (Insurance, Retail)" },
    ],
  },
]

const difficultyComparison = [
  { exam: "CAT 2026", difficulty: "Very Hard", attempts: "Once a year (29 Nov 2026)", DELHIMBA: "Required at FMS, MDI and IIFT; accepted everywhere else" },
  { exam: "XAT 2027", difficulty: "Hard", attempts: "Once a year (3 Jan 2027)", DELHIMBA: "IMT, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria, JIMS" },
  { exam: "GMAT", difficulty: "Hard", attempts: "Year-round", DELHIMBA: "Most private PGDM schools; MDI only for PGDM-IB" },
  { exam: "CMAT 2027", difficulty: "Moderate", attempts: "Once a year (11 Feb 2027)", DELHIMBA: "Jaipuria Noida, BIMTECH, JIMS Rohini" },
  { exam: "MAT", difficulty: "Easy–Moderate", attempts: "Several sessions a year", DELHIMBA: "Jaipuria Noida, JIMS Rohini, BIMTECH (some programmes)" },
]

const faqs = [
  {
    question: "Which MBA colleges in Delhi NCR accept exams other than CAT?",
    answer: "IMT Ghaziabad, IMI New Delhi, FORE, Great Lakes Gurgaon, LBSIM, BIMTECH, Jaipuria Noida and JIMS Rohini all accept XAT and GMAT as well as CAT. Jaipuria Noida, BIMTECH and JIMS Rohini also accept CMAT, and Jaipuria and JIMS accept MAT. FMS Delhi, MDI Gurgaon and IIFT admit through CAT.",
  },
  {
    question: "Can I get into a top Delhi B-school with XAT instead of CAT?",
    answer: "Yes. IMT Ghaziabad (NIRF 2025 rank 30), IMI New Delhi (40), Great Lakes Gurgaon (50) and FORE (59) all accept XAT 2027, which is on 3 January 2027. XAT has no sectional time limits and includes a Decision Making section.",
  },
  {
    question: "Which NIRF-ranked colleges in Delhi NCR accept CMAT?",
    answer: "Jaipuria Institute of Management Noida (NIRF 2025 rank 41), BIMTECH Greater Noida (61) and JIMS Rohini (90) accept CMAT. CMAT 2027 is on 11 February 2027; applications are open until 20 December 2026. IMT accepts CMAT only for its Nagpur campus, not Ghaziabad.",
  },
  {
    question: "Does IMI Delhi or FORE accept MAT or CMAT?",
    answer: "No. Their 2027 admission pages list CAT, XAT and GMAT only. If you have only a MAT or CMAT score, look at Jaipuria Noida, JIMS Rohini and BIMTECH instead.",
  },
  {
    question: "Does FMS Delhi accept anything other than CAT?",
    answer: "No. FMS Delhi admits only through CAT, and the weighted CAT score counts for 50% of final selection.",
  },
  {
    question: "Can I get MBA admission in Delhi without any entrance exam?",
    answer: "The colleges on this page all require an entrance score. Some private institutes advertise direct or management-quota admission; before paying, check the institute's AICTE approval and its own official admission notice, and never pay an agent for a 'guaranteed seat'.",
  },
]

const breadcrumbs = [
  { name: "Home", url: "/" },
  { name: "Colleges", url: "/colleges" },
  { name: "MBA Colleges Delhi", url: "/mba-colleges-delhi" },
  { name: "MBA Without CAT", url: "/mba-admission-delhi-without-cat" },
]

export default function MBAAdmissionWithoutCATPage() {
  const faqSchema = generateFAQSchema(faqs)
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="bg-surface min-h-screen">
        {/* Hero */}
        <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
          <div className="max-w-5xl mx-auto">
            <nav className="text-xs text-blue-300 mb-4 flex flex-wrap items-center gap-1">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>›</span>
              <Link href="/mba-colleges-delhi" className="hover:text-white">MBA Colleges Delhi</Link>
              <span>›</span>
              <span className="text-white">MBA Without CAT</span>
            </nav>
            <div className="inline-block bg-green-500/20 text-green-300 text-xs font-bold px-3 py-1 rounded-full mb-3">XAT, CMAT, MAT and GMAT options</div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              MBA admission in Delhi NCR without CAT (2027)
            </h1>
            <p className="text-blue-200 text-base max-w-3xl mb-6">
              Most private MBA and PGDM schools in Delhi NCR accept XAT and GMAT as well as CAT, and a few accept CMAT and MAT. Here is which college accepts which exam, with official fees and 2027 exam dates.
            </p>
            <div className="bg-white/10 border border-white/20 rounded-2xl p-5 max-w-3xl">
              <p className="text-green-300 text-xs font-bold uppercase tracking-wider mb-2">Quick Answer</p>
              <p className="text-white text-sm leading-relaxed">
                <strong>CAT is required only at FMS Delhi, MDI Gurgaon and IIFT.</strong> IMT Ghaziabad, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria Noida and JIMS Rohini also accept <strong>XAT 2027</strong> (3 January 2027) and GMAT. For <strong>CMAT 2027</strong> (11 February 2027), your NIRF-ranked options are Jaipuria Noida, BIMTECH and JIMS Rohini; Jaipuria and JIMS also accept <strong>MAT</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Lead CTA */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <p className="font-bold text-gray-900 text-sm">Not sure which exam to take for MBA in Delhi?</p>
              <p className="text-xs text-gray-500">Get free personalised guidance from our MBA counsellors.</p>
            </div>
            <Link href="/counselling" className="flex-shrink-0 bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Get Free Guidance →
            </Link>
          </div>

          {/* Exam Difficulty Comparison */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">MBA Entrance Exam Comparison — Easiest to Hardest</h2>
              <p className="text-xs text-gray-400 mt-0.5">Exam dates are from the official CAT, XAT and CMAT documents; acceptance is from each college's 2027 admission page.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#0A1628] text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Exam</th>
                    <th className="px-4 py-3 text-center">Difficulty</th>
                    <th className="px-4 py-3 text-center hidden sm:table-cell">Frequency</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Delhi Relevance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {difficultyComparison.map((e) => (
                    <tr key={e.exam} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-gray-900">{e.exam}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          e.difficulty.includes("Very Hard") ? "bg-red-100 text-red-700" :
                          e.difficulty.includes("Hard") ? "bg-red-100 text-red-800" :
                          e.difficulty.includes("Moderate") ? "bg-yellow-100 text-yellow-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {e.difficulty}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-gray-500 hidden sm:table-cell">{e.attempts}</td>
                      <td className="px-4 py-3 text-xs text-gray-600 hidden md:table-cell">{e.DELHIMBA}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Colleges by Exam */}
          <h2 className="text-xl font-bold text-gray-900 mb-5">Delhi MBA Colleges by Entrance Exam (Without CAT)</h2>
          <div className="space-y-6 mb-8">
            {examColleges.map((section) => (
              <div key={section.exam} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
                  <h3 className="font-bold text-gray-900">{section.exam}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Frequency: {section.frequency} · Difficulty: {section.difficulty}</p>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-4 py-2 text-left text-xs text-gray-500 font-semibold">College</th>
                      <th className="px-4 py-2 text-right text-xs text-gray-500 font-semibold">Total Fees</th>
                      <th className="px-4 py-2 text-right text-xs text-gray-500 font-semibold hidden sm:table-cell">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {section.colleges.map((c) => (
                      <tr key={c.name} className="hover:bg-red-50/20">
                        <td className="px-4 py-2.5 font-medium text-gray-900">{c.name}</td>
                        <td className="px-4 py-2.5 text-right text-xs text-red-800 font-semibold">{c.fees}</td>
                        <td className="px-4 py-2.5 text-right text-xs text-gray-500 hidden sm:table-cell">{c.cutoff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* Direct Admission Box */}
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5 sm:p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-3">What about admission without any entrance exam?</h2>
            <p className="text-sm text-gray-600 mb-4">
              Some private institutes advertise direct or management-quota admission. Every college on this page needs an entrance score, so treat any offer of a &quot;seat without an exam&quot; at these colleges with caution.
            </p>
            <ul className="space-y-1.5 mb-4">
              {[
                "Check that the institute and programme are approved by AICTE (or that the university is recognised by UGC)",
                "Read the institute's own official admission notice, not an agent's message",
                "Ask for the full fee schedule and refund policy in writing",
                "Never pay an agent or third party for a guaranteed seat",
              ].map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/counselling" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Ask a counsellor →
            </Link>
          </div>

          {/* FAQ */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-5">FAQs — MBA Admission in Delhi Without CAT</h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-2">{faq.question}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <ContentTrust className="mb-8" updated={LAST_CHECKED} sources={[
            { label: "XAT 2027 bulletin", url: "https://xatonline.in/assets/pdf/xat-bulletin-2027.pdf" },
            { label: "CMAT 2027 Information Bulletin (NTA)", url: "https://cmat.nta.nic.in" },
            { label: "CAT 2026 official website", url: "https://iimcat.ac.in" },
            { label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" },
            { label: "JIMS Rohini: PGDM", url: "https://www.jimsrohini.org/pgdm.aspx" },
          ]} />

          {/* Related Guides */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related MBA Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
              { label: "MBA colleges in Delhi NCR", href: "/mba-colleges-delhi", icon: "" },
              { label: "XAT 2027 guide", href: "/exams/xat", icon: "" },
              { label: "CMAT 2027 guide", href: "/exams/cmat", icon: "" },
              { label: "MBA Placement Guide — LPA Stats", href: "/mba-colleges-delhi-placement", icon: "" },
              { label: "Low Fees MBA colleges in Delhi", href: "/low-fees-mba-colleges-delhi", icon: "" },
              { label: "MBA Scholarships in Delhi", href: "/mba-colleges-delhi-scholarship", icon: "" },
              { label: "CAT Score colleges in Delhi", href: "/cat-colleges-delhi", icon: "" },
              { label: "PGDM colleges in Delhi", href: "/pgdm-colleges-delhi", icon: "" },
              ].map(({ label, href, icon }) => (
                <Link key={href} href={href} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 hover:border-red-200 hover:shadow transition-all group">
                  <span className="text-xl">{icon}</span>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-red-700 transition-colors">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-[#0A1628] to-[#1E3A5F] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-white">
              <p className="font-bold text-lg">Need MBA admission guidance for Delhi?</p>
              <p className="text-blue-200 text-sm">Our counsellors help you choose the right exam and college — for free.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link href="/counselling" className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                Free MBA Counselling →
              </Link>
              <Link href="/mba-colleges-delhi" className="flex items-center justify-center gap-2 bg-white text-[#0A1628] font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-gray-100 transition-colors">
                View MBA Colleges →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}


