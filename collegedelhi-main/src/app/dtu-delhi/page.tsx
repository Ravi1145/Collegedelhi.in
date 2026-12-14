import { staticMetadata } from "@/lib/pageMeta"
import { admissionYear } from "@/lib/text"
import type { Metadata } from "next"
import Link from "next/link"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"

export const generateMetadata = staticMetadata({
  title: "DTU Delhi B.Tech 2026 | Fees ₹2.97L–6.42L, CSE Cutoff & Placements",
  description: "DTU (Delhi Technological University) B.Tech 2026: NIRF #30 Engineering, fees ₹2.97L–6.42L, CSE closing rank ~11,352 (General), avg placement ₹15.45 LPA.",
  path: "/dtu-delhi",
  keywords: [
    "dtu delhi admission",
    "dtu cutoff 2026",
    "dtu fees",
    "dtu placement",
    "dtu ranking",
    "dtu cse cutoff jee main",
    "delhi technological university 2026",
    "dtu jac delhi counselling",
    "dtu eligibility",
    "dtu average package",
    "dtu vs nsut",
    "dtu btech fees total",
    "jee main dtu admission",
    "dtu hostel",
  ],
})

export const revalidate = 300

const stats = [
  { label: "NIRF Rank 2025", value: "#30", sub: "Engineering" },
  { label: "B.Tech Fees", value: "₹2.97L–6.42L", sub: "4-year programme" },
  { label: "Avg Placement", value: "₹15.45 LPA", sub: "CSE/IT ₹17–21L" },
  { label: "Highest Package", value: "₹85L domestic", sub: "₹1.8Cr international" },
  { label: "CSE Closing Rank", value: "11,352", sub: "General, JAC Delhi" },
  { label: "Admission", value: "JEE Main", sub: "via JAC Delhi" },
]

const faqs = [
  { q: "What is the DTU CSE cutoff 2026?", a: "DTU CSE closing ranks via JAC Delhi 2025 (used as the 2026 trend baseline): General — 11,352, OBC — 42,250, SC — 80,206, ST — 304,203. Outside-Delhi General category closed tighter, around rank 3,430, since DTU reserves 85% of seats for Delhi NCT candidates and only 15% for outside-Delhi candidates. Actual 2026 cutoffs are published after JEE Main 2026 results and are typically close to the prior year's trend." },
  { q: "What are the total B.Tech fees at DTU?", a: "DTU B.Tech fee range is approximately ₹2.97L–6.42L for the full 4-year programme depending on branch and category, with some sources estimating total tuition around ₹4.69L for the standard track. This is well below private engineering colleges in the NCR (₹8L–16L) while DTU maintains NIRF Engineering rank #30 nationally." },
  { q: "What is the DTU placement average?", a: "DTU's average B.Tech package is around ₹15.45 LPA overall, with CSE/IT branches averaging ₹17–21 LPA. The highest domestic package recorded was ₹85 LPA, and the highest international offer reached ₹1.8 Crore per annum. Placement outcomes vary significantly by branch — CSE, IT, and Electronics consistently lead the highest average packages at DTU." },
  { q: "How do I get admission to DTU in 2026?", a: "DTU B.Tech admission is entirely through JEE Main followed by JAC Delhi counselling (not JoSAA — DTU is not an IIT/NIT). JAC Delhi is the shared counselling process for DTU, NSUT, IIIT-Delhi, IGDTUW, and DSEU. After JEE Main 2026 results, register on jacdelhi.admissions.nic.in, fill branch/college preferences, and participate in the seat allotment rounds. Minimum eligibility is 60% aggregate in Class 12 PCM (55% for SC/ST/PwD)." },
  { q: "Is DTU better than NSUT?", a: "DTU and NSUT are closely matched Delhi NCT-run engineering universities under JAC Delhi counselling. DTU has a larger, older campus and stronger alumni network; NSUT (formerly NSIT) has historically posted tougher CSE cutoffs in several recent JAC Delhi rounds and is often seen as slightly stronger in placements for top branches. Both are strong choices — the practical decision usually comes down to your JAC Delhi rank and specific branch preference rather than a clear overall winner." },
  { q: "Does DTU accept JEE Main or JEE Advanced?", a: "DTU admission is based on JEE Main only, through JAC Delhi counselling — DTU does not use JEE Advanced or JoSAA, unlike the IITs. This is a common point of confusion since DTU is a well-known engineering university; it remains a state university, not a centrally-funded institute, so its seats are filled through the separate Delhi-specific JAC Delhi process." },
]

