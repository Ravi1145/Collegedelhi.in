import { staticMetadata } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import type { Metadata } from "next"
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"

export const generateMetadata = staticMetadata({
  title: "IIT Delhi B.Tech 2026 | NIRF #2 Engineering, Fees, JEE Advanced Cutoff",
  description: "IIT Delhi B.Tech 2026: NIRF #2 Engineering (Rank #4 Overall), fees up to ₹8.63L, CSE closing rank 126 (General, JoSAA), avg placement ₹25.9 LPA.",
  path: "/iit-delhi",
  keywords: [
    "iit delhi admission",
    "iit delhi cutoff 2026",
    "iit delhi fees",
    "iit delhi placement",
    "iit delhi ranking",
    "iit delhi cse cutoff jee advanced",
    "indian institute of technology delhi 2026",
    "iit delhi josaa counselling",
    "iit delhi eligibility",
    "iit delhi average package",
    "iit delhi vs dtu",
    "iit delhi btech fees total",
    "jee advanced iit delhi admission",
    "iit delhi hostel",
  ],
})

export const revalidate = 300

const stats = [
  { label: "NIRF Rank 2025", value: "#2", sub: "Engineering (Overall #4)" },
  { label: "B.Tech Fees", value: "Up to ₹8.63L", sub: "4-year, income-based" },
  { label: "Avg Placement", value: "₹25.9 LPA", sub: "Median ₹19 LPA" },
  { label: "Highest Package", value: "₹4.3 Cr", sub: "2024–25 batch" },
  { label: "CSE Closing Rank", value: "126", sub: "General, JoSAA final round" },
  { label: "Admission", value: "JEE Advanced", sub: "via JoSAA" },
]

const faqs = [
  { q: "What is the IIT Delhi CSE cutoff 2026?", a: "IIT Delhi CSE closing ranks via JoSAA 2025 final round (used as the 2026 trend baseline): General — AIR 126, EWS — 145, OBC-NCL — 210, SC — 512, ST — 1,245. These are JEE Advanced All-India Ranks, not JEE Main ranks — IIT Delhi admits only through JEE Advanced. Actual 2026 cutoffs are released after JEE Advanced 2026 results and JoSAA counselling." },
  { q: "What are the total B.Tech fees at IIT Delhi?", a: "IIT Delhi B.Tech fees range from ₹62,550 (SC/ST/PwD, and General-category families with income under ₹1L are fully exempt) up to ₹8.63 Lakhs total for General-category students with family income above ₹5 Lakhs. Tuition alone is approximately ₹1 lakh per semester for fee-paying General category students; the fee-waiver structure means actual cost varies significantly by family income and category." },
  { q: "What is the IIT Delhi placement average?", a: "IIT Delhi's average B.Tech package for the 2024–25 season was ₹25.9 LPA, with a median package of ₹19 LPA — the gap reflects a small number of very high offers pulling the average up. The highest package recorded was ₹4.3 Crore. Over 1,200 job offers were made during the season, with Computer Science and related branches typically leading average packages." },
  { q: "How do I get admission to IIT Delhi in 2026?", a: "IIT Delhi admission requires clearing JEE Main first (top ~2.5 lakh rank holders nationally become eligible), then appearing for and qualifying JEE Advanced 2026 — expected in May 2026. After JEE Advanced results, register on the JoSAA portal (josaa.nic.in), fill branch and institute preferences, and participate in up to 6 rounds of JoSAA counselling. Total B.Tech seat intake at IIT Delhi is approximately 1,239." },
  { q: "Is IIT Delhi better than DTU?", a: "IIT Delhi and DTU are not close competitors on paper — IIT Delhi is a centrally-funded Institute of National Importance ranked NIRF Engineering #2, admitting via the much more selective JEE Advanced, while DTU is a Delhi NCT state university ranked #30, admitting via JEE Main through JAC Delhi. IIT Delhi's placement average (₹25.9 LPA) and brand recognition are substantially higher. DTU remains a strong, more accessible option for students who don't clear JEE Advanced, at a fraction of the fees for comparable core-engineering outcomes." },
  { q: "Does IIT Delhi require JEE Main or JEE Advanced?", a: "IIT Delhi admission requires JEE Advanced, which itself requires first qualifying JEE Main and ranking within the top roughly 2.5 lakh candidates nationally to become eligible to sit for JEE Advanced. JEE Main alone is not sufficient for any IIT — this is the single biggest difference between IIT Delhi and Delhi NCT institutions like DTU or NSUT, which admit through JEE Main only." },
]

