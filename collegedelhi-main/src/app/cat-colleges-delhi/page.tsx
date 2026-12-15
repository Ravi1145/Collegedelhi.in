import { collegeHref } from "@/lib/collegeLink"
import { staticMetadata } from "@/lib/pageMeta"
import { generateFAQSchema, generateBreadcrumbSchema } from "@/lib/seo"
import SEOLandingPage from "@/components/seo/SEOLandingPage"
import ContentTrust, { type Source } from "@/components/seo/ContentTrust"
import { SITE_URL } from "@/lib/site"

// Figures come from each college's 2026-27 admission, fee and placement pages and its NIRF data;
// the full detail and links are in src/content/colleges/<slug>.json.
const LAST_CHECKED = "2026-12-15"

export const generateMetadata = staticMetadata({
  title: "CAT Colleges in Delhi NCR 2027: Fees, Placements & Selection",
  absoluteTitle: true,
  description: "MBA colleges in Delhi NCR that accept CAT 2026 for 2027 admission: FMS, MDI, IIFT, IMT, IMI, FORE, Great Lakes, LBSIM and more, with official fees, placements and CAT weightage.",
  path: "/cat-colleges-delhi",
  keywords: ["cat colleges delhi", "colleges accepting cat in delhi", "cat 2026 colleges delhi ncr", "mba colleges delhi cat score", "cat cutoff delhi mba"],
})

export const revalidate = 300

const colleges = [
  { name: "FMS Delhi (Faculty of Management Studies)", location: "University of Delhi, North Campus", fees: "About ₹2.8L (2 yrs)", placement: "Avg ₹32.27L, median ₹29.59L (2024-26)", slug: "faculty-of-management-studies-delhi" },
  { name: "MDI Gurgaon", location: "Sector 17, Gurugram", fees: "₹26.55L (2027-29)", placement: "Avg ₹29.5L, median ₹29.0L (2024-26)", slug: "mdi-gurgaon-management-development-institute" },
  { name: "IIFT Delhi", location: "Qutab Institutional Area, New Delhi", fees: "Not published openly", placement: "Avg ₹31.3L (2023-25)", slug: "indian-institute-of-foreign-trade-delhi" },
  { name: "IMT Ghaziabad", location: "Raj Nagar, Ghaziabad", fees: "About ₹23L incl. hostel (provisional)", placement: "Avg ₹17.64L, median ₹16.5L (2026)", slug: "institute-of-management-technology-ghaziabad" },
  { name: "IMI New Delhi", location: "Qutab Institutional Area, New Delhi", fees: "₹24.03L (2027-29)", placement: "Median ₹16.61L (2024-25)", slug: "international-management-institute-new-delhi" },
  { name: "FORE School of Management", location: "Qutab Institutional Area, New Delhi", fees: "₹23.24L", placement: "Avg ₹16.52L, median ₹16.2L (2024-26)", slug: "fore-school-of-management-new-delhi" },
  { name: "Great Lakes Gurgaon", location: "Gurugram", fees: "₹13.35L (₹19.82L with hostel)", placement: "Avg ₹12.1L (class of 2026)", slug: "great-lakes-institute-of-management-gurgaon" },
  { name: "Jaipuria Institute of Management", location: "Sector 62, Noida", fees: "₹16.5L", placement: "Median ₹8.85L (2023-24)", slug: "jaipuria-institute-of-management-noida" },
  { name: "BIMTECH", location: "Greater Noida", fees: "₹14L tuition", placement: "Avg ₹11.1L, median ₹10.5L (2022-24)", slug: "bimtech-greater-noida" },
  { name: "LBSIM", location: "Sector 11, Dwarka, New Delhi", fees: "See LBSIM fee PDF", placement: "Median ₹12.05L (2023-24)", slug: "lal-bahadur-shastri-institute-of-management-delhi" },
  { name: "JIMS Rohini", location: "Sector 5, Rohini, Delhi", fees: "₹10.75L (2026-28)", placement: "Median ₹9.83L (2024-25)", slug: "jims-rohini" },
]