export default function DTUDelhiPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Engineering Colleges Delhi", url: "/engineering-colleges-delhi" },
    { name: "DTU Delhi", url: "/dtu-delhi" },
  ])
  const collegeSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Delhi Technological University",
    alternateName: "DTU",
    url: "https://dtu.ac.in",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shahbad Daulatpur, Bawana Road",
      addressLocality: "Delhi",
      addressRegion: "Delhi",
      postalCode: "110042",
      addressCountry: "IN",
    },
    sameAs: ["https://dtu.ac.in", "https://en.wikipedia.org/wiki/Delhi_Technological_University"],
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
              <span className="text-white/90">DTU Delhi</span>
            </nav>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-xs bg-green-500/20 text-green-300 px-3 py-1 rounded-full font-semibold">NIRF #30 Engineering</span>
              <span className="text-xs bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full font-semibold">Govt — Delhi NCT</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full font-semibold">JAC Delhi</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
              DTU Delhi — Delhi Technological University {admissionYear()}
            </h1>
            <p className="text-white/80 text-lg max-w-3xl mb-6">
              One of Delhi's most established government engineering universities: B.Tech fees ₹2.97L–6.42L, CSE closing rank ~11,352 (General, JAC Delhi), average placement ₹15.45 LPA. Admission via JEE Main and JAC Delhi counselling — not JoSAA.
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
            <h2 className="text-lg font-bold text-gray-900 mb-2">What is DTU Delhi?</h2>
            <p className="text-gray-700 leading-relaxed text-sm">
              DTU (Delhi Technological University) is a Delhi NCT government engineering university, ranked #30 nationally in NIRF Engineering 2025. B.Tech fees range ₹2.97L–6.42L for the 4-year programme. Admission is through JEE Main and JAC Delhi counselling — the same shared process as NSUT, IIIT-Delhi, and IGDTUW — not JoSAA. Average placement is ₹15.45 LPA overall, with CSE/IT branches averaging ₹17–21 LPA and a highest recorded domestic package of ₹85 LPA.
            </p>
          </section>

          {/* Cutoff table */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">DTU CSE Cutoff 2026 — Category-wise (JAC Delhi)</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-[#0A1628] text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Closing Rank (2025)</th>
                    <th className="px-4 py-3 text-left">Quota</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["General (Delhi)", "11,352", "85% Delhi NCT seats"],
                    ["General (Outside Delhi)", "~3,430", "15% Outside-Delhi seats"],
                    ["OBC", "42,250", "Delhi NCT seats"],
                    ["SC", "80,206", "Delhi NCT seats"],
                    ["ST", "304,203", "Delhi NCT seats"],
                  ].map(([cat, rank, quota], i) => (
                    <tr key={cat} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-3 font-semibold text-gray-800">{cat}</td>
                      <td className="px-4 py-3 font-bold text-red-700">{rank}</td>
                      <td className="px-4 py-3 text-gray-600">{quota}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">* CSE closing ranks shown, JAC Delhi 2025 final round — the most competitive branch at DTU. Other branches (IT, ECE, Mechanical, Civil) close at higher (less competitive) ranks. 2026 figures published after JEE Main 2026 results.</p>
          </section>

          {/* Fees */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">DTU B.Tech Fees 2026</h2>
            <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
              <div className="flex justify-between py-2 border-b border-green-100">
                <span className="text-gray-700">Fee range (4-year programme)</span>
                <span className="font-bold text-green-700">₹2.97L – ₹6.42L</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-700">Approx. total tuition (standard track)</span>
                <span className="font-semibold text-gray-900">~₹4.69L</span>
              </div>
            </div>
            <div className="mt-3 bg-yellow-50 border border-yellow-100 rounded-xl p-4 text-sm text-gray-700">
              Fees vary by branch and category. As a Delhi NCT government university, DTU's fees sit well below private NCR engineering colleges (₹8L–16L range) while holding a nationally ranked NIRF Engineering position.
            </div>
          </section>

          {/* Placement */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">DTU Placement — Key Numbers</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Average Package (overall)", value: "₹15.45 LPA" },
                { label: "CSE/IT Average", value: "₹17–21 LPA" },
                { label: "Highest Domestic", value: "₹85 LPA" },
                { label: "Highest International", value: "₹1.8 Cr" },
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
            <h2 className="text-2xl font-bold text-gray-900 mb-5">DTU Admission Process 2026</h2>
            <div className="space-y-4">
              {[
                { step: "1", title: "Appear for JEE Main 2026", desc: "DTU admission is based entirely on JEE Main — not JEE Advanced. Register at jeemain.nta.nic.in. A strong JEE Main percentile/rank is what determines your JAC Delhi eligibility." },
                { step: "2", title: "Register for JAC Delhi Counselling", desc: "After JEE Main results, register at jacdelhi.admissions.nic.in. JAC Delhi is the shared counselling body for DTU, NSUT, IIIT-Delhi, IGDTUW, and DSEU — one registration covers all five institutions." },
                { step: "3", title: "Fill Branch & College Preferences", desc: "Rank your preferred branches and colleges in order. DTU reserves 85% of seats for Delhi NCT (home-state) candidates and 15% for outside-Delhi candidates — your category (Delhi/Outside-Delhi) significantly affects your effective cutoff." },
                { step: "4", title: "Seat Allotment Rounds", desc: "JAC Delhi runs multiple counselling rounds. Check seat allotment results, and either accept and freeze your seat or float/slide to a preferred choice in a later round, per JAC Delhi's rules." },
                { step: "5", title: "Document Verification & Fee Payment", desc: "Complete online document verification and pay the seat confirmation fee within the deadline. Report to DTU campus for physical verification as scheduled by JAC Delhi." },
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
            <h2 className="text-2xl font-bold text-gray-900 mb-5">DTU Delhi FAQ 2026</h2>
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
                { label: "DTU vs NSUT", href: "/dtu-vs-nsut" },
                { label: "IIT Delhi vs DTU", href: "/iit-delhi-vs-dtu" },
                { label: "DTU vs IIIT Delhi", href: "/dtu-vs-iiit-delhi" },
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
            <h2 className="text-2xl font-extrabold mb-2">Targeting DTU for B.Tech 2026?</h2>
            <p className="text-white/85 mb-5 text-sm">Check your JEE Main rank against DTU's branch-wise cutoffs — free in 2 minutes.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/counselling" className="bg-white text-red-700 font-bold px-6 py-3 rounded-xl hover:bg-red-50 transition-colors text-sm">
                Free JAC Delhi Counselling
              </Link>
              <Link href="/predictor" className="border-2 border-white text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors text-sm">
                Check Your JEE Main Chances
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
