import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import { Metadata } from "next"
import Link from "next/link"
import LeadCTASection from "@/components/leads/LeadCTASection"
import { generateFAQSchema, generateBreadcrumbSchema, generateItemListSchema } from "@/lib/seo"

export const generateMetadata = staticMetadata({
  title: "Top Colleges in Delhi NCR 2026 — Rankings, Fees & Placements",
  description: "Top colleges in Delhi NCR 2026 across Delhi, Noida, Gurgaon & Greater Noida: IIT Delhi, AIIMS, FMS, DTU, MDI Gurgaon, BIMTECH, Bennett. Compare fees from ₹1,628/yr, NIRF ranks & placements.",
  path: "/colleges-delhi-ncr",
  keywords: [
    "colleges in delhi ncr", "top colleges in delhi ncr",
    "best colleges in delhi ncr 2026", "top 10 colleges in delhi ncr",
    "delhi ncr colleges list", "universities in delhi ncr",
    "engineering colleges in delhi ncr", "mba colleges in delhi ncr",
    "private colleges in delhi ncr", "government colleges delhi ncr",
    "best college in ncr for btech", "ncr colleges with low fees",
    "colleges in noida gurgaon delhi", "delhi ncr university admission 2026",
  ],
})
export const revalidate = 300

const colleges = [
  { name: "IIT Delhi — Indian Institute of Technology", city: "Delhi (Hauz Khas)", naac: "A++", nirf: 2, fees: "₹2.24L/yr", streams: "B.Tech, M.Tech, MBA (DMS)", slug: "iit-delhi", highlight: "NIRF #2 India | ₹28 LPA avg | JEE Advanced", type: "Government" },
  { name: "AIIMS Delhi — All India Institute of Medical Sciences", city: "Delhi (Ansari Nagar)", naac: "A++", nirf: 1, fees: "₹1,628/yr (MBBS)", streams: "MBBS, MD, B.Sc Nursing", slug: "aiims-delhi", highlight: "India's #1 Medical College | NEET top 50 AIR", type: "Government" },
  { name: "FMS Delhi — Faculty of Management Studies, DU", city: "Delhi (North Campus)", naac: "A++", nirf: null, fees: "₹2.43L (MBA total)", streams: "MBA, Executive MBA", slug: "fms-delhi", highlight: "India's Best MBA ROI | ₹32 LPA avg | CAT 98+", type: "Government" },
  { name: "DTU — Delhi Technological University", city: "Delhi (Rohini)", naac: "A+", nirf: 36, fees: "₹1.5L/yr", streams: "B.Tech, M.Tech, MBA", slug: "dtu-delhi", highlight: "Best Value Engineering | ₹17 LPA avg | JEE Main", type: "Government" },
  { name: "MDI Gurgaon — Management Development Institute", city: "Gurugram", naac: "A", nirf: 9, fees: "₹22.5L (total)", streams: "PGPM (MBA), PGP-HRM", slug: "mdi-gurgaon-management-development-institute", highlight: "NIRF #9 MBA | ₹26 LPA avg | Corporate Hub", type: "Autonomous" },
  { name: "NSUT — Netaji Subhas University of Technology", city: "Delhi (Dwarka)", naac: "A+", nirf: 57, fees: "₹1.4L/yr", streams: "B.Tech, M.Tech, BBA", slug: "nsut-delhi", highlight: "Best for CS/IT | ₹14 LPA avg | JAC Delhi", type: "Government" },
  { name: "IIIT Delhi — Indraprastha Institute of Information Technology", city: "Delhi (Okhla)", naac: "A+", nirf: 87, fees: "₹3.5L/yr", streams: "B.Tech (CSE/ECE/AI), M.Tech, PhD", slug: "indraprastha-institute-of-information-technology-delhi", highlight: "Research Powerhouse | ₹22 LPA avg CSE", type: "Autonomous" },
  { name: "Miranda House — University of Delhi", city: "Delhi (North Campus)", naac: "A+", nirf: 1, fees: "₹22K/yr", streams: "BA, B.Sc (Women only)", slug: "miranda-house", highlight: "NIRF #1 College India | CUET", type: "Government" },
  { name: "SRCC — Shri Ram College of Commerce", city: "Delhi (North Campus)", naac: "A+", nirf: 3, fees: "₹24K/yr", streams: "B.Com (Hons), Eco (Hons)", slug: "shri-ram-college-of-commerce", highlight: "India's Best Commerce College | CUET 99+", type: "Government" },
  { name: "Jamia Millia Islamia", city: "Delhi (Okhla)", naac: "A++", nirf: 3, fees: "₹42K/yr", streams: "B.Tech, BA, MBA, Law, Mass Comm", slug: "jamia-millia-islamia-university", highlight: "NIRF #3 University | Central University Fees", type: "Government" },
  { name: "IMT Ghaziabad — Institute of Management Technology", city: "Ghaziabad", naac: "A", nirf: 30, fees: "₹19.5L (PGDM total)", streams: "PGDM, PGDM-Finance/Marketing", slug: "imt-ghaziabad", highlight: "Top Private B-School NCR | ₹17.35 LPA avg", type: "Private" },
  { name: "BIMTECH — Birla Institute of Management Technology", city: "Greater Noida", naac: "A", nirf: 61, fees: "₹14L (PGDM total)", streams: "PGDM, PGDM-IB, PGDM-Retail", slug: "bimtech-birla-institute-management-technology-noida", highlight: "Birla Legacy | ₹11.5 LPA avg", type: "Private" },
  { name: "Bennett University", city: "Greater Noida", naac: "A+", nirf: null, fees: "₹3L–5L/yr", streams: "B.Tech, BBA, LLB, Journalism", slug: "bennett-university-delhi-engineering", highlight: "Times Group | Modern Campus | Strong CSE", type: "Private" },
  { name: "Amity University Noida", city: "Noida (Sector 125)", naac: "A+", nirf: 30, fees: "₹2.5L–5L/yr", streams: "B.Tech, MBA, BBA, Law, Design", slug: "amity-university-noida-engineering", highlight: "Largest Private University NCR | 300+ Programs", type: "Private" },
  { name: "IGDTUW — Indira Gandhi Delhi Technical University for Women", city: "Delhi (Kashmere Gate)", naac: "A+", nirf: null, fees: "₹1.2L/yr", streams: "B.Tech, M.Tech (Women only)", slug: "igdtuw-delhi", highlight: "Best Women's Tech University | ₹13 LPA avg", type: "Government" },
]

