import type { Metadata } from "next"
import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import SEOLandingPage from "@/components/seo/SEOLandingPage"
import { SITE_URL } from "@/lib/site"

export const generateMetadata = staticMetadata({
  title: "Low Fee colleges in Delhi 2026",
  description: "Best affordable colleges in Delhi with low fees under ₹1L per year",
  path: "/low-fee-colleges-delhi",
  keywords: ["low fee colleges Delhi", "affordable colleges Delhi 2026", "cheap colleges Delhi", "colleges under 1 lakh Delhi", "government colleges Delhi fees"],
})

export const revalidate = 300

const colleges = [
  { name: "Delhi Technological University (DTU)", location: "Rohini, Delhi", naac: "A+", fees: "Government fee structure", placement: "Strong placement record", slug: "dtu-delhi" },
  { name: "Miranda House", location: "North Campus, Delhi", naac: "A++", fees: "DU government fee structure", placement: "Govt. College", slug: "miranda-house" },
  { name: "Hindu College, University of Delhi", location: "North Campus, Delhi", naac: "A+", fees: "DU government fee structure", placement: "Govt. College", slug: "hindu-college-university-of-delhi" },
  { name: "Shri Ram College of Commerce (SRCC)", location: "North Campus, Delhi", naac: "A+", fees: "DU government fee structure", placement: "Strong placement record", slug: "shri-ram-college-of-commerce" },
]

const faqs = [
  { q: "Which is the cheapest college in Delhi with good quality?", a: "Miranda House College and Hindu College are among the cheapest colleges in Delhi (₹15,000-50,000/year) with NAAC A+ grade and strong academic reputations. For engineering, DTU Delhi offers government-aided seats at ₹80,000/year with India-ranked quality." },
  { q: "Are there free colleges in Delhi?", a: "No completely free colleges, but several government-aided colleges have extremely low fees. Additionally, merit scholarships, EBC scholarships, and central government scholarships can effectively cover 100% fees for eligible students at these low-fee institutions." },
  { q: "What scholarships are available for low-fee colleges in Delhi?", a: "Key scholarships: central and state scholarships for SC/ST/OBC, minority and economically weaker students, applied for through the National Scholarship Portal (scholarships.gov.in) and the Delhi government's portals, plus merit scholarships for top Class 12 scorers. Amounts, income limits and deadlines change every year, so check the official notice." },
  { q: "Can I get good placements from low-fee government colleges in Delhi?", a: "Absolutely. DTU Delhi (₹80K/year) has India's best engineering placements at ₹12 LPA average. Miranda House College and Hindu College alumni hold senior positions in top companies. Government colleges in Delhi consistently outperform many expensive private colleges in academic quality." },
  { q: "How do I apply for low-fee government colleges in Delhi?", a: "For government-aided arts/science/commerce colleges: Apply through the DU CSAS portal after CUET UG results (usually June-July). Engineering government colleges: Via JEE Main JAC Delhi counselling. All admissions are merit-based. No management quota or donation system in government colleges." },
]

export default function LowFeeCollegesDELHIPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Low Fee colleges in Delhi", url: "/low-fee-colleges-delhi" },
  ])
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Low Fee colleges in Delhi 2026",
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
        breadcrumb={[{ label: "Low Fee colleges in Delhi", href: "/low-fee-colleges-delhi" }]}
        h1="Low Fee colleges in Delhi 2026"
        subtitle="Find the best affordable colleges in Delhi with fees under ₹1 lakh per year. Government-aided institutions with NAAC A+ grades, strong placements, and scholarship eligibility."
        heroStats={[
          { value: "40+", label: "Low-Fee Colleges" },
          { value: "₹15K/yr", label: "Minimum Fees" },
          { value: "NAAC A+", label: "Best Rated" },
          { value: "100%", label: "Scholarship Eligible" },
        ]}
        introHeading="Low Fee colleges in Delhi: Quality Education at Minimal Cost"
        introParagraphs={[
          "Delhi has a remarkable advantage for budget-conscious students: the city's University of Delhi constituent colleges deliver world-class education at government-regulated fees. Miranda House, Hindu College, and Shri Ram College of Commerce (SRCC) -- all NAAC A+ or higher -- offer some of the most affordable undergraduate programs in arts, science, and commerce in the country.",
          "For engineering, DTU (Delhi Technological University) is the crown jewel of low-fee technical education -- with fees around ₹80,000/year, it delivers NIRF #49 ranked education with ₹12 LPA average placements. For budget-conscious engineering students, state-quota seats at private colleges via JEE Main also offer subsidized fees under government regulation.",
          "Financial constraints should never stop you from accessing quality education. In addition to inherently low fees at government colleges, Delhi's scholarship ecosystem -- including EBC scholarships, OBC scholarships, and NSP (National Scholarship Portal) schemes -- can reduce effective fees to near-zero for eligible students at any NAAC-accredited institution.",
        ]}
        colleges={colleges}
        whyHeading="Why Government & Aided colleges in Delhi Are Worth It"
        whyPoints={[
          { title: "NAAC A+ at ₹25K/Year", description: "Miranda House College (NAAC A+) charges just ₹25,000-60,000/year for BSc and BA programs. This is among the best value-for-money education in India -- equivalent academic quality to colleges charging 10x more." },
          { title: "No Donation / Capitation Fees", description: "Government and government-aided colleges strictly prohibit donation or capitation fees. Admissions are purely merit-based, ensuring transparency and equal opportunity for all students." },
          { title: "Full Scholarship Access", description: "Government college students have priority access to state scholarships (EBC, OBC, SC/ST), central government National Scholarship Portal schemes, and merit-cum-means grants from the state government." },
          { title: "Experienced Faculty", description: "Government colleges attract faculty who prioritize teaching careers over industry consulting. Many professors have 20+ years of experience and strong research publication records." },
          { title: "Strong Alumni Networks", description: "Miranda House College (est. 1885) and Hindu College (est. 1916) have 100+ year alumni networks with thousands of successful graduates in government, academics, business, and arts." },
          { title: "Delhi University Degree Value", description: "Degrees from DU-affiliated government colleges in Delhi carry the same university credential as expensive private colleges -- employers see the University of Delhi degree, not just the college." },
        ]}
        admissionHeading="Admission Process for Low-Fee colleges in Delhi 2026"
        admissionSteps={[
          { step: "1", title: "Check CUET UG Results (for Arts/Science/Commerce)", description: "Delhi University's Arts, Science, and Commerce colleges admit through CUET UG scores. Track results on the official NTA CUET site. Colleges' cut-off lists appear on the DU CSAS portal during the seat-allocation rounds." },
          { step: "2", title: "Apply Online on College/University Portal", description: "The DU CSAS admission portal opens after CUET UG results. Apply to several government and aided colleges at once through it, and check the DU bulletin for fees and dates." },
          { step: "3", title: "Engineering: Register for JAC Delhi Counselling", description: "For low-fee engineering seats (DTU Delhi government quota, state quota at private colleges), register on jacdelhi.admissions.nic.in after JEE Main results. Fill college preferences prioritizing government colleges." },
          { step: "4", title: "Apply for Scholarship Simultaneously", description: "Apply for the scholarships you qualify for on scholarships.gov.in (National Scholarship Portal) and your state's scholarship portal as soon as you are admitted. Deadlines are strict." },
          { step: "5", title: "Report to College with Documents", description: "After merit list selection, report to the college within the deadline. Bring original documents: Class 12 marksheet, caste/income certificate, Aadhar, migration certificate, and passport photos." },
        ]}
        faqs={faqs}
        ctaHeading="Find the Best Affordable College in Delhi for Your Budget"
        ctaSubtext="Budget should not limit your education choices. Our counsellors help you find the best low-fee colleges in Delhi matching your stream, scores, and scholarship eligibility."
      relatedGuides={[
        { label: "NAAC A+ colleges in Delhi", href: "/naac-a-plus-colleges-delhi", icon: "⭐" },
        { label: "Delhi Colleges Fees Guide 2026", href: "/colleges-delhi-fees", icon: "" },
        { label: "Top Placement colleges in Delhi", href: "/top-placement-colleges-delhi", icon: "" },
        { label: "College Fees Calculator", href: "/delhi-college-fees-calculator", icon: "" },
        { label: "Placement Comparator Tool", href: "/delhi-college-placement-comparator", icon: "" },
        { label: "Engineering vs MBA Comparison", href: "/delhi-colleges-comparison-engineering-mba", icon: "⚖️" },
        { label: "Admission Deadline Tracker 2026", href: "/delhi-admission-deadline-tracker-2026", icon: "" },
      ]}
      />
    </>
  )
}

