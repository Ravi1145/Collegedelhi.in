import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import SEOLandingPage from "@/components/seo/SEOLandingPage"
import ContentTrust, { type Source } from "@/components/seo/ContentTrust"
import { SITE_URL } from "@/lib/site"

// Figures come from each institute's 2026-27 admission, fee and placement pages and its NIRF data;
// the full detail and links are in src/content/colleges/<slug>.json.
const LAST_CHECKED = "2026-12-15"

export const generateMetadata = staticMetadata({
  title: "PGDM Colleges in Delhi NCR 2027: Fees, NIRF Rank & Placements",
  absoluteTitle: true,
  description: "AICTE-approved PGDM colleges in Delhi NCR for 2027: MDI, IMT Ghaziabad, IMI, FORE, Great Lakes, Jaipuria, BIMTECH, LBSIM and JIMS. Official fees (₹10.75L–₹26.55L), NIRF 2025 ranks and placements.",
  path: "/pgdm-colleges-delhi",
  keywords: ["pgdm colleges delhi", "pgdm colleges in delhi ncr", "best pgdm colleges delhi", "pgdm admission delhi 2027", "pgdm fees delhi"],
})

export const revalidate = 300

const colleges = [
  { name: "MDI Gurgaon", location: "Sector 17, Gurugram", fees: "₹26.55L (2027-29)", placement: "Avg ₹29.5L, median ₹29.0L (2024-26)", slug: "mdi-gurgaon-management-development-institute" },
  { name: "IMT Ghaziabad", location: "Raj Nagar, Ghaziabad", fees: "About ₹23L incl. hostel (provisional)", placement: "Avg ₹17.64L, median ₹16.5L (2026)", slug: "institute-of-management-technology-ghaziabad" },
  { name: "IMI New Delhi", location: "Qutab Institutional Area, New Delhi", fees: "₹24.03L (2027-29)", placement: "Median ₹16.61L (2024-25)", slug: "international-management-institute-new-delhi" },
  { name: "Jaipuria Institute of Management", location: "Sector 62, Noida", fees: "₹16.5L", placement: "Median ₹8.85L (2023-24)", slug: "jaipuria-institute-of-management-noida" },
  { name: "Great Lakes Gurgaon", location: "Gurugram", fees: "₹13.35L (₹19.82L with hostel)", placement: "Avg ₹12.1L (class of 2026)", slug: "great-lakes-institute-of-management-gurgaon" },
  { name: "FORE School of Management", location: "Qutab Institutional Area, New Delhi", fees: "₹23.24L", placement: "Avg ₹16.52L, median ₹16.2L (2024-26)", slug: "fore-school-of-management-new-delhi" },
  { name: "BIMTECH", location: "Greater Noida", fees: "₹14L tuition", placement: "Avg ₹11.1L, median ₹10.5L (2022-24)", slug: "bimtech-greater-noida" },
  { name: "JIMS Rohini", location: "Sector 5, Rohini, Delhi", fees: "₹10.75L (2026-28)", placement: "Median ₹9.83L (2024-25)", slug: "jims-rohini" },
  { name: "LBSIM", location: "Sector 11, Dwarka, New Delhi", fees: "See LBSIM fee PDF", placement: "Median ₹12.05L (2023-24)", slug: "lal-bahadur-shastri-institute-of-management-delhi" },
]

