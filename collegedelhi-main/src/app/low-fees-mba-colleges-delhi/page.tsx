import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import { Metadata } from "next"
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import { CheckCircle, TrendingUp, IndianRupee } from "lucide-react"
import LeadCTASection from "@/components/leads/LeadCTASection"

export const revalidate = 300

export const generateMetadata = staticMetadata({
  title: "8 Cheapest MBA Colleges in Delhi Under ₹5 Lakh (2026)",
  absoluteTitle: true,
  description:
    "8 low-fee MBA options in Delhi under ₹5 lakh: FMS (₹2.8L total, ₹32 LPA avg), Jamia, DSM-DTU, IPU USMS and more. Fees, exams and ROI compared.",
  path: "/low-fees-mba-colleges-delhi",
  keywords: [
    "low fees mba colleges in Delhi",
    "affordable mba colleges Delhi",
    "cheapest mba colleges in Delhi",
    "mba colleges in Delhi under 5 lakh",
    "fms delhi fees",
    "government mba colleges delhi",
    "budget mba colleges Delhi",
    "low cost mba colleges Delhi",
  ],
})

// Government/university MBAs — the genuinely cheapest quality options in Delhi.
// Fees are approximate totals for the full 2-year program; verify against the
// latest official fee notification before admission.
const govtLowFeeMBAColleges = [
  {
    name: "FMS Delhi (Faculty of Management Studies, DU)",
    type: "Government (DU)",
    feesTotal: "₹2.8L (2 years)",
    exam: "CAT",
    slug: null,
    href: "/colleges/faculty-of-management-studies-delhi",
    note: "India's best-ROI MBA — ₹32 LPA avg placement",
  },
  {
    name: "Department of Commerce, Delhi School of Economics (MBA-IB / MBA-HRD)",
    type: "Government (DU)",
    feesTotal: "Under ₹1L (2 years)",
    exam: "CAT",
    slug: null,
    href: null,
    note: "DU's hidden gem for IB & HR careers",
  },
  {
    name: "Jamia Millia Islamia (Centre for Management Studies)",
    type: "Central University",
    feesTotal: "~₹1–1.5L (2 years)",
    exam: "CMAT (per latest notification)",
    slug: null,
    href: "/jamia-millia-islamia-mba-delhi",
    note: "Central university, ultra-low fees",
  },
  {
    name: "Delhi School of Management, DTU",
    type: "Government (State Univ.)",
    feesTotal: "~₹4L (2 years)",
    exam: "CAT",
    slug: "delhi-school-of-management-dtu",
    href: null,
    note: "Tech-management focus, strong recruiters",
  },
  {
    name: "USMS, GGSIPU (IP University, Dwarka)",
    type: "Government (State Univ.)",
    feesTotal: "~₹3–4L (2 years)",
    exam: "CAT/CMAT via IPU counselling",
    slug: null,
    href: "/ip-university-mba-delhi",
    note: "IP University's own management school",
  },
]

// Private/PGDM options in Delhi NCR with total fees under ~₹5 lakh.
// Figures are approximate — always verify the current-year official fee structure.
const privateLowFeeMBAColleges = [
  {
    name: "GL Bajaj Institute of Technology and Management (Greater Noida)",
    type: "Private (AKTU MBA)",
    feesTotal: "~₹3.5–4L (2 years)",
    exam: "CAT / MAT / CMAT",
    slug: "gl-bajaj-institute-of-technology-and-management",
    href: null,
    note: "NAAC accredited, NCR campus",
  },
  {
    name: "IMS Ghaziabad",
    type: "Private (PGDM/MBA)",
    feesTotal: "~₹3–4.5L (2 years)*",
    exam: "MAT / CMAT / XAT",
    slug: null,
    href: null,
    note: "*Varies by program — check official brochure",
  },
  {
    name: "NIET Greater Noida",
    type: "Private (AKTU MBA)",
    feesTotal: "~₹3–3.5L (2 years)",
    exam: "CAT / MAT / CMAT",
    slug: null,
    href: null,
    note: "Budget MBA, Greater Noida hub",
  },
]