const faqs = [
  {
    question: "Which is the best college in Delhi NCR in 2026?",
    answer: "IIT Delhi is the best overall college in Delhi NCR — NIRF #2 in India with ₹28 LPA average placement. By stream: AIIMS Delhi for medical (India's #1), FMS Delhi for MBA (₹32 LPA avg at just ₹2.43L fees), DTU for value engineering, MDI Gurgaon for private MBA (NIRF #9), and Miranda House for arts & science (NIRF #1 college). The NCR region uniquely has India's top college in almost every stream.",
  },
  {
    question: "What are the top 10 colleges in Delhi NCR 2026?",
    answer: "Top 10 colleges in Delhi NCR 2026: 1. IIT Delhi (Engineering, NIRF #2), 2. AIIMS Delhi (Medical, NIRF #1), 3. FMS Delhi (MBA), 4. Miranda House (Arts/Science, NIRF #1 college), 5. SRCC (Commerce, NIRF #3 college), 6. DTU (Engineering, NIRF #36), 7. MDI Gurgaon (MBA, NIRF #9), 8. NSUT Delhi (Engineering/CS), 9. IIIT Delhi (CS/AI research), 10. Jamia Millia Islamia (Multi-stream, NIRF #3 university).",
  },
  {
    question: "Which city in NCR is best for studying — Delhi, Noida, or Gurgaon?",
    answer: "Delhi has the strongest government colleges (IIT, AIIMS, DU, DTU, NSUT) with the lowest fees (₹22K–2.2L/yr). Gurugram is best for MBA — MDI Gurgaon plus 250+ Fortune 500 offices for internships. Noida/Greater Noida offers the widest private university choice (Amity, Bennett, Sharda, Galgotias, BIMTECH) with modern campuses and B.Tech fees of ₹80K–5L/yr. If you qualify via JEE/NEET/CUET/CAT, Delhi's government colleges beat everything on ROI.",
  },
  {
    question: "What are the fees of colleges in Delhi NCR 2026?",
    answer: "Delhi NCR college fees 2026 vary hugely by type: Government Delhi colleges — AIIMS MBBS ₹1,628/yr, DU colleges ₹22K–30K/yr, DTU/NSUT ₹1.4L–1.5L/yr, IIT Delhi ₹2.24L/yr. Private NCR universities — Galgotias/Sharda ₹1L–2.5L/yr, Amity/Bennett ₹2.5L–5L/yr. MBA — FMS ₹2.43L total (government) vs MDI ₹22.5L and IMT Ghaziabad ₹19.5L (private). Government college seats via entrance exams offer 5–10x cheaper education.",
  },
  {
    question: "Which entrance exams are needed for Delhi NCR colleges in 2026?",
    answer: "Delhi NCR admissions 2026 by exam: JEE Advanced — IIT Delhi. JEE Main (via JAC Delhi) — DTU, NSUT, IIIT Delhi, IGDTUW. NEET UG — AIIMS Delhi, VMMC, MAMC and all medical colleges. CUET — all Delhi University colleges (Miranda House, SRCC, Hindu) and Jamia. CAT — FMS Delhi, MDI Gurgaon, IMT Ghaziabad, BIMTECH (also XAT). IPU CET — GGSIPU-affiliated colleges. Private universities (Amity, Bennett, Sharda, Galgotias) hold their own entrance tests or accept JEE Main scores with direct admission options.",
  },
  {
    question: "Which are the best private colleges in Delhi NCR?",
    answer: "Best private colleges in Delhi NCR 2026: MDI Gurgaon (MBA, NIRF #9, ₹26 LPA avg), IMT Ghaziabad (PGDM, ₹17.35 LPA avg), BIMTECH Greater Noida (PGDM, ₹11.5 LPA avg), Amity University Noida (NIRF #30, multi-stream), Bennett University (Times Group, strong CSE and law), Shiv Nadar University (research-focused, Greater Noida), and Galgotias/Sharda (affordable B.Tech at ₹1L–2.5L/yr). For MBA, private NCR B-schools like MDI and IMT are genuinely comparable to newer IIMs.",
  },
  {
    question: "Which Delhi NCR colleges have the best placements in 2026?",
    answer: "Best placements in Delhi NCR 2026: FMS Delhi ₹32 LPA average (MBA), IIT Delhi ₹28 LPA (B.Tech), MDI Gurgaon ₹26 LPA (PGPM), IIIT Delhi ₹22 LPA (CSE), IMT Ghaziabad ₹17.35 LPA (PGDM), DTU ₹17 LPA, NSUT ₹14 LPA, IGDTUW ₹13 LPA. Top recruiters across NCR: Google, Microsoft, Amazon, McKinsey, BCG, Goldman Sachs. NCR's advantage: companies headquartered in Gurgaon/Noida recruit locally first, so even tier-2 NCR colleges see strong recruiter footfall.",
  },
]