const sources: Source[] = [
  { label: "CAT 2026 official website", url: "https://iimcat.ac.in" },
  { label: "CAT 2026 Information Bulletin", url: "https://cdn.digialm.com/per/g06/pub/32842/EForms/image/CAT2026/CAT2026InformationBulletin_26-07-2026_V2.pdf" },
  { label: "NIRF 2025: Management ranking", url: "https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" },
  { label: "MDI Gurgaon: PGDM admissions", url: "https://www.mdi.ac.in" },
  { label: "IIFT: admissions", url: "https://www.iift.ac.in" },
  { label: "FMS Delhi: MBA programme page", url: "https://fms.edu/programmes/mba-full-time" },
]

const faqs = [
  { q: "Which MBA colleges in Delhi NCR accept CAT 2026?", a: "FMS Delhi, MDI Gurgaon, IIFT Delhi, IMT Ghaziabad, IMI New Delhi, FORE School of Management, Great Lakes Gurgaon, Jaipuria Noida, BIMTECH, LBSIM and JIMS Rohini all accept CAT 2026 for 2027 admission. FMS, MDI (except PGDM-IB, which also takes GMAT) and IIFT admit only through CAT." },
  { q: "How much does CAT count in Delhi MBA selection?", a: "It depends on the college. At FMS Delhi the weighted CAT score is 50% of final selection. MDI Gurgaon gives CAT 65% at shortlisting and 35% in final selection. IIFT gives CAT 75 of 100 marks at shortlisting and 40 of 100 at the final stage. LBSIM gives the test score 60% of final selection, and Jaipuria Noida 45%." },
  { q: "What CAT percentile do I need for FMS or MDI?", a: "Neither publishes a percentile cutoff. They combine CAT with academics, work experience, diversity and interview marks. The one official benchmark we found is MDI Gurgaon's 2024-26 batch, whose average CAT percentile was 96. Percentile 'cutoffs' on other websites are estimates." },
  { q: "When is the CAT 2026 result?", a: "The IIMs say CAT 2026 results are likely in the first week of January 2027. The exam was held on 29 November 2026, and the score is valid until 31 December 2027." },
  { q: "Is FMS Delhi better value than MDI Gurgaon?", a: "On cost, yes. FMS charges about ₹2.8 lakh for two years against ₹26.55 lakh at MDI, and their 2024-26 placement figures are close (FMS median ₹29.59 lakh, MDI median ₹29.0 lakh). MDI is ranked 9th in NIRF 2025; FMS did not take part in NIRF 2025." },
  { q: "Do I need SNAP or NMAT for Delhi MBA colleges?", a: "No, not for the colleges on this page. SNAP is used by Symbiosis institutes, and NMAT mainly by NMIMS and some other schools. The Delhi NCR colleges listed here use CAT, and most also accept XAT and GMAT." },
]

