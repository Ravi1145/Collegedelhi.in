// Curated Admission 2026 blocks for the college pages that attract
// "X admission 2026" navigational queries in Search Console.
// Keyed by slug — include every slug variant (static data + backend DB) a
// college is served under, since /colleges/[slug] resolves from both sources.

export interface Admission2026 {
  exam: string
  examDates: string
  applyWindow: string
  counselling: string
  cutoffSnapshot: string
  feesNote: string
  steps: string[]
}

const HINDU: Admission2026 = {
  exam: "CUET (UG) 2026",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on cuet.nta.nic.in",
  counselling: "DU CSAS rounds, June–Aug 2026",
  cutoffSnapshot: "B.Com (Hons) ≈ 750+/800 · BA (Hons) Pol Science ≈ 740+ · B.Sc (Hons) Physics ≈ 720+ (indicative, general category)",
  feesNote: "≈ ₹26,000/yr — government-aided DU college",
  steps: [
    "Register for CUET (UG) 2026 with English + domain subjects matching your course",
    "Appear for CUET in May 2026 — Hindu College needs 720–780/800 for most Honours courses",
    "Create your DU CSAS profile after results and rank Hindu College preferences high",
    "Accept the seat and pay fees online in the CSAS round where you're allotted",
  ],
}

const KMC: Admission2026 = {
  exam: "CUET (UG) 2026",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on cuet.nta.nic.in",
  counselling: "DU CSAS rounds, June–Aug 2026",
  cutoffSnapshot: "B.Com (Hons) ≈ 720+/800 · BA (Hons) English ≈ 710+ · B.Sc (Hons) ≈ 690+ (indicative, general category)",
  feesNote: "≈ ₹25,000/yr — government-aided DU college (North Campus)",
  steps: [
    "Register for CUET (UG) 2026 (Feb–Mar) with the right subject combination",
    "Target 690–730/800 in the May 2026 exam for Kirori Mal Honours courses",
    "Fill DU CSAS preferences after results — KMC seats fill by Round 2 most years",
    "Verify documents and pay fees online to confirm the allotted seat",
  ],
}

const DTU: Admission2026 = {
  exam: "JEE Main 2026 (via JAC Delhi)",
  examDates: "Session 1: Jan 2026 · Session 2: Apr 2026",
  applyWindow: "JAC Delhi portal opens June 2026",
  counselling: "JAC Delhi Rounds 1–5, July–Aug 2026",
  cutoffSnapshot: "CSE ≈ 97+ percentile (Delhi quota) · ECE ≈ 95+ · Mechanical ≈ 92+ (indicative closing, general/Delhi)",
  feesNote: "≈ ₹80K–1.8L/yr — government university (full waiver for eligible SC/ST via scholarships)",
  steps: [
    "Appear for JEE Main 2026 (either session; best score counts)",
    "Register on jacdelhi.admissions.nic.in in June 2026 (~₹1,500 fee)",
    "Lock choice order — DTU CSE/IT branches close earliest in Round 1",
    "Report for document verification and pay the seat-acceptance fee",
  ],
}

const NSUT: Admission2026 = {
  exam: "JEE Main 2026 (via JAC Delhi)",
  examDates: "Session 1: Jan 2026 · Session 2: Apr 2026",
  applyWindow: "JAC Delhi portal opens June 2026",
  counselling: "JAC Delhi Rounds 1–5, July–Aug 2026",
  cutoffSnapshot: "CSE ≈ 98+ percentile (Delhi quota) · IT ≈ 97+ · ECE ≈ 95+ (indicative closing, general/Delhi)",
  feesNote: "≈ ₹1.4L–1.9L/yr — state university, Dwarka campus",
  steps: [
    "Appear for JEE Main 2026 — NSUT CSE needs one of Delhi's highest closing percentiles",
    "Register for JAC Delhi counselling in June 2026",
    "Order preferences: NSUT CSE/IT typically alternates with DTU CSE at the top",
    "Complete verification at the allotted facilitation centre and pay fees",
  ],
}

const IGDTUW: Admission2026 = {
  exam: "JEE Main 2026 (via JAC Delhi) — women only",
  examDates: "Session 1: Jan 2026 · Session 2: Apr 2026",
  applyWindow: "JAC Delhi portal opens June 2026",
  counselling: "JAC Delhi Rounds 1–5, July–Aug 2026",
  cutoffSnapshot: "CSE ≈ 96+ percentile · AI/ML ≈ 95+ · ECE ≈ 92+ (indicative closing, general/Delhi quota)",
  feesNote: "≈ ₹1.2L/yr — government women's technical university, Kashmere Gate",
  steps: [
    "Appear for JEE Main 2026 (IGDTUW admits women candidates via JAC Delhi)",
    "Register on the JAC Delhi portal in June 2026",
    "Place IGDTUW CSE/AI-ML preferences against DTU/NSUT based on your percentile",
    "Report for verification with Delhi-region documents if claiming Delhi quota",
  ],
}

