import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import type { Metadata } from "next"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import SEOLandingPage from "@/components/seo/SEOLandingPage"
import { SITE_URL } from "@/lib/site"

export const generateMetadata = staticMetadata({
  title: "IPU Colleges List 2026 — Top GGSIPU Colleges, Fees & Cutoffs",
  description:
    "Top IP University (GGSIPU) affiliated colleges in Delhi 2026: MAIT, MSIT, BPIT, VIPS & more. JEE Main cutoffs for B.Tech, CAT/CMAT for MBA, fees from ₹95K/yr.",
  path: "/ipu-colleges-delhi",
  keywords: ["IP University colleges", "GGSIPU affiliated colleges 2026", "IPU colleges Delhi list", "best IP university college Delhi", "IP university admission 2026", "MAIT MSIT BPIT cutoff"],
})

export const revalidate = 300

// Genuine GGSIPU affiliates only — DTU, NSUT and IGDTUW are separate state
// universities (JAC Delhi counselling), NOT IPU colleges. Figures mirror
// src/data/delhiCollegesData.ts. Slugs stay empty until the backend publishes
// these profiles — SEOLandingPage renders unlinked names for empty slugs.
const colleges = [
  { name: "MAIT (Maharaja Agrasen Institute of Technology)", location: "Rohini Sector 22, Delhi", naac: "A", fees: "₹1.5L–2.2L/yr", placement: "₹7.5 LPA avg", slug: "" },
  { name: "MSIT (Maharaja Surajmal Institute of Technology)", location: "Janakpuri West, Delhi", naac: "A", fees: "₹1.6L–2.2L/yr", placement: "₹8.5 LPA avg", slug: "" },
  { name: "VIPS (Vivekananda Institute of Professional Studies)", location: "Pitampura, Delhi", naac: "A", fees: "₹1.3L–2L/yr", placement: "₹7 LPA avg", slug: "" },
  { name: "BPIT (Bhagwan Parshuram Institute of Technology)", location: "Rohini Sector 17, Delhi", naac: "A", fees: "₹1.4L–2L/yr", placement: "₹7 LPA avg", slug: "" },
  { name: "GTBIT (Guru Tegh Bahadur Institute of Technology)", location: "Rajouri Garden, West Delhi", naac: "B+", fees: "₹1.5L–2L/yr", placement: "₹6.5 LPA avg", slug: "" },
  { name: "HMR Institute of Technology & Management", location: "Hamidpur, North Delhi", naac: "B", fees: "₹95K–1.5L/yr", placement: "₹5.5 LPA avg", slug: "" },
]

const faqs = [
  { q: "How many colleges are affiliated to IP University (GGSIPU)?", a: "IP University (Guru Gobind Singh Indraprastha University) has 100+ affiliated institutes across Delhi NCR offering Engineering, MBA, Law, BCA, BBA, Nursing, Architecture, and Mass Communication programs, plus its own university schools (USICT, USMS, USLLS) on the Dwarka campus. Top engineering affiliates include MAIT, MSIT, BPIT, GTBIT, and VIPS." },
  { q: "Are DTU, NSUT and IGDTUW part of IP University?", a: "No — this is a common confusion. DTU, NSUT, and IGDTUW are independent state universities with their own admissions through JAC Delhi counselling (JEE Main based). They are NOT affiliated to GGSIPU. IP University's own top engineering options are USICT (its Dwarka campus school) and affiliates like MAIT and MSIT." },
  { q: "What is the cutoff for top IPU engineering colleges 2026?", a: "IPU B.Tech admission uses JEE Main scores through IPU's centralized counselling. Based on recent rounds, MAIT CSE closes roughly in the 94–97 percentile range, MSIT CSE around 93–95, and BPIT/GTBIT slightly lower — cutoffs vary by year, category, and round, so check the official IPU counselling rounds for exact closing ranks." },
  { q: "What is the fee for IP University colleges?", a: "IPU-affiliated private engineering colleges charge roughly ₹95K–₹2.2L per year (HMR is the cheapest at ~₹95K/yr; MAIT/MSIT ~₹1.5–2.2L/yr). University schools on the Dwarka campus charge lower, government-regulated fees. MBA at affiliates runs ~₹80K–₹1.5L/yr. Verify the current fee structure on ipu.ac.in before applying." },
  { q: "How do I apply for IP University admission 2026?", a: "Register at ipu.admissions.nic.in. B.Tech: JEE Main score is used directly — no separate IPU CET for engineering. MBA: CAT/CMAT scores (as per the latest notification). Law: CLAT scores are used per recent IPU notifications. Other programs (BCA, BBA, B.Com, allied health) use IPU CET subject exams. Counselling is centralized on the IPU portal after results." },
]

