// Verified MBA/PGDM facts for Delhi NCR schools, used by comparison and listing pages.
// Every value here is copied from the college guide in src/content/colleges/<slug>.json, which
// holds the official source links. Change a figure there first, then here. Leave a field
// undefined when the college does not publish it; never estimate.

export type MbaFacts = {
  slug: string            // /colleges/<slug>
  name: string            // full name
  short: string           // name used in headings and tables
  location: string
  award: "MBA (university degree)" | "PGDM (AICTE-approved diploma)"
  nirf2025?: number       // NIRF 2025 Management rank
  nirf2025Band?: string   // when NIRF lists the school in a band, not by rank
  nirf2024?: number
  fee: string             // total programme fee as published
  feeValue?: number       // rupees, for comparisons (undefined when not published)
  average?: string        // average CTC with batch
  median?: string         // median salary with batch / source
  medianValue?: number    // lakh, for comparisons
  highest?: string
  exams: string[]
  selection?: string      // how the test score is weighted
  applicationFee?: string
  intake?: string
}

export const MBA_FACTS: Record<string, MbaFacts> = {
  "faculty-of-management-studies-delhi": {
    slug: "faculty-of-management-studies-delhi", name: "Faculty of Management Studies, University of Delhi", short: "FMS Delhi",
    location: "North Campus, University of Delhi", award: "MBA (university degree)",
    nirf2025Band: "Did not take part in NIRF 2025",
    fee: "About ₹2.8 lakh (₹70,000 a semester × 4)", feeValue: 280000,
    average: "₹32.27 lakh (2024-26)", median: "₹29.59 lakh (2024-26)", medianValue: 29.59, highest: "₹1.1 crore (2024-26)",
    exams: ["CAT"], selection: "Weighted CAT score is 50% of final selection",
    intake: "307 students in the 2024-26 batch",
  },
  "mdi-gurgaon-management-development-institute": {
    slug: "mdi-gurgaon-management-development-institute", name: "Management Development Institute, Gurgaon", short: "MDI Gurgaon",
    location: "Sector 17, Gurugram", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 9, nirf2024: 11,
    fee: "₹26,55,310 including hostel (PGDM 2027-29)", feeValue: 2655310,
    average: "₹29.5 lakh (2024-26)", median: "₹29.0 lakh (2024-26)", medianValue: 29.0, highest: "₹97.50 lakh domestic, ₹80.20 lakh international (2024-26)",
    exams: ["CAT", "GMAT (PGDM-IB only)"], selection: "CAT is 65% at shortlisting and 35% in final selection",
    applicationFee: "₹3,000",
  },
  "indian-institute-of-foreign-trade-delhi": {
    slug: "indian-institute-of-foreign-trade-delhi", name: "Indian Institute of Foreign Trade, New Delhi", short: "IIFT Delhi",
    location: "Qutab Institutional Area, New Delhi", award: "MBA (university degree)",
    nirf2025: 17, nirf2024: 15,
    fee: "Not published openly (given in the brochure IIFT sends after sign-up)",
    average: "₹31.30 lakh (2023-25)", highest: "₹1.23 crore (2023-25)",
    exams: ["CAT"], selection: "CAT is 75 of 100 marks at shortlisting and 40 of 100 in final selection",
    applicationFee: "₹3,000 (₹1,500 for reserved categories)", intake: "720 MBA (IB) seats across campuses, 240 in Delhi",
  },
  "institute-of-management-technology-ghaziabad": {
    slug: "institute-of-management-technology-ghaziabad", name: "Institute of Management Technology, Ghaziabad", short: "IMT Ghaziabad",
    location: "Raj Nagar, Ghaziabad", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 30, nirf2024: 35,
    fee: "About ₹23 lakh including hostel and meals (provisional)", feeValue: 2300000,
    average: "₹17.64 lakh (2026)", median: "₹16.50 lakh (2026)", medianValue: 16.5, highest: "₹46.17 lakh (2026)",
    exams: ["CAT", "XAT", "GMAT"], applicationFee: "₹3,500",
  },
  "international-management-institute-new-delhi": {
    slug: "international-management-institute-new-delhi", name: "International Management Institute, New Delhi", short: "IMI New Delhi",
    location: "Qutab Institutional Area, New Delhi", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 40, nirf2024: 40,
    fee: "₹24,03,000 (PGDM 2027-29, self-sponsored)", feeValue: 2403000,
    median: "₹16.61 lakh (2024-25, NIRF data)", medianValue: 16.61,
    exams: ["CAT", "XAT", "GMAT"], applicationFee: "₹2,500", intake: "300 PGDM, 60 PGDM (HRM), 60 PGDM (B&FS)",
  },
  "jaipuria-institute-of-management-noida": {
    slug: "jaipuria-institute-of-management-noida", name: "Jaipuria Institute of Management, Noida", short: "Jaipuria Noida",
    location: "Sector 62, Noida", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 41, nirf2024: 45,
    fee: "₹16,50,000 (hostel extra)", feeValue: 1650000,
    median: "₹8.85 lakh (2023-24, NIRF data)", medianValue: 8.85,
    exams: ["CAT", "XAT", "CMAT", "MAT", "GMAT"], selection: "Test score is 45% of final selection",
    applicationFee: "₹1,000",
  },
  "great-lakes-institute-of-management-gurgaon": {
    slug: "great-lakes-institute-of-management-gurgaon", name: "Great Lakes Institute of Management, Gurgaon", short: "Great Lakes Gurgaon",
    location: "Gurugram", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 50, nirf2024: 52,
    fee: "₹13,35,000 (₹19,82,000 with twin AC hostel)", feeValue: 1335000,
    average: "₹12.1 lakh (class of 2026)", highest: "₹23.3 lakh (class of 2026)",
    exams: ["CAT", "XAT", "GMAT"],
  },
  "fore-school-of-management-new-delhi": {
    slug: "fore-school-of-management-new-delhi", name: "FORE School of Management, New Delhi", short: "FORE",
    location: "Qutab Institutional Area, New Delhi", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 59, nirf2024: 53,
    fee: "₹23,24,000 (self-sponsored)", feeValue: 2324000,
    average: "₹16.52 lakh (2024-26)", median: "₹16.20 lakh (2024-26)", medianValue: 16.2, highest: "₹26.45 lakh (2024-26)",
    exams: ["CAT", "XAT", "GMAT"], applicationFee: "₹1,500 for one programme, ₹3,000 for all, plus 18% GST", intake: "360 PGDM seats in New Delhi",
  },
  "bimtech-greater-noida": {
    slug: "bimtech-greater-noida", name: "Birla Institute of Management Technology, Greater Noida", short: "BIMTECH",
    location: "Greater Noida", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 61, nirf2024: 64,
    fee: "₹14,00,000 tuition", feeValue: 1400000,
    average: "₹11.10 lakh (2022-24)", median: "₹10.50 lakh (2022-24)", medianValue: 10.5, highest: "₹24.43 lakh (2022-24)",
    exams: ["CAT", "XAT", "GMAT", "CMAT", "MAT (some programmes)"], intake: "300 PGDM seats plus 45 supernumerary",
  },
  "jims-rohini": {
    slug: "jims-rohini", name: "Jagan Institute of Management Studies, Rohini", short: "JIMS Rohini",
    location: "Sector 5, Rohini, Delhi", award: "PGDM (AICTE-approved diploma)",
    nirf2025: 90,
    fee: "₹10,75,000 (PGDM 2026-28)", feeValue: 1075000,
    median: "₹9.83 lakh (2024-25, NIRF data)", medianValue: 9.83,
    exams: ["CAT", "XAT", "CMAT", "GMAT", "MAT"], intake: "300 a year (NIRF data)",
  },
  "lal-bahadur-shastri-institute-of-management-delhi": {
    slug: "lal-bahadur-shastri-institute-of-management-delhi", name: "Lal Bahadur Shastri Institute of Management, Delhi", short: "LBSIM",
    location: "Sector 11, Dwarka, New Delhi", award: "PGDM (AICTE-approved diploma)",
    nirf2025Band: "101–125 band",
    fee: "Published only as an image PDF; check LBSIM's 2027 fee structure",
    median: "₹12.05 lakh (2023-24, NIRF data)", medianValue: 12.05,
    exams: ["CAT", "XAT", "GMAT"], selection: "Test score is 60% of final selection",
    applicationFee: "₹2,200 plus GST", intake: "300 a year (NIRF data)",
  },
}

export const mbaFacts = (slug: string): MbaFacts => {
  const f = MBA_FACTS[slug]
  if (!f) throw new Error(`No verified MBA facts for ${slug}`)
  return f
}

export const nirfLabel = (f: MbaFacts) => (f.nirf2025 ? `${f.nirf2025}` : f.nirf2025Band ?? "Not ranked")