const VMMC: Admission2026 = {
  exam: "NEET UG 2026",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on neet.nta.nic.in",
  counselling: "MCC AIQ + Delhi state quota rounds, July–Sept 2026",
  cutoffSnapshot: "MBBS closing ≈ AIR 200–350 (All India Quota, general) — among India's most competitive after AIIMS/MAMC",
  feesNote: "≈ ₹35K–60K/yr MBBS — central government college attached to Safdarjung Hospital",
  steps: [
    "Appear for NEET UG 2026 — VMMC needs a top-400 All India Rank (general)",
    "Register for MCC counselling (15% AIQ) and/or Delhi state counselling (85%)",
    "Fill VMMC among top choices — it closes in Round 1 every year",
    "Complete admission formalities at the college with NEET scorecard and documents",
  ],
}

const JAMIA: Admission2026 = {
  exam: "CUET (UG) / JEE Main (B.Tech) / JMI entrance (select courses)",
  examDates: "CUET: May 2026 · JEE Main: Jan/Apr 2026",
  applyWindow: "JMI portal (admission.jmi.ac.in): Mar–Apr 2026",
  counselling: "JMI merit lists + counselling, June–Aug 2026",
  cutoffSnapshot: "B.Tech CSE via JEE Main ≈ 96+ percentile · BA/B.Com via CUET vary by course (indicative, general)",
  feesNote: "≈ ₹42K–1.5L/yr — central university (NIRF #3 university)",
  steps: [
    "Check the exam route for your course — B.Tech uses JEE Main, most UG uses CUET, some courses keep JMI's own test",
    "Apply on admission.jmi.ac.in (separate from CUET registration) by April 2026",
    "Track JMI merit lists after results — reserved-category and internal quotas differ",
    "Attend counselling/document verification at the Okhla campus when called",
  ],
}

const MIRANDA: Admission2026 = {
  exam: "CUET (UG) 2026 — women only",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on cuet.nta.nic.in",
  counselling: "DU CSAS rounds, June–Aug 2026",
  cutoffSnapshot: "BA (Hons) Political Science ≈ 760+/800 · B.Sc (Hons) ≈ 720+ (indicative, general category)",
  feesNote: "≈ ₹22,000/yr — NIRF #1 college in India, DU North Campus",
  steps: [
    "Register for CUET (UG) 2026 with subjects matching your target Honours course",
    "Score 720–770/800 — Miranda House holds DU's highest arts cutoffs",
    "Rank Miranda House first in DU CSAS preferences after results",
    "Accept allotment and pay fees online; hostel applications open right after",
  ],
}

const SRCC: Admission2026 = {
  exam: "CUET (UG) 2026",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on cuet.nta.nic.in",
  counselling: "DU CSAS rounds, June–Aug 2026",
  cutoffSnapshot: "B.Com (Hons) ≈ 780+/800 · BA (Hons) Economics ≈ 770+ (indicative, general category — India's highest commerce cutoff)",
  feesNote: "≈ ₹24,000/yr — government-aided DU college, North Campus",
  steps: [
    "Register for CUET (UG) 2026 with English + Accountancy/Maths + domain subject",
    "Target 780+/800 — SRCC B.Com (Hons) is DU's most competitive seat",
    "Put SRCC as preference #1 in DU CSAS; it closes in Round 1",
    "Pay fees online immediately on allotment to lock the seat",
  ],
}

const HANSRAJ: Admission2026 = {
  exam: "CUET (UG) 2026",
  examDates: "May 2026 (NTA)",
  applyWindow: "Feb–Mar 2026 on cuet.nta.nic.in",
  counselling: "DU CSAS rounds, June–Aug 2026",
  cutoffSnapshot: "B.Com (Hons) ≈ 750+/800 · B.Sc (Hons) Physics ≈ 730+ · BA (Hons) English ≈ 740+ (indicative, general)",
  feesNote: "≈ ₹26,000/yr — government-aided DU college, North Campus",
  steps: [
    "Register for CUET (UG) 2026 in Feb–Mar with the right domain subjects",
    "Score 730–760/800 for Hansraj's popular Honours courses",
    "Rank Hansraj alongside Hindu/KMC in DU CSAS preferences",
    "Complete online fee payment in your allotment round",
  ],
}

export const admission2026: Record<string, Admission2026> = {
  // DU colleges — static-data slugs and backend DB slugs both listed
  "hindu-college-delhi-university": HINDU,
  "hindu-college-university-of-delhi": HINDU,
  "kirori-mal-college-delhi": KMC,
  "kirori-mal-college": KMC,
  "miranda-house": MIRANDA,
  "shri-ram-college-of-commerce": SRCC,
  "hansraj-college-delhi-university": HANSRAJ,
  // Technical universities
  "dtu-delhi": DTU,
  "nsut-delhi": NSUT,
  "igdtuw-delhi": IGDTUW,
  // Medical
  "vardhman-mahavir-medical-college": VMMC,
  // Central university
  "jamia-millia-islamia-university": JAMIA,
  "jmi-delhi": JAMIA,
}

export function getAdmission2026(slug: string): Admission2026 | null {
  return admission2026[slug] ?? null
}