export default function IITDelhiPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Engineering Colleges Delhi", url: "/engineering-colleges-delhi" },
    { name: "IIT Delhi", url: "/iit-delhi" },
  ])
  const collegeSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Indian Institute of Technology Delhi",
    alternateName: "IIT Delhi",
    url: "https://home.iitd.ac.in",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Hauz Khas",
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      postalCode: "110016",
      addressCountry: "IN",
    },
    sameAs: ["https://home.iitd.ac.in", "https://en.wikipedia.org/wiki/Indian_Institute_of_Technology_Delhi"],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collegeSchema) }} />

      <main className="bg-white min-h-screen">
        {/* Hero */}
        <section className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
          <div className="max-w-5xl mx-auto">
            <nav className="text-sm text-white/60 mb-4 flex flex-wrap gap-1 items-center">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>›</span>
              <Link href="/engineering-colleges-delhi" className="hover:text-white">Engineering Colleges Delhi</Link>
              <span>›</span>
              <span className="text-white/90">IIT Delhi</span>
            </nav>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-xs bg-green-500/20 text-green-300 px-3 py-1 rounded-full font-semibold">NIRF #2 Engineering</span>
              <span className="text-xs bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full font-semibold">Institute of National Importance</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full font-semibold">JoSAA</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
              IIT Delhi — Indian Institute of Technology Delhi {admissionYear()}
            </h1>
            <p className="text-white/80 text-lg max-w-3xl mb-6">
              India's #2 ranked engineering institute (NIRF 2025): B.Tech fees up to ₹8.63L, CSE closing rank 126 (General, JoSAA), average placement ₹25.9 LPA. Admission via JEE Advanced and JoSAA counselling only.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {stats.map(s => (
                <div key={s.label} className="bg-white/10 rounded-xl p-3 text-center">
                  <div className="text-white font-extrabold text-xl">{s.value}</div>
                  <div className="text-white/60 text-xs mt-0.5">{s.label}</div>
                  <div className="text-white/40 text-[10px]">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 py-10 space-y-12">

          {/* AEO Quick Answer */}
          <section className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">What is IIT Delhi?</h2>
            <p className="text-gray-700 leading-relaxed text-sm">
              IIT Delhi is a centrally-funded Institute of National Importance, ranked #2 nationally in NIRF Engineering 2025 (#4 Overall category). B.Tech fees range from full exemption for low-income and SC/ST/PwD students up to ₹8.63L total for higher-income General category students. Admission is exclusively through JEE Advanced and JoSAA counselling — JEE Main alone does not qualify. Average placement is ₹25.9 LPA (median ₹19 LPA), with a highest recorded package of ₹4.3 Crore.
            </p>
          </section>

          {/* Cutoff table */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">IIT Delhi CSE Cutoff 2026 — Category-wise (JoSAA)</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-[#0A1628] text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Closing Rank (2025, JEE Advanced AIR)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["General", "126"],
                    ["EWS", "145"],
                    ["OBC-NCL", "210"],
                    ["SC", "512"],
                    ["ST", "1,245"],
                  ].map(([cat, rank], i) => (
                    <tr key={cat} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-3 font-semibold text-gray-800">{cat}</td>
                      <td className="px-4 py-3 font-bold text-red-700">{rank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">* CSE closing ranks shown, JoSAA 2025 final round — the most competitive branch at IIT Delhi. Ranks are JEE Advanced All-India Ranks. Other branches close at higher (less competitive) ranks. 2026 figures published after JEE Advanced 2026 and JoSAA counselling.</p>
          </section>

          {/* Fees */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">IIT Delhi B.Tech Fees 2026</h2>
            <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
              <div className="flex justify-between py-2 border-b border-green-100">
                <span className="text-gray-700">SC / ST / PwD</span>
                <span className="font-bold text-green-700">₹62,550 total</span>
              </div>
              <div className="flex justify-between py-2 border-b border-green-100">
                <span className="text-gray-700">General, family income &gt; ₹5L</span>
                <span className="font-bold text-green-700">Up to ₹8.63L total</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-700">Tuition (fee-paying, per semester)</span>
                <span className="font-semibold text-gray-900">~₹1L</span>
              </div>
            </div>
            <div className="mt-3 bg-yellow-50 border border-yellow-100 rounded-xl p-4 text-sm text-gray-700">
              IITs operate an income-based fee waiver structure — General category students from families earning under ₹1L/year are fully exempt from tuition. Actual cost depends heavily on category and family income, not a single flat fee.
            </div>
          </section>

          {/* Placement */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">IIT Delhi Placement — Key Numbers</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Average Package", value: "₹25.9 LPA" },
                { label: "Median Package", value: "₹19 LPA" },
                { label: "Highest Package", value: "₹4.3 Cr" },
                { label: "Job Offers (2024–25)", value: "1,200+" },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-red-700 font-extrabold text-lg">{s.value}</div>
                  <div className="text-gray-500 text-xs mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Admission steps */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-5">IIT Delhi Admission Process 2026</h2>
            <div className="space-y-4">
              {[
                { step: "1", title: "Qualify JEE Main 2026", desc: "You must first appear for JEE Main and rank among the top ~2.5 lakh candidates nationally to become eligible for JEE Advanced. JEE Main alone does not grant admission to any IIT." },
                { step: "2", title: "Appear for JEE Advanced 2026", desc: "JEE Advanced 2026 is expected around May 2026. This is the sole admission test for all 23 IITs, including IIT Delhi — a separate, more difficult exam from JEE Main." },
                { step: "3", title: "Register for JoSAA Counselling", desc: "JoSAA registration typically opens in early June, shortly after JEE Advanced results. Register at josaa.nic.in using your JEE Advanced credentials." },
                { step: "4", title: "Fill Institute & Branch Preferences", desc: "Rank IIT Delhi and your preferred branches (CSE, Electrical, Mechanical, etc.) in order of preference. JoSAA runs up to 6 rounds of seat allotment between June and July." },
                { step: "5", title: "Seat Acceptance & Verification", desc: "Pay the JoSAA seat acceptance fee online, complete online document verification, then report to IIT Delhi for physical verification and final fee payment within the given deadline." },
              ].map(s => (
                <div key={s.step} className="flex gap-4 bg-gray-50 rounded-2xl p-5">
                  <div className="w-10 h-10 bg-[#0A1628] text-white rounded-xl flex items-center justify-center font-extrabold text-lg shrink-0">{s.step}</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{s.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-5">IIT Delhi FAQ 2026</h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <details key={i} className="group border border-gray-200 rounded-xl overflow-hidden">
                  <summary className="flex justify-between items-center px-5 py-4 cursor-pointer font-semibold text-gray-900 hover:bg-gray-50 list-none text-sm">
                    {faq.q}
                    <span className="text-gray-400 group-open:rotate-90 transition-transform shrink-0 ml-2">›</span>
                  </summary>
                  <div className="px-5 pb-4 text-gray-600 text-sm leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>

          {/* Related links */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related Engineering Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: "Engineering Colleges Delhi 2026", href: "/engineering-colleges-delhi" },
                { label: "IIT Delhi vs DTU", href: "/iit-delhi-vs-dtu" },
                { label: "DTU Delhi", href: "/dtu-delhi" },
                { label: "DTU vs NSUT", href: "/dtu-vs-nsut" },
                { label: "JEE Main Colleges Delhi", href: "/jee-colleges-delhi" },
                { label: "B.Tech Colleges Delhi", href: "/btech-colleges-delhi" },
                { label: "Government Colleges Delhi", href: "/government-colleges-delhi" },
                { label: "Engineering Colleges Delhi — Placement", href: "/engineering-colleges-delhi-placement" },
                { label: "College Predictor", href: "/predictor" },
              ].map(({ label, href }) => (
                <Link key={href} href={href} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 px-4 py-3 hover:border-red-200 hover:shadow-sm transition-all group">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-red-700 transition-colors">{label}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="bg-gradient-to-r from-red-600 to-red-700 rounded-3xl p-8 text-white text-center">
            <h2 className="text-2xl font-extrabold mb-2">Targeting IIT Delhi for B.Tech 2026?</h2>
            <p className="text-white/85 mb-5 text-sm">Check your JEE Advanced rank against IIT Delhi's branch-wise cutoffs — free in 2 minutes.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/counselling" className="bg-white text-red-700 font-bold px-6 py-3 rounded-xl hover:bg-red-50 transition-colors text-sm">
                Free JoSAA Counselling Guidance
              </Link>
              <Link href="/predictor" className="border-2 border-white text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors text-sm">
                Check Your JEE Advanced Chances
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