const faqs = [
  {
    question: "Which is the cheapest MBA college in Delhi?",
    answer:
      "Among quality institutions, the cheapest MBA in Delhi is at Delhi University: the MBA (IB/HRD) at Delhi School of Economics costs under ₹1 lakh total, and FMS Delhi costs about ₹2.8 lakh for the full 2-year MBA. Jamia Millia Islamia's MBA is roughly ₹1–1.5 lakh total. These government options are far cheaper than private colleges and also place better — FMS averages ₹32 LPA. Admission is through CAT (FMS, DSE, DTU) or CMAT (Jamia).",
  },
  {
    question: "Can I do an MBA in Delhi under ₹5 lakh total fees?",
    answer:
      "Yes. Government options under ₹5 lakh include FMS Delhi (₹2.8L), DSE Delhi (under ₹1L), Jamia Millia Islamia (~₹1–1.5L), Delhi School of Management DTU (~₹4L), and USMS IP University (~₹3–4L) — all via CAT/CMAT. Private NCR options under ₹5L include GL Bajaj (~₹3.5–4L), IMS Ghaziabad (~₹3–4.5L), and NIET Greater Noida (~₹3–3.5L). Always verify the current-year fee structure on the college's official site.",
  },
  {
    question: "Is FMS Delhi's MBA really only about ₹2.8 lakh?",
    answer:
      "Yes — FMS Delhi (Faculty of Management Studies, University of Delhi) charges approximately ₹2.8 lakh for the entire 2-year MBA because it is funded by Delhi University. With average placements of ₹32 LPA reported in recent official placement seasons, FMS is widely considered India's best-ROI MBA. The trade-off: admission needs a very high CAT percentile (typically 98+).",
  },
  {
    question: "What is the fee for MBA at IMI Delhi?",
    answer:
      "IMI Delhi's total PGDM fees are approximately ₹22 lakh for the full 2-year program — check the official IMI Delhi admission notification for current-year exact figures. It is NAAC A+ accredited and accepts CAT, XAT, and GMAT scores. IMI is a premium option, not a budget one; its average placements (₹17 LPA average) justify the fee for many candidates.",
  },
  {
    question: "What is the ROI of an affordable MBA from Delhi?",
    answer:
      "Government MBAs in Delhi have exceptional ROI. FMS Delhi: ₹2.8L fees against ₹32 LPA average placement — fees recovered in the first month of work. DSM-DTU and USMS-IPU: ₹3–4L fees against roughly ₹8–12 LPA averages (per recent placement reports). Budget private colleges (₹3–4L fees, ₹4–6 LPA typical averages) recover the investment in under a year. Verify each college's latest official placement report before deciding.",
  },
  {
    question: "Should I take an education loan for an MBA in Delhi?",
    answer:
      "For government MBA colleges in Delhi charging ₹1–4L total (FMS, DSE, Jamia, DTU, IPU), a loan is usually unnecessary if you have modest savings. Loans make sense for premium private programs like IMI Delhi, FORE, or MDI Gurgaon (₹16.5–26.55L total). Banks like SBI, HDFC Credila, and Axis offer MBA education loans at roughly 8.5–13% interest with repayment starting after course completion plus 6–12 months.",
  },
  {
    question: "Are MBA colleges in Delhi under ₹5 lakh worth it?",
    answer:
      "The government ones — unambiguously yes: FMS, DSE, Jamia, DSM-DTU, and USMS-IPU combine low fees with recognized degrees and solid placements. For private colleges under ₹5L, do three checks before joining: (1) AICTE approval and NAAC grade, (2) whether the program is a university-affiliated MBA or a standalone PGDM, and (3) the latest official placement report — not marketing averages.",
  },
]

const breadcrumbs = [
  { name: "Home", url: "/" },
  { name: "Colleges", url: "/colleges" },
  { name: "Low Fees MBA Colleges Delhi", url: "/low-fees-mba-colleges-delhi" },
]

type FeeCollege = (typeof govtLowFeeMBAColleges)[number]

