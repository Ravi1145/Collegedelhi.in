import type { Metadata } from "next"
import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import SEOLandingPage from "@/components/seo/SEOLandingPage"
import { SITE_URL } from "@/lib/site"

export const generateMetadata = staticMetadata({
  title: "Science colleges in Delhi 2026 | BSc, MSc Colleges",
  description: "Top science colleges in Delhi for BSc and MSc 2026. Miranda House, Hindu College, Sri Venkateswara College -- compare fees, NAAC grades",
  path: "/science-colleges-delhi",
  keywords: ["science colleges Delhi", "bsc colleges Delhi 2026", "msc colleges Delhi", "best science College Delhi", "physics chemistry biology Delhi"],
})

export const revalidate = 300

const colleges = [
  { name: "Miranda House", location: "North Campus, Delhi", naac: "A++", fees: "DU government fee structure", placement: "Research & Govt", slug: "miranda-house" },
  { name: "Hindu College, University of Delhi", location: "North Campus, Delhi", naac: "A+", fees: "DU government fee structure", placement: "Government Aided", slug: "hindu-college-university-of-delhi" },
  { name: "Sri Venkateswara College", location: "South Campus, Delhi", naac: "A", fees: "DU government fee structure", placement: "Government Aided", slug: "sri-venkateswara-college" },
]

const faqs = [
  { q: "Which is the best science college in Delhi for BSc?", a: "Miranda House College (NAAC A+, est. 1885) is widely considered the best science college in Delhi for BSc programs in Physics, Chemistry, Mathematics, and Biology. Its government status keeps fees under ₹60,000/year with excellent faculty." },
  { q: "What BSc programs are available in Delhi science colleges?", a: "Delhi science colleges offer BSc in Physics, Chemistry, Mathematics, Biology, Computer Science, Statistics, Microbiology, Biotechnology, Environmental Science, Electronics, and Information Technology. Each college offers a different mix, so check its prospectus for the exact BSc programs." },
  { q: "What is the career scope after BSc from Delhi colleges?", a: "BSc graduates from Delhi can pursue: MSc/MTech (research pathway), MBA (management pivot), B.Ed. (teaching career), government competitive exams (UPSC, SSC), pharma industry (quality control, R&D), IT industry (BSc CS/IT), and higher studies abroad." },
  { q: "What is the admission process for BSc in Delhi?", a: "Delhi University admits BSc students through CUET UG scores on the DU CSAS portal, with Class 12 Science marks deciding eligibility. Cut-offs for popular colleges such as Miranda House and Hindu College are high and change every year, so check the latest CSAS cut-off lists. Some other universities and autonomous colleges run their own entrance tests." },
  { q: "Are there any residential science colleges in Delhi?", a: "Miranda House has hostel facilities for outstation students. Most government colleges have limited hostel capacity, so apply promptly after admission. Private universities like Amity typically have full campus residential facilities." },
]

export default function ScienceCollegesDELHIPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Science colleges in Delhi", url: "/science-colleges-delhi" },
  ])
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Science colleges in Delhi 2026",
    numberOfItems: colleges.length,
    itemListElement: colleges.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `${SITE_URL}${collegeHref(c.slug)}`,
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <SEOLandingPage
        breadcrumb={[{ label: "Science colleges in Delhi", href: "/science-colleges-delhi" }]}
        h1="Science colleges in Delhi 2026"
        subtitle="Find the best BSc and MSc science colleges in Delhi. Compare fees, NAAC grades, research facilities, and career pathways for Physics, Chemistry, Biology, and more."
        heroStats={[
          { value: "30+", label: "Science Colleges" },
          { value: "₹18K/yr", label: "Min Fees (Govt)" },
          { value: "NAAC A+", label: "Top Rating" },
          { value: "CUET UG", label: "DU Admission Basis" },
        ]}
        introHeading="Science colleges in Delhi: Academic Excellence Since 1885"
        introParagraphs={[
          "Delhi has one of India's most distinguished science education traditions, anchored by Miranda House College (established 1885) and Hindu College (established 1916) -- both NAAC A+ institutions that have produced distinguished scientists, Nobel laureate researchers, and senior government officials. These institutions continue to offer world-class science education at government-aided fees.",
          "BSc programs in Delhi cover the full spectrum of natural and applied sciences: Physics, Chemistry, Mathematics, Biology, Computer Science, Statistics, Microbiology, and Biotechnology. Delhi's research institutes and pharmaceutical and IT companies create pathways for science graduates.",
          "Beyond University of Delhi's constituent colleges, private institutions like Amity University also offer science programs with additional infrastructure investment. Students should weigh the lower government fees and academic reputation of DU colleges against the campus facilities of private options.",
        ]}
        colleges={colleges}
        whyHeading="Why Study Science in Delhi?"
        whyPoints={[
          { title: "World-Class Research Institutes Nearby", description: "Delhi hosts IISER (Institute of Science Education and Research), NCL (National Chemical Laboratory), NCCS, CSIR-NCL, and TIFR -- offering BSc students internship and project work opportunities at national research centers." },
          { title: "Pharmaceutical & Research Industry Access", description: "Delhi NCR's pharmaceutical and biotech sector creates career pathways for Chemistry, Microbiology, and Biotechnology graduates." },
          { title: "IISER Delhi Pathway", description: "High-performing BSc students from Delhi colleges can qualify for IISER Delhi integrated PhD programs, one of India's most prestigious science research pathways, through IISER aptitude test (IAT)." },
          { title: "Affordable Quality Education", description: "Government science colleges in Delhi charge ₹18,000-60,000/year for undergraduate programs with NAAC A+ quality -- making quality science education accessible to all income groups." },
          { title: "GRE & Abroad Opportunities", description: "Science graduates from Delhi colleges routinely pursue MS/PhD programs in USA, Europe, and Australia. Strong laboratory and research exposure helps students prepare for competitive GRE scores." },
          { title: "IT & Data Science Crossover", description: "BSc Computer Science and Statistics graduates from Delhi colleges are increasingly hired by IT companies (Infosys, TCS, Wipro) and data analytics firms at ₹4-8 LPA -- comparable to engineering graduates." },
        ]}
        admissionHeading="BSc Admission Process in Delhi Science Colleges 2026"
        admissionSteps={[
          { step: "1", title: "Clear Class 12 Science with Good Marks", description: "Class 12 Science marks decide eligibility, and DU seats are allocated on CUET UG scores. PCM/PCB stream with Mathematics for BSc CS/Statistics. Biology for BSc Microbiology/Biotechnology." },
          { step: "2", title: "Track CUET UG Results", description: "CUET UG results are published by NTA. Your CUET score in the relevant subjects, together with Class 12 eligibility, determines your rank for DU BSc seat allocation." },
          { step: "3", title: "Apply on DU Online Admission Portal", description: "DU opens the CSAS admission portal after CUET UG results. Register, fill form, upload mark sheet, and select preferred colleges and courses in order. Application is free for most government colleges." },
          { step: "4", title: "Check Merit List & Confirm Admission", description: "Colleges publish merit lists (1st, 2nd, 3rd) on their websites. If selected, confirm admission by paying fees within the deadline (usually 3-5 days). Bring original documents for verification." },
          { step: "5", title: "Explore MSc Options Early", description: "Plan your MSc pathway from BSc year 1. Research IIT-JAM, IISER IAT, GATE (for MTech), and state CET for MSc admissions. Maintaining 70%+ in BSc opens multiple prestigious PG pathways." },
        ]}
        faqs={faqs}
        ctaHeading="Find the Best Science College in Delhi for Your Interests"
        ctaSubtext="Whether you want research, pharma careers, or IT crossover -- our counsellors will help you find the right science college in Delhi matching your Class 12 and CUET scores and career goals."
      relatedGuides={[
        { label: "Arts & Science colleges in Delhi", href: "/arts-colleges-delhi", icon: "" },
        { label: "Commerce colleges in Delhi", href: "/commerce-colleges-delhi", icon: "" },
        { label: "BCA colleges in Delhi", href: "/bca-colleges-delhi", icon: "" },
        { label: "BBA colleges in Delhi", href: "/bba-colleges-delhi", icon: "" },
        { label: "BSc IT colleges in Delhi", href: "/bsc-it-colleges-delhi", icon: "" },
        { label: "Law colleges in Delhi", href: "/law-colleges-delhi", icon: "⚖️" },
        { label: "Design colleges in Delhi", href: "/design-colleges-delhi", icon: "" },
      ]}
      />
    </>
  )
}