export default function CatCollegesDelhiPage() {
  const faqSchema = generateFAQSchema(faqs.map(f => ({ question: f.q, answer: f.a })))
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "CAT colleges in Delhi", url: "/cat-colleges-delhi" },
  ])
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "MBA colleges in Delhi NCR accepting CAT 2026",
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
        breadcrumb={[{ label: "CAT colleges in Delhi", href: "/cat-colleges-delhi" }]}
        h1="CAT colleges in Delhi NCR 2027"
        subtitle="MBA and PGDM colleges in Delhi NCR that accept CAT 2026 for 2027 admission, with official fees, placement figures and how much each college weighs your CAT score."
        heroStats={[
          { value: "11", label: "Colleges compared" },
          { value: "29 Nov 2026", label: "CAT 2026 held" },
          { value: "Early Jan 2027", label: "Result expected" },
          { value: "₹2.8L–₹26.6L", label: "Fee range" },
        ]}
        introHeading="Which Delhi NCR colleges accept CAT?"
        introParagraphs={[
          "CAT 2026 was held on 29 November 2026 at 307 centres in 170 cities, and about 2.44 lakh candidates took it. Every major MBA and PGDM school in Delhi NCR uses CAT 2026 for its 2027 intake. FMS Delhi, MDI Gurgaon and IIFT Delhi admit through CAT alone; IMT Ghaziabad, IMI, FORE, Great Lakes, LBSIM, BIMTECH, Jaipuria Noida and JIMS Rohini also accept XAT and GMAT.",
          "Colleges do not use CAT the same way. At FMS Delhi the weighted CAT score is 50% of final selection, MDI gives it 65% at shortlisting and 35% at the final stage, and IIFT 75 of 100 marks at shortlisting. LBSIM weighs the test score at 60% of final selection, while Jaipuria Noida weighs it at 45%. Read each college's weightage before you decide where to apply, because academics, work experience and diversity can add or cost you more than a few percentile points.",
          "Most Delhi NCR schools do not publish a percentile cutoff. Treat the 'cutoffs' you see on coaching sites as estimates, and use official data where it exists: MDI Gurgaon's 2024-26 batch had an average CAT percentile of 96.",
        ]}
        colleges={colleges}
        whyHeading="How to shortlist CAT colleges in Delhi NCR"
        whyPoints={[
          { title: "Compare fee with median salary", description: "FMS Delhi costs about ₹2.8 lakh for a median CTC of ₹29.59 lakh (2024-26). JIMS Rohini costs ₹10.75 lakh for a median of ₹9.83 lakh (2024-25). Use medians where colleges publish them." },
          { title: "Check NIRF 2025 rank", description: "MDI Gurgaon is 9th, IIFT 17th, IMT Ghaziabad 30th, IMI 40th, Jaipuria Noida 41st, Great Lakes Gurgaon 50th, FORE 59th, BIMTECH 61st and JIMS 90th. FMS Delhi did not take part in NIRF 2025." },
          { title: "Know each college's weightage", description: "A college that gives 60% to the test score rewards a high CAT score more than one that gives 45% and counts academics and interviews more." },
          { title: "Apply separately to each college", description: "The CAT form does not cover non-IIM colleges. FMS, MDI, IIFT, IMI and the others each have their own application form, fee and deadline." },
          { title: "Keep XAT and CMAT as backups", description: "XAT 2027 is on 3 January 2027 and is accepted by most private schools here. CMAT 2027 (11 February 2027) is accepted by Jaipuria Noida, BIMTECH and JIMS Rohini." },
          { title: "Mind the score validity", description: "The CAT 2026 score is valid until 31 December 2027. Some colleges, such as Great Lakes Gurgaon, also accept the previous year's CAT score." },
        ]}
        admissionHeading="CAT to Delhi MBA: admission timeline for 2027"
        admissionSteps={[
          { step: "1", title: "CAT 2026 (29 November 2026)", description: "Registration ran from 3 August to 22 September 2026; the fee was ₹2,700 (₹1,350 for SC, ST and PwBD candidates)." },
          { step: "2", title: "Apply to colleges (December 2026 to February 2027)", description: "Fill each college's own form. Application fees vary: for example ₹3,000 at MDI and IIFT, ₹2,500 at IMI and ₹2,200 plus GST at LBSIM." },
          { step: "3", title: "CAT result (early January 2027)", description: "Colleges issue shortlists after the result, combining CAT with academics, work experience and diversity." },
          { step: "4", title: "Interviews (January to April 2027)", description: "Expect some mix of group discussion, written test, extempore and personal interview, depending on the college." },
          { step: "5", title: "Offer and fee payment", description: "Final merit lists follow the interviews. Check the refund policy before paying the first instalment." },
        ]}
        faqs={faqs}
        ctaHeading="Get a shortlist that matches your CAT score"
        ctaSubtext="Talk to a counsellor about which Delhi NCR colleges fit your CAT score, academics and budget."
        relatedGuides={[
          { label: "CAT 2026: dates, pattern and result", href: "/exams/cat", icon: "" },
          { label: "MBA colleges in Delhi NCR", href: "/mba-colleges-delhi", icon: "" },
          { label: "XAT colleges in Delhi NCR", href: "/xat-colleges-delhi-ncr", icon: "" },
          { label: "MBA placements in Delhi", href: "/mba-colleges-delhi-placement", icon: "" },
          { label: "Low fees MBA colleges in Delhi", href: "/low-fees-mba-colleges-delhi", icon: "" },
          { label: "PGDM colleges in Delhi", href: "/pgdm-colleges-delhi", icon: "" },
          { label: "MBA admission without CAT", href: "/mba-admission-delhi-without-cat", icon: "" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12">
        <ContentTrust updated={LAST_CHECKED} sources={sources} />
      </div>
    </>
  )
}