function CollegeFeeTable({ items, accent }: { items: FeeCollege[]; accent: "green" | "blue" }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-[#0A1628] text-white">
          <tr>
            <th className="px-4 py-3 text-left">College</th>
            <th className="px-4 py-3 text-left hidden sm:table-cell">Entrance Exam</th>
            <th className="px-4 py-3 text-right">Total Fees (approx)</th>
            <th className="px-4 py-3 text-center">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {items.map((c) => {
            const detailHref = c.href ?? (c.slug ? collegeHref(c.slug) : "/colleges")
            return (
              <tr key={c.name} className="hover:bg-red-50/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900">{c.name}</p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    <span className="text-xs text-gray-500">{c.type}</span>
                    <span className={`text-xs px-1.5 rounded-full ${accent === "green" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}>{c.note}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-left text-xs text-gray-700 hidden sm:table-cell">{c.exam}</td>
                <td className={`px-4 py-3 text-right text-xs font-semibold ${accent === "green" ? "text-green-700" : "text-blue-700"}`}>{c.feesTotal}</td>
                <td className="px-4 py-3 text-center">
                  <Link href={detailHref} className="inline-flex items-center gap-1 text-xs bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg">
                    View →
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function LowFeesMBACollegesDELHIPage() {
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
              <Link href="/colleges" className="hover:text-white">Colleges</Link>
              <span>›</span>
              <span className="text-white">Low Fees MBA Colleges Delhi</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              Cheapest MBA Colleges in Delhi {admissionYear()} — Government & Private Under ₹5 Lakh
            </h1>
            <p className="text-blue-200 text-base max-w-3xl mb-6">
              The cheapest good MBAs in Delhi are government ones: FMS Delhi costs about ₹2.8 lakh total with among India&apos;s best placements. Compare all government and private MBA options under ₹5 lakh by fees, entrance exam, and ROI.
            </p>
            <div className="bg-white/10 border border-white/20 rounded-2xl p-5 max-w-3xl">
              <p className="text-green-300 text-xs font-bold uppercase tracking-wider mb-2">Quick Answer — Cheapest MBA colleges in Delhi</p>
              <p className="text-white text-sm leading-relaxed">
                <strong>FMS Delhi</strong> is the best value: ₹2.8L total (2 years) with ₹32 LPA average placements, via <strong>CAT</strong>. <strong>DSE (DU)</strong> is under ₹1L and <strong>Jamia Millia</strong> ~₹1–1.5L. <strong>DSM-DTU</strong> (~₹4L) and <strong>USMS IP University</strong> (~₹3–4L) follow. Cheapest private NCR options: <strong>GL Bajaj</strong>, <strong>NIET</strong>, and <strong>IMS Ghaziabad</strong> at roughly ₹3–4.5L.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Key Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Cheapest Govt MBA", value: "Under ₹1L" },
              { label: "Under ₹5L Options", value: "8+ Colleges" },
              { label: "Best ROI (FMS)", value: "₹2.8L → ₹32 LPA" },
              { label: "Main Exams", value: "CAT / CMAT" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
                <p className="text-lg font-extrabold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Table 1: Government */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
            <div className="px-5 py-4 border-b border-gray-100 bg-green-50">
              <h2 className="text-lg font-bold text-gray-900">Government MBA Colleges in Delhi Under ₹5 Lakh</h2>
              <p className="text-xs text-gray-500 mt-0.5">Total 2-year program cost, approximate — verify against each college&apos;s latest official fee notification. Updated July 2026.</p>
            </div>
            <CollegeFeeTable items={govtLowFeeMBAColleges} accent="green" />
          </div>

          {/* Table 2: Private */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
            <div className="px-5 py-4 border-b border-gray-100 bg-blue-50">
              <h2 className="text-lg font-bold text-gray-900">Private MBA/PGDM Colleges in Delhi NCR Under ₹5 Lakh</h2>
              <p className="text-xs text-gray-500 mt-0.5">AICTE-approved private options with lower fees. Placements vary widely — always read the latest official placement report.</p>
            </div>
            <CollegeFeeTable items={privateLowFeeMBAColleges} accent="blue" />
          </div>

          {/* MBA Loan & ROI */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-600" /> MBA Loan Options & ROI Calculation
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">Education Loan for MBA in Delhi</h3>
                <div className="space-y-2">
                  {[
                    { bank: "SBI Scholar Loan", rate: "8.5%/yr", max: "Up to ₹40L" },
                    { bank: "HDFC Credila", rate: "10–12%/yr", max: "Up to ₹75L" },
                    { bank: "Axis Bank", rate: "11–13%/yr", max: "Up to ₹40L" },
                    { bank: "NBFC (Avanse, Auxilo)", rate: "12–14%/yr", max: "Up to ₹50L" },
                  ].map(({ bank, rate, max }) => (
                    <div key={bank} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2">
                      <span className="text-gray-700 font-medium">{bank}</span>
                      <div className="text-right">
                        <span className="text-xs text-gray-500">{rate}</span>
                        <span className="text-xs text-blue-700 ml-2">{max}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">Moratorium period: course duration + 6 months. Repayment: 5–15 years. Rates indicative — confirm with the bank.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">ROI Comparison — MBA Fees vs Salary</h3>
                <div className="space-y-3">
                  {[
                    { college: "FMS Delhi (Government)", fees: "₹2.8L", placement: "₹32 LPA avg (official reports)", recovery: "First month" },
                    { college: "DSM-DTU / USMS-IPU (Government)", fees: "₹3–4L", placement: "See official placement report", recovery: "< 6 months" },
                    { college: "GL Bajaj / NIET / IMS (Private)", fees: "₹3–4.5L", placement: "See official placement report", recovery: "~1 year" },
                  ].map(({ college, fees, placement, recovery }) => (
                    <div key={college} className="bg-gray-50 rounded-xl p-3">
                      <p className="font-semibold text-gray-900 text-sm">{college}</p>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-gray-500">Fees: <span className="text-red-600 font-medium">{fees}</span></span>
                        <span className="text-xs text-gray-500">Salary: <span className="text-green-700 font-medium">{placement}</span></span>
                        <span className="text-xs text-gray-500">Recovery: <span className="text-blue-700 font-medium">{recovery}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Run your own numbers with the <Link href="/roi-calculator" className="text-red-600 font-medium hover:underline">MBA ROI Calculator</Link>.
                </p>
              </div>
            </div>
          </div>

          {/* How to Reduce MBA Fees */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-red-600" /> How to Reduce MBA Fees in Delhi
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-3">
                {[
                  { title: "Pick a government college first", desc: "The single biggest fee saving is the college choice itself: FMS (₹2.8L), DSE (under ₹1L), Jamia (~₹1.5L), DSM-DTU and USMS-IPU (₹3–4L) cost a fraction of private PGDMs with equal or better outcomes." },
                  { title: "Post-Matric Scholarship (SC/ST)", desc: "SC/ST students can get substantial fee support through Post-Matric Scholarship schemes. Apply on the National Scholarship Portal (scholarships.gov.in) before or during admission." },
                  { title: "Fee concessions at government institutions", desc: "DU, Jamia, DTU, and GGSIPU offer category-based fee concessions and merit-cum-means support — check each university's fee concession rules in the admission brochure." },
                  { title: "Corporate sponsorship", desc: "Some employers sponsor part-time or executive MBA fees. If you have work experience, check your HR's educational assistance policy before self-funding." },
                ].map(({ title, desc }) => (
                  <div key={title} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[
                  { title: "Institute merit scholarships", desc: "Many NCR B-schools, including IMI Delhi and FORE, offer merit scholarships for high CAT/XAT percentiles — check each institute's current admission notification for slabs and amounts." },
                  { title: "OBC Non-Creamy Layer concessions", desc: "OBC-NCL candidates get reserved seats at government universities (DU, Jamia, DTU, GGSIPU), where fees are already low, plus applicable central scheme benefits." },
                  { title: "Minority Scholarship (NSP)", desc: "Students from notified minority communities can apply for scholarships via the National Scholarship Portal at scholarships.gov.in — deadlines usually fall early in the academic year." },
                  { title: "Compare PGDM vs MBA cost honestly", desc: "A ₹10L+ PGDM needs ₹10L+ better outcomes than a ₹2–4L government MBA to be worth it. Compare 3-year earnings, not brochure claims, before paying premium fees." },
                ].map(({ title, desc }) => (
                  <div key={title} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-5">Frequently Asked Questions — Low Fees MBA colleges in Delhi</h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-2">{faq.question}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Related Guides */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related MBA Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
              { label: "Best MBA colleges in Delhi 2026", href: "/mba-colleges-delhi" },
              { label: "Government MBA Colleges in Delhi", href: "/government-mba-colleges-delhi" },
              { label: "FMS Delhi — Fees, Cutoff, Placements", href: "/colleges/faculty-of-management-studies-delhi" },
              { label: "Top 10 MBA Colleges — Ranked", href: "/mba-colleges-delhi" },
              { label: "MBA Placement Guide — LPA Stats", href: "/mba-colleges-delhi-placement" },
              { label: "MBA Scholarships in Delhi", href: "/mba-colleges-delhi-scholarship" },
              { label: "CAT Score colleges in Delhi", href: "/cat-colleges-delhi" },
              { label: "PGDM colleges in Delhi", href: "/pgdm-colleges-delhi" },
              { label: "Admission Without CAT (CMAT/MAT)", href: "/mba-admission-delhi-without-cat" },
              ].map(({ label, href }) => (
                <Link key={href} href={href} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 hover:border-red-200 hover:shadow transition-all group">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-red-700 transition-colors">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-[#0A1628] to-[#1E3A5F] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-white">
              <p className="font-bold text-lg">Find the best value MBA for your budget</p>
              <p className="text-blue-200 text-sm">Use our MBA Predictor or get free counselling on loans & scholarships.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link href="/predictor" className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                MBA Predictor →
              </Link>
              <Link href="/counselling" className="flex items-center justify-center gap-2 bg-white text-[#0A1628] font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-gray-100 transition-colors">
                Free Counselling →
              </Link>
            </div>
          </div>
        </div>
      </div>
      <LeadCTASection source="stream_page" heading="Want a Good MBA in Delhi Under ₹5 Lakhs?" />
    </>
  )
}