const sources: Source[] = [
  { label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" },
  { label: "MDI Gurgaon: PGDM admissions", url: "https://www.mdi.ac.in" },
  { label: "IMI New Delhi: PGDM admission", url: "https://www.imi.edu/delhi/pgdm-admission" },
  { label: "Great Lakes Gurgaon: PGDM financials", url: "https://www.greatlakes.edu.in/gurgaon/pgdm/fees" },
  { label: "JIMS Rohini: PGDM", url: "https://www.jimsrohini.org/pgdm.aspx" },
  { label: "LBSIM: admission brochure 2027", url: "https://media.lbsim.ac.in/media/Admission%20Brochure%202027-3.pdf" },
]

const faqs = [
  { q: "What is the difference between PGDM and MBA?", a: "An MBA is a degree awarded by a university, such as the MBA at FMS Delhi (University of Delhi). A PGDM is a diploma awarded by an autonomous institute approved by AICTE, such as MDI Gurgaon, IMI or FORE. Many PGDM programmes, for example JIMS Rohini's, also hold AIU equivalence to an MBA, so they are treated on par for jobs and further study." },
  { q: "Which is the best PGDM college in Delhi NCR?", a: "MDI Gurgaon is the highest-ranked PGDM school in Delhi NCR, at 9th in the NIRF 2025 Management ranking. It is followed by IMT Ghaziabad (30), IMI New Delhi (40), Jaipuria Noida (41), Great Lakes Gurgaon (50), FORE (59), BIMTECH (61) and JIMS Rohini (90)." },
  { q: "What is the fee for PGDM in Delhi NCR?", a: "Published fees for the full programme range from ₹10.75 lakh at JIMS Rohini (2026-28) to ₹26.55 lakh at MDI Gurgaon (2027-29). IMI charges ₹24.03 lakh, FORE ₹23.24 lakh, IMT Ghaziabad about ₹23 lakh including hostel, Jaipuria Noida ₹16.5 lakh, BIMTECH ₹14 lakh in tuition and Great Lakes Gurgaon ₹13.35 lakh." },
  { q: "Which entrance exams do PGDM colleges in Delhi accept?", a: "All the institutes on this page accept CAT. Most also accept XAT and GMAT. Jaipuria Noida, BIMTECH and JIMS Rohini also accept CMAT, and Jaipuria and JIMS accept MAT. MDI Gurgaon takes CAT for most programmes and GMAT only for PGDM-IB." },
  { q: "What is the eligibility for PGDM in Delhi NCR?", a: "Most PGDM schools ask for a bachelor's degree with at least 50% marks, plus a valid entrance score. Some set more: Great Lakes Gurgaon asks for 50% in Class 10, Class 12 and graduation, and MDI asks for 50% in graduation. Final-year students can usually apply." },
  { q: "Is PGDM good without work experience?", a: "Yes. Most Delhi NCR PGDM schools admit freshers, and some publish their batch mix: FORE's 2024-26 batch was 67% freshers. Work experience usually adds marks in selection; at MDI it is worth 10% at both stages." },
]

export default function PgdmCollegesDelhiPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "PGDM colleges in Delhi", url: "/pgdm-colleges-delhi" },
  ])
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PGDM colleges in Delhi NCR 2027",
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
        breadcrumb={[{ label: "PGDM colleges in Delhi", href: "/pgdm-colleges-delhi" }]}
        h1="PGDM colleges in Delhi NCR 2027"
        subtitle="AICTE-approved PGDM institutes in Delhi NCR compared by NIRF 2025 rank, the fees each one publishes and its latest placement figures."
        heroStats={[
          { value: "9", label: "Institutes compared" },
          { value: "₹10.75L–₹26.55L", label: "Published fees" },
          { value: "NIRF 9", label: "Top rank (MDI)" },
          { value: "AICTE", label: "Approved" },
        ]}
        introHeading="PGDM in Delhi NCR: what to know before you apply"
        introParagraphs={[
          "A PGDM (Post Graduate Diploma in Management) is a two-year programme run by an autonomous institute with AICTE approval, rather than a university degree. Most of Delhi NCR's best-known business schools, including MDI Gurgaon, IMT Ghaziabad, IMI New Delhi and FORE, offer the PGDM. Several also have AIU equivalence to an MBA, which matters if you plan further study or a government job.",
          "Fees vary widely. For the full programme, JIMS Rohini lists ₹10.75 lakh (2026-28), Great Lakes Gurgaon ₹13.35 lakh before hostel, Jaipuria Noida ₹16.5 lakh, FORE ₹23.24 lakh, IMI ₹24.03 lakh and MDI ₹26.55 lakh (2027-29). Compare these with the median salary each school publishes, not only the average or the highest offer.",
          "Admission for the 2027 intake is through CAT 2026 (held on 29 November 2026), XAT 2027 (3 January 2027), CMAT 2027 (11 February 2027) or GMAT, depending on the institute. Each school then runs its own interview process and combines the test score with academics, work experience and diversity using its published weightage.",
        ]}
        colleges={colleges}
        whyHeading="How to compare PGDM colleges in Delhi NCR"
        whyPoints={[
          { title: "NIRF 2025 rank", description: "MDI 9, IMT Ghaziabad 30, IMI 40, Jaipuria Noida 41, Great Lakes Gurgaon 50, FORE 59, BIMTECH 61, JIMS 90; LBSIM is in the 101–125 band." },
          { title: "Median salary against total cost", description: "JIMS Rohini's 2024-25 median of ₹9.83 lakh against a ₹10.75 lakh fee, or FORE's 2024-26 median of ₹16.2 lakh against ₹23.24 lakh, tells you more than the highest package." },
          { title: "Test-score weightage", description: "LBSIM gives the test score 60% of final selection; Jaipuria Noida gives it 45%; MDI gives CAT 35% at the final stage. A strong profile counts for more where the test weight is lower." },
          { title: "Exams accepted", description: "If you have only CMAT or MAT, your options in this list are Jaipuria Noida, BIMTECH and JIMS Rohini." },
          { title: "Hostel and other costs", description: "Some fees include hostel and meals (IMT Ghaziabad's provisional fee does); others list hostel separately (Great Lakes adds ₹6.32 lakh, Jaipuria ₹1.65 lakh a year)." },
          { title: "Batch profile", description: "Schools such as MDI and FORE publish batch profiles. FORE's 2024-26 batch was 67% freshers and 57% women." },
        ]}
        admissionHeading="PGDM admission process for 2027"
        admissionSteps={[
          { step: "1", title: "Take an accepted exam", description: "CAT 2026 (29 November 2026), XAT 2027 (3 January 2027), CMAT 2027 (11 February 2027) or GMAT." },
          { step: "2", title: "Apply to each institute", description: "Every institute has its own form and fee; for example ₹3,000 at MDI, ₹2,500 at IMI, ₹1,000 at Jaipuria Noida and ₹2,200 plus GST at LBSIM." },
          { step: "3", title: "Shortlisting", description: "Institutes shortlist on test score, academics, work experience and diversity." },
          { step: "4", title: "Interview rounds", description: "Expect some mix of group discussion, written test, extempore, case analysis and personal interview between January and April 2027." },
          { step: "5", title: "Offer and first instalment", description: "Read the fee schedule and refund policy before you pay. Programmes usually start in June or July." },
        ]}
        faqs={faqs}
        ctaHeading="Find the right PGDM for your score and budget"
        ctaSubtext="Talk to a counsellor about which Delhi NCR PGDM schools fit your exam score, academics and budget."
        relatedGuides={[
          { label: "MBA colleges in Delhi NCR", href: "/mba-colleges-delhi", icon: "" },
          { label: "PGDM vs MBA", href: "/pgdm-vs-mba-delhi", icon: "" },
          { label: "CAT colleges in Delhi", href: "/cat-colleges-delhi", icon: "" },
          { label: "XAT colleges in Delhi NCR", href: "/xat-colleges-delhi-ncr", icon: "" },
          { label: "MBA placements in Delhi", href: "/mba-colleges-delhi-placement", icon: "" },
          { label: "Low fees MBA colleges in Delhi", href: "/low-fees-mba-colleges-delhi", icon: "" },
          { label: "MBA admission without CAT", href: "/mba-admission-delhi-without-cat", icon: "" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12">
        <ContentTrust updated={LAST_CHECKED} sources={sources} />
      </div>
    </>
  )
}