export default function CollegesDelhiNCRPage() {
  const faqSchema = generateFAQSchema(faqs)
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Colleges", url: "/colleges" },
    { name: "Colleges in Delhi NCR", url: "/colleges-delhi-ncr" },
  ])
  const itemListSchema = generateItemListSchema(
    colleges.map(c => ({ name: c.name, url: collegeHref(c.slug), description: `${c.city} | NAAC ${c.naac} | ${c.fees} | ${c.streams}` }))
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      {/* Hero */}
      <div className="bg-[#0A1628] py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <nav className="flex items-center gap-2 text-xs text-blue-300 mb-4">
            <Link href="/" className="hover:text-white">Home</Link><span>/</span>
            <Link href="/colleges" className="hover:text-white">Colleges</Link><span>/</span>
            <span className="text-white">Delhi NCR</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Top Colleges in Delhi NCR {admissionYear()}
          </h1>
          <p className="text-blue-200 text-base max-w-3xl mb-6">
            Delhi NCR — covering Delhi, Noida, Greater Noida, Gurugram, Ghaziabad, and Faridabad — is one of India&apos;s biggest education hubs, with hundreds of colleges. It hosts the NIRF-ranked #1 medical college (AIIMS), #2 engineering institute (IIT Delhi) and #1 college (Miranda House), plus FMS, known for low fees and strong MBA placements. Compare all NCR colleges by fees, NIRF rank, and placements.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: "120+", label: "Delhi NCR Guides" },
              { value: "6 Cities", label: "Delhi to Gurgaon" },
              { value: "₹1,628/yr", label: "Lowest Fees (AIIMS)" },
              { value: "₹32 LPA", label: "Top Avg Placement (FMS)" },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3 text-center">
                <p className="text-xl font-extrabold text-white">{s.value}</p>
                <p className="text-xs text-blue-300 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* Quick Answer */}
        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-xl mb-8">
          <p className="text-sm font-bold text-blue-900 mb-1">Quick Answer</p>
          <p className="text-sm text-blue-800">
            Best colleges in Delhi NCR 2026: <strong>IIT Delhi</strong> (Engineering, NIRF #2), <strong>AIIMS Delhi</strong> (Medical, #1), <strong>FMS Delhi</strong> (MBA, ₹32 LPA avg), <strong>DTU &amp; NSUT</strong> (Engineering value), <strong>MDI Gurgaon</strong> (Private MBA, NIRF #9), <strong>Miranda House &amp; SRCC</strong> (Arts/Commerce, NIRF #1 &amp; #3).
          </p>
        </div>

        {/* Why Study in Delhi NCR */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Why Study in Delhi NCR 2026?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: "Every Stream's #1 Is Here", desc: "AIIMS (medical #1), Miranda House (college #1), FMS (best MBA ROI), IIT Delhi (engineering #2) — no other Indian region tops the NIRF charts across this many streams." },
              { title: "Corporate Placement Belt", desc: "Gurgaon and Noida host 400+ MNC offices — Google, Microsoft, Amazon, McKinsey. NCR students get local internships and recruiters that other cities' students travel for." },
              { title: "Government-College Fees", desc: "DU colleges at ₹22K–30K/yr, AIIMS MBBS at ₹1,628/yr, DTU at ₹1.5L/yr — NCR's government seats are India's best education bargain via CUET, JEE, and NEET." },
            ].map(w => (
              <div key={w.title} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <h3 className="font-bold text-gray-900 text-sm mb-1">{w.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* College List */}
        <h2 className="text-xl font-bold text-gray-900 mb-4">Top 15 Colleges in Delhi NCR 2026 — Ranked</h2>
        <div className="space-y-3 mb-10">
          {colleges.map((c, i) => (
            <div key={c.slug} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <Link href={collegeHref(c.slug)} className="font-bold text-gray-900 hover:text-red-700 text-sm">
                    {c.name}
                  </Link>
                  <div className="text-[10px] text-red-600 font-medium mt-0.5">{c.highlight}</div>
                  <p className="text-xs text-gray-500 mt-1">{c.city}</p>
                  <p className="text-xs text-gray-500 mt-1">Programs: {c.streams}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">NAAC {c.naac}</span>
                  {c.nirf && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">NIRF #{c.nirf}</span>}
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{c.fees}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* City Comparison Table */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Delhi vs Noida vs Gurgaon — Where Should You Study?</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-white rounded-xl shadow-sm overflow-hidden">
              <thead>
                <tr className="bg-[#0A1628] text-white">
                  <th className="text-left px-4 py-3 text-xs font-bold">Parameter</th>
                  <th className="text-left px-4 py-3 text-xs font-bold">Delhi</th>
                  <th className="text-left px-4 py-3 text-xs font-bold">Noida / Greater Noida</th>
                  <th className="text-left px-4 py-3 text-xs font-bold">Gurugram</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Best colleges", "IIT, AIIMS, DU, DTU, NSUT", "Amity, Bennett, BIMTECH, Galgotias", "MDI, IMT (nearby), GD Goenka"],
                  ["Best for", "Government seats, all streams", "Private B.Tech, wide choice", "MBA & corporate access"],
                  ["B.Tech fees", "₹1.4L–2.2L/yr (govt)", "₹80K–5L/yr (private)", "₹1.5L–4L/yr (private)"],
                  ["Top placement", "₹28 LPA (IIT Delhi)", "₹11.5 LPA (BIMTECH PGDM)", "₹26 LPA (MDI PGPM)"],
                  ["Entrance route", "JEE / NEET / CUET / CAT", "Direct + JEE Main + own tests", "CAT / XAT / direct"],
                  ["Metro access", "Full DMRC network", "Blue + Aqua Line", "Yellow Line + Rapid Metro"],
                  ["Hostel costs", "₹40K–1.4L/yr", "₹1L–1.8L/yr", "₹1.2L–2L/yr"],
                ].map(([p, d, n, g], i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <td className="px-4 py-2.5 text-xs font-medium text-gray-700">{p}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600">{d}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600">{n}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600">{g}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQs */}
        <h2 className="text-xl font-bold text-gray-900 mb-4">FAQs — Colleges in Delhi NCR 2026</h2>
        <div className="space-y-3 mb-10">
          {faqs.map((f, i) => (
            <details key={i} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm group">
              <summary className="font-semibold text-gray-900 text-sm cursor-pointer list-none flex justify-between">
                {f.question}
                <span className="text-gray-400 text-lg group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 text-sm mt-3 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>

        {/* Related Links */}
        <h2 className="text-lg font-bold text-gray-900 mb-3">Explore NCR Colleges by City &amp; Stream</h2>
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { label: "Best Colleges in Delhi", href: "/best-colleges-in-delhi" },
            { label: "Colleges in Gurugram", href: "/colleges-gurugram" },
            { label: "Colleges in Greater Noida", href: "/colleges-greater-noida" },
            { label: "Engineering Colleges Noida", href: "/engineering-colleges-noida" },
            { label: "MBA Colleges Gurgaon", href: "/mba-colleges-gurgaon" },
            { label: "MBA Colleges Noida", href: "/mba-colleges-noida" },
            { label: "Engineering Colleges Delhi", href: "/engineering-colleges-delhi" },
            { label: "Medical Colleges Delhi", href: "/medical-colleges-delhi" },
            { label: "DU Colleges", href: "/du-colleges-delhi" },
            { label: "IPU Colleges", href: "/ipu-colleges-delhi" },
            { label: "Low Fees Engineering Colleges", href: "/low-fees-engineering-colleges-delhi" },
            { label: "Colleges with Hostel", href: "/colleges-in-delhi-with-hostel" },
          ].map(l => (
            <Link key={l.href} href={l.href} className="text-xs bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 px-3 py-1.5 rounded-full border border-gray-200 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        {/* CTA — inline lead form */}
        <LeadCTASection
          source="city_page"
          heading="Confused Between Delhi, Noida, and Gurgaon Colleges?"
          subtext="Tell us your score, stream, and budget — get a personalised NCR college shortlist with real cutoffs and fees. 100% free."
        />
      </div>
    </>
  )
}