export default function IPUCollegesDelhiPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "IP University Colleges Delhi", url: "/ipu-colleges-delhi" },
  ])
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "IP University (GGSIPU) Affiliated Colleges List 2026",
    numberOfItems: colleges.length,
    itemListElement: colleges.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.slug ? { url: `${SITE_URL}${collegeHref(c.slug)}` } : {}),
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <SEOLandingPage
        breadcrumb={[{ label: "IP University Colleges Delhi", href: "/ipu-colleges-delhi" }]}
        h1="IP University (GGSIPU) Colleges List 2026 – Complete Guide"
        subtitle="Top IP University affiliated colleges in Delhi with JEE Main cutoffs, fees, placements, and the 2026 admission process for Engineering, MBA, Law & more."
        heroStats={[
          { value: "100+", label: "Affiliated Institutes" },
          { value: "JEE Main", label: "B.Tech Admission" },
          { value: "CAT/CMAT", label: "MBA Admission" },
          { value: "₹95K–2.2L", label: "Annual Fees (Engg)" },
        ]}
        introHeading="IP University Affiliated Colleges: Complete List 2026"
        introParagraphs={[
          "Guru Gobind Singh Indraprastha University (GGSIPU / IP University) is Delhi's largest affiliating university, with 100+ institutes and its own university schools (USICT for engineering, USMS for management, USLLS for law) at the Dwarka campus. Affiliates span Engineering, MBA, Law, BCA, BBA, Nursing, Architecture, Mass Communication, and Education programs.",
          "One important clarification: DTU, NSUT, and IGDTUW are independent state universities that admit through JAC Delhi counselling — they are not IPU colleges. IP University's strongest engineering options are USICT and affiliates like MAIT (Rohini), MSIT (Janakpuri), BPIT, and GTBIT, which consistently place graduates at ₹5.5–8.5 LPA averages per their placement reports.",
          "IP University admission 2026 uses JEE Main scores directly for B.Tech (no separate IPU CET for engineering), CAT/CMAT for MBA, CLAT for law, and IPU CET subject exams for most other programs. Counselling is centralized and merit-based on the IPU portal — seats are allocated strictly by score and preference order.",
        ]}
        colleges={colleges}
        whyHeading="Why Choose an IP University College?"
        whyPoints={[
          { title: "Regulated Fees, Delhi Location", description: "IPU is a Delhi Government university and affiliate fees are state-regulated — roughly ₹95K–₹2.2L/yr for engineering versus ₹3–5L/yr at private universities in NCR, without leaving Delhi." },
          { title: "Solid Placement Records", description: "Top affiliates hold their own: MSIT averages ~₹8.5 LPA and MAIT ~₹7.5 LPA per recent placement reports, with recruiters like Microsoft, Amazon, Infosys, and TCS visiting IPU campuses." },
          { title: "JEE Main Direct Admission", description: "No extra entrance exam for B.Tech — your JEE Main score is used directly in IPU counselling. A mid-range JEE percentile that misses DTU/NSUT via JAC Delhi can still secure MAIT or MSIT CSE." },
          { title: "Breadth Beyond Engineering", description: "IPU's network covers Law (via CLAT), MBA (CAT/CMAT), journalism, nursing, physiotherapy and more — VIPS alone offers Law, BCA, BBA, and Mass Communication in one Pitampura campus." },
        ]}
        faqs={faqs}
      />
    </>
  )
}
