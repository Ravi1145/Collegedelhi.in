import type { ToolPageContent, RelatedTool, ToolSectionKey } from "./ToolPageSections"

/**
 * Per-tool content for the five sections that sit under each tool widget.
 *
 * Ground rules this file sticks to:
 *   • No invented statistics. No hardcoded fees, packages, cutoff marks or
 *     college counts. The audit flagged fabricated on-site figures as a trust
 *     problem, and any number written here would drift from the database the
 *     moment it changed. Everything below is methodology, definitions and
 *     guidance — all verifiable against how the tool actually behaves.
 *   • Each tool's content describes THAT tool. The sections are a shared shape,
 *     not shared text.
 */

// ── Related-tool link pool ───────────────────────────────────────────────────
const T = {
  collegeFinder:    { label: "College Finder",          href: "/college-finder",                       desc: "Match your score against published cutoffs" },
  predictor:        { label: "College Predictor",       href: "/admission-predictor",                  desc: "Predict colleges from your percentile" },
  placement:        { label: "Best Placement Colleges", href: "/best-placement-colleges",              desc: "Rank Delhi colleges by average package" },
  topRanked:        { label: "Top Ranked Colleges",     href: "/top-ranked-colleges",                  desc: "Sort by NIRF rank, rating or placement" },
  courseFinder:     { label: "Course Finder",           href: "/course-finder",                        desc: "Find which colleges run a given course" },
  govtPrivate:      { label: "Govt / Private Finder",   href: "/government-private-colleges",          desc: "Filter colleges by ownership type" },
  naac:             { label: "NAAC Accredited",         href: "/naac-accredited-colleges",             desc: "Browse colleges by NAAC grade" },
  compare:          { label: "Compare Colleges",        href: "/compare",                              desc: "Put colleges side by side" },
  roi:              { label: "ROI Calculator",          href: "/roi-calculator",                       desc: "Weigh total fees against expected salary" },
  fees:             { label: "Fees Calculator",         href: "/delhi-college-fees-calculator",         desc: "Estimate the full cost of a course" },
  placementCompare: { label: "Placement Comparator",    href: "/delhi-college-placement-comparator",    desc: "Compare placement records directly" },
  deadlines:        { label: "Admission Deadlines",     href: "/delhi-admission-deadline-tracker-2026", desc: "Track 2026 admission dates" },
  nirf:             { label: "NIRF Insights",           href: "/nirf-insights",                        desc: "Official rankings and NAAC grades" },
  aiFinder:         { label: "AI College Finder",       href: "/ai-finder",                            desc: "Describe what you want in plain English" },
  counselling:      { label: "Free Counselling",        href: "/counselling",                          desc: "Talk it through with a counsellor" },
  cutoffs:          { label: "Cutoffs 2026",            href: "/cutoffs",                              desc: "Year-on-year cutoff trends" },
} satisfies Record<string, RelatedTool>

/** Shared closing FAQ — the "is this free / how current is it" question every
 *  tool gets asked. Worded once so the answer can't drift between pages. */
const freeFaq = {
  q: "Is this tool free, and do I have to sign up?",
  a: "The tool is free and runs without an account. You only share contact details if you choose to request counselling, and nothing is required to see your results.",
}

const dataFreshnessFaq = {
  q: "How current is the underlying data?",
  a: "College records — fees, courses, accreditation, placement and cutoff figures — come from CollegeDelhi's own published database and are revised as institutes release new information. Always confirm the final figure against the college's official admission notice before you pay anything, because institutes can revise fees mid-cycle.",
}

// ── Reusable table bodies ────────────────────────────────────────────────────
const NAAC_GRADE_ROWS = [
  ["A++", "3.51 – 4.00", "Highest band NAAC awards. Signals sustained results across teaching, research and governance."],
  ["A+",  "3.26 – 3.50", "Strong institution, usually with established research output."],
  ["A",   "3.01 – 3.25", "Solidly accredited; the most common grade among well-regarded colleges."],
  ["B++", "2.76 – 3.00", "Above average. Worth checking department-level strength."],
  ["B+",  "2.51 – 2.75", "Accredited and compliant; quality varies by department."],
  ["B",   "2.01 – 2.50", "Meets requirements. Look closely at placement and faculty."],
  ["C",   "1.51 – 2.00", "Accredited but weak on NAAC's own measures."],
  ["Not accredited", "—", "No valid NAAC cycle. Not automatically bad — new institutes cannot apply until they have graduated a batch — but it means there is no third-party quality check."],
]

const STREAM_EXAM_ROWS = [
  ["Engineering",     "JEE Main, JEE Advanced, BITSAT, IPU CET",   "JEE Main drives JoSAA seats at IITs, NITs and DTU/NSUT/IIIT-D; IPU CET covers GGSIPU colleges; BITSAT is for BITS."],
  ["MBA / Management","CAT, CMAT, XAT, MAT, ATMA, IPU CET", "CAT is accepted by the widest set of top institutes (FMS, MDI, IIFT, IMT). CMAT, XAT and MAT cover most private B-schools."],
  ["Medical",         "NEET UG",                                   "NEET is the single route to MBBS, BDS and AYUSH seats. There is no private-college alternative exam."],
  ["Law",             "CLAT, AILET, LSAT-India",                    "CLAT is for the National Law Universities. AILET is NLU Delhi's own exam. Other Delhi law schools set their own routes, so check each one."],
  ["Design / Architecture", "NATA, NID DAT, UCEED, NIFT",          "B.Arch requires NATA plus a valid Class 12 with Maths. Design entrances are portfolio- and aptitude-led."],
  ["Arts / Science / Commerce", "CUET UG, Class 12 merit, DU admission",  "DU, Jamia and other central universities admit through CUET UG; many private degree colleges still use Class 12 merit."],
]

// ─────────────────────────────────────────────────────────────────────────────
export const TOOL_CONTENT: Record<string, ToolPageContent> = {

  // ── College Finder ────────────────────────────────────────────────────────
  "college-finder": {
    howItWorksIntro:
      "The College Finder works backwards from the seat you could actually get. Instead of showing a popularity list, it takes your exam, score and category and matches them against the cutoffs colleges have actually published.",
    steps: [
      { title: "Pick your course and entrance exam", body: "The course narrows the colleges to those that genuinely run it; the exam decides which cutoff table your score is read against." },
      { title: "Enter your score or percentile", body: "Enter it in the same unit the exam reports — JEE Main and CAT are percentile, NEET is a raw score out of 720. Mixing the two is the most common reason results look wrong." },
      { title: "Set category and location", body: "Category matters because reserved-category cutoffs sit below the open-category line for the same seat. Location trims the list to the parts of Delhi you would actually travel to." },
      { title: "Read the matched list", body: "Colleges whose published cutoff is at or below your score appear first. Colleges recommended by the CollegeDelhi counselling team are marked so you can tell an editorial pick from a pure cutoff match." },
    ],
    basisHeading: "What the match is based on",
    basisPoints: [
      "Published cutoffs for the exam you select, per college and per course — not a single site-wide score band.",
      "Your category, applied against that college's cutoff for that category rather than a general figure.",
      "The courses each college is actually approved to run, so a college that does not offer your course is never suggested.",
      "Fee range and location, used to filter rather than to rank — a cheaper college is not pushed above a better-matched one.",
      "Cutoffs move every year with the number of applicants and seat matrix changes. A match means 'realistic target', never a guaranteed seat.",
    ],
    table: {
      heading: "Which exam applies to which stream",
      intro: "Choosing the wrong exam is the single biggest source of confusing results. This is the mapping the finder uses.",
      columns: ["Stream", "Exams that matter", "What to know"],
      rows: STREAM_EXAM_ROWS,
      footnote: "Exam availability varies by course and by year. Confirm against the current official notification before relying on any one route.",
    },
    tipsHeading: "How to read your results",
    tips: [
      "Build a three-tier list: a few colleges below your score (safe), a few at it (target), a few just above (ambitious). A list of only ambitious colleges is how people end up with no seat.",
      "Check the course-level cutoff, not the college-level one. A college can be easy to enter for one branch and very hard for another.",
      "Compare the last two or three years of cutoffs rather than one. A single year can swing on paper difficulty alone.",
      "Treat fees as total cost across the whole course, not per year — use the Fees Calculator for that.",
    ],
    faqs: [
      { q: "Does a match mean I will get admission?", a: "No. It means your score clears the cutoff that college published previously, which makes it a realistic target. Cutoffs shift each year with applicant numbers and the seat matrix, and the final call rests with the admitting authority and the CAP counselling rounds." },
      { q: "Why do I see fewer colleges than I expected?", a: "Usually one filter is doing more work than intended — a narrow location, a tight fee ceiling, or a course only a few Delhi colleges run. Widen the filters one at a time to see which is responsible." },
      { q: "Should I enter percentile or marks?", a: "Whatever your exam actually reports. JEE Main and CAT publish percentile; NEET publishes a raw score out of 720. Entering marks where a percentile is expected will badly distort the match." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.predictor, T.cutoffs, T.compare, T.fees, T.counselling, T.aiFinder],
  },

  // ── College Predictor ─────────────────────────────────────────────────────
  "admission-predictor": {
    howItWorksIntro:
      "The College Predictor answers one question: with this percentile, in this category, which Delhi colleges are realistically in reach? It compares your number against previous published closing cutoffs rather than guessing.",
    steps: [
      { title: "Choose your exam", body: "Each exam has its own cutoff scale. JEE Main percentile and CAT percentile are not interchangeable, and the predictor keeps them separate." },
      { title: "Enter your percentile and category", body: "Category is not optional detail — it selects which closing cutoff you are compared against, and open-category figures are the highest of the set." },
      { title: "Review the tiered output", body: "Colleges are grouped by how far your percentile sits above or below their last closing cutoff, so you can see safe, target and ambitious options separately." },
    ],
    basisHeading: "What the prediction is based on",
    basisPoints: [
      "Previously published closing cutoffs for the exam, college and category you select.",
      "Branch-level figures where a college publishes them, because CSE and Civil rarely close at the same percentile.",
      "No machine-learning model and no opaque score — the comparison is against real published numbers you can check yourself.",
      "It cannot account for this year's applicant count, seat-matrix revisions, or changes to the reservation matrix, none of which are known before counselling runs.",
    ],
    table: {
      heading: "How to read the confidence tiers",
      columns: ["Tier", "What it means", "How to use it"],
      rows: [
        ["Safe",      "Your percentile is comfortably above the last closing cutoff.", "Keep two or three of these. They are your fallback if the cutoff rises."],
        ["Target",    "Your percentile is close to the last closing cutoff.",          "The bulk of your preference list belongs here."],
        ["Ambitious", "Your percentile is below the last closing cutoff.",             "Worth listing — cutoffs do fall — but never rely on one."],
      ],
      footnote: "Tiers describe distance from a past cutoff. They are not probabilities, and no tool can produce a real admission probability before counselling begins.",
    },
    tipsHeading: "Using this during CAP counselling",
    tips: [
      "Fill your preference list in genuine order of preference. The allotment engine works down your list, so a college you would refuse should not sit above one you want.",
      "Long preference lists cost nothing and protect you. A short list is the most common reason a candidate goes unallotted.",
      "Verify every document well before the round opens — a missing caste validity or domicile certificate invalidates a claim no percentile can rescue.",
      "Check the previous two or three years, not just the last one, before deciding a college is out of reach.",
    ],
    faqs: [
      { q: "How accurate is the predictor?", a: "It is exact about the past and uncertain about the future: it tells you precisely where your percentile sits against previously published closing cutoffs. What it cannot know is this year's applicant pool or seat matrix, so treat the output as a shortlist to act on, not a forecast." },
      { q: "Why does my percentile clear the cutoff but the college is still marked ambitious?", a: "Because branch and category matter. Your percentile may clear the college's overall cutoff while sitting below the closing figure for the specific branch and category combination you selected." },
      { q: "Does it cover private colleges and management quota?", a: "It covers seats filled through published cutoffs. Institute-level and management quota seats are not allocated on a published closing percentile, so they cannot be predicted this way — those are worth a direct conversation with the college." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.collegeFinder, T.cutoffs, T.compare, T.topRanked, T.counselling, T.deadlines],
  },

  // ── Best Placement Colleges ───────────────────────────────────────────────
  "best-placement-colleges": {
    howItWorksIntro:
      "This tool ranks Delhi colleges by the placement figures they report, and lets you set a minimum package so you only see colleges that clear the bar you care about.",
    steps: [
      { title: "Choose a stream", body: "Placement figures are only comparable within a stream. An engineering average and an MBA average measure different job markets." },
      { title: "Set a minimum average package", body: "This filters out colleges below your threshold instead of making you scan a long list." },
      { title: "Compare the ranked output", body: "Colleges are ordered by reported average package, with CollegeDelhi's recommended picks marked separately from the ranking itself." },
    ],
    basisHeading: "What these placement numbers are and are not",
    basisPoints: [
      "Figures are what each institute reports for its own placement cycle, as recorded in CollegeDelhi's database.",
      "An average package is pulled upward by a handful of very high offers. The median is a better guide to a typical outcome, and it is usually lower.",
      "'Highest package' is one student, often an international or exceptional offer. It says almost nothing about what you should expect.",
      "Placement percentage depends on who the college counts as 'eligible' and 'placed' — definitions differ between institutes, which limits direct comparability.",
      "Branch matters enormously. A college's overall average blends its strongest and weakest departments.",
    ],
    table: {
      heading: "What each placement metric actually tells you",
      columns: ["Metric", "What it measures", "How it can mislead"],
      rows: [
        ["Average package",    "Mean of all reported offers.",                       "A few outlier offers lift it well above what most students get."],
        ["Median package",     "The midpoint offer.",                                "Rarely published — but it is the most honest single number."],
        ["Highest package",   "The single largest offer that year.",                 "Often one student, sometimes an overseas role. Not a benchmark."],
        ["Placement %",        "Share of eligible students placed.",                 "Depends entirely on how 'eligible' is defined; students who opt out may be excluded."],
        ["Recruiter list",     "Companies that visited.",                            "A visit is not an offer, and a name may relate to one intern."],
      ],
      footnote: "Ask any college for branch-wise median and the eligible-versus-placed split for the last three years. Institutes that publish it are usually the ones worth trusting.",
    },
    tipsHeading: "Reading placement claims critically",
    tips: [
      "Ask for the number for your branch and your year, not the institute-wide headline.",
      "Ask how many students were in the eligible pool. A high percentage of a small pool is a different claim than it appears.",
      "Look for repeat recruiters across three years — consistency beats a single marquee name.",
      "Weigh the package against total course cost, not in isolation. The ROI Calculator does that comparison directly.",
    ],
    faqs: [
      { q: "Why is average package higher than what most graduates earn?", a: "Because an average is sensitive to outliers. A small number of exceptional offers pulls the mean well above the midpoint, so a typical graduate usually earns less than the advertised average. Where a median is available, trust it more." },
      { q: "Can I compare an engineering college with an MBA institute here?", a: "Not meaningfully. Filter by one stream at a time — the two hire into different markets at different salary levels, so a cross-stream comparison tells you about the market rather than the college." },
      { q: "Do these figures include internship stipends?", a: "They are intended to reflect full-time offers, but reporting conventions differ between institutes. If a number looks unusually high for the stream, ask the college precisely what it includes." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.placementCompare, T.roi, T.topRanked, T.compare, T.nirf, T.collegeFinder],
  },

  // ── Top Ranked Colleges ───────────────────────────────────────────────────
  "top-ranked-colleges": {
    howItWorksIntro:
      "This tool sorts Delhi colleges by the ranking signal you choose — NIRF rank, student rating or placement — because 'best' means different things depending on what you are optimising for.",
    steps: [
      { title: "Pick a ranking basis", body: "NIRF is a government assessment, student rating is lived experience, placement is outcome. They frequently disagree, and that disagreement is informative." },
      { title: "Filter by stream", body: "Rankings are only comparable within a discipline. NIRF itself publishes separate category tables." },
      { title: "Cross-check the top entries", body: "A college that ranks well on all three signals is a genuinely safe choice. One that ranks well on only one deserves a closer look." },
    ],
    basisHeading: "What each ranking signal measures",
    basisPoints: [
      "NIRF rank: India's official framework, scored on teaching and resources, research, graduation outcomes, outreach and perception. Only participating institutes are ranked.",
      "Student rating: aggregated reviews from students and alumni. Good on teaching quality, campus life and administration; subjective and sensitive to sample size.",
      "Placement: reported outcomes. Concrete, but shaped by reporting conventions — see the Best Placement Colleges tool for the caveats.",
      "NAAC grade: an accreditation band rather than a rank. It tells you a floor has been met, not a position in a league table.",
      "Absence from a ranking is not a verdict. NIRF participation is voluntary, and many good colleges do not submit.",
    ],
    table: {
      heading: "NAAC grades, decoded",
      intro: "NAAC grades appear throughout the rankings, so they are worth reading properly.",
      columns: ["Grade", "CGPA band", "What it signals"],
      rows: NAAC_GRADE_ROWS,
      footnote: "NAAC accreditation runs in cycles and can lapse. Check the validity date, not only the grade.",
    },
    tipsHeading: "Using rankings without being misled by them",
    tips: [
      "Compare within a stream and within a category. A multi-disciplinary university and a standalone engineering college are not competing on the same table.",
      "Look at department reputation for the course you want. Institute-level rank can hide a weak department and vice versa.",
      "Weight the signals to your own priority — research strength matters for a Master's, placement matters more for a terminal Bachelor's.",
      "Visit if you can. No ranking captures commute, teaching culture or how responsive the administration is.",
    ],
    faqs: [
      { q: "Why do NIRF rank and student rating disagree so often?", a: "They measure different things. NIRF weighs research output, faculty qualifications and institutional resources; student ratings reflect teaching, facilities and administration as experienced day to day. A research-heavy institute can rank highly while students report average teaching — and that is genuinely useful to know." },
      { q: "Is an unranked college a bad college?", a: "Not necessarily. NIRF participation is voluntary and newer institutes may not yet be eligible. Use NAAC accreditation, placement record and course approvals to assess those instead." },
      { q: "Which signal should I trust most?", a: "The one that matches your goal. For a research career, weight NIRF. For employment straight after graduation, weight placement — but read it critically. For quality of daily life on campus, weight student rating." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.nirf, T.naac, T.placement, T.compare, T.collegeFinder, T.counselling],
  },

  // ── Course Finder ─────────────────────────────────────────────────────────
  "course-finder": {
    howItWorksIntro:
      "Start from the course rather than the college. Pick what you want to study and the Course Finder shows which Delhi colleges actually run it, with their fees and entry route.",
    steps: [
      { title: "Choose your course and level", body: "Level separates genuinely different things — a Diploma, a Bachelor's and a PG programme in the same subject lead to different places." },
      { title: "Review the colleges offering it", body: "Only colleges approved to run that course appear, so you are not chasing a programme a college has discontinued." },
      { title: "Check the entry route per college", body: "The same course can be entered by different exams at different colleges. The entry route matters as much as the course name." },
    ],
    basisHeading: "What the course listings are based on",
    basisPoints: [
      "The courses each college is recorded as offering, with the level and duration attached.",
      "Fee ranges per course where the college publishes them, spanning the lowest to highest annual figure.",
      "Accepted entrance exams per course, which is why the same subject can appear with different entry requirements.",
      "Course names vary between universities — B.Tech and B.E. are largely equivalent, as are BBA and BMS in many cases. Search both if one returns little.",
    ],
    table: {
      heading: "Course levels and what they require",
      columns: ["Level", "Typical duration", "Usual entry requirement"],
      rows: [
        ["Diploma (post-10th)",   "3 years",     "Class 10 pass. Can lead to direct second-year engineering entry."],
        ["Bachelor's (UG)",       "3 – 4 years", "Class 12 in a relevant stream, plus an entrance exam for professional courses."],
        ["B.Arch",                "5 years",     "Class 12 with Mathematics, plus a valid NATA score."],
        ["MBBS",                  "5.5 years",   "Class 12 with Physics, Chemistry and Biology, plus NEET UG."],
        ["Integrated Master's",   "5 years",     "Class 12. Combines UG and PG; exiting early usually means no degree."],
        ["Master's (PG)",         "2 years",     "A relevant Bachelor's, plus a PG entrance where applicable."],
        ["Ph.D",                  "3+ years",    "A Master's plus an entrance test and interview."],
      ],
      footnote: "Durations and eligibility follow the affiliating university's regulations and can differ between institutes. Confirm on the college's own admission page.",
    },
    tipsHeading: "Choosing between similar courses",
    tips: [
      "Read the actual syllabus, not the course title. Two identically named programmes at different universities can diverge substantially.",
      "Check whether the course is approved by the relevant regulator — AICTE, PCI, BCI, NMC, COA — for the current year. An unapproved professional course can affect your eligibility later.",
      "For a professional course, ask what the course is a prerequisite for. Some PG routes and licences require a specific UG programme.",
      "Compare total cost across the full duration, not the first-year fee.",
    ],
    faqs: [
      { q: "Is B.Tech different from B.E.?", a: "In practice they are treated as equivalent for employment and higher study. The naming follows the university rather than the content, though B.Tech programmes sometimes lean slightly more applied. Neither is a disadvantage." },
      { q: "Why does one college list a course that another doesn't?", a: "Course approvals are granted per institute by the affiliating university and the relevant regulator. Colleges also add and discontinue programmes between cycles, so the set genuinely differs." },
      { q: "Can I switch course after admission?", a: "Sometimes, within the same institute and usually only in the first year, subject to seat availability and university rules. It is never guaranteed — choose as if the decision is final." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.collegeFinder, T.fees, T.compare, T.predictor, T.roi, T.counselling],
  },

  // ── Govt / Private Finder ─────────────────────────────────────────────────
  "government-private-colleges": {
    howItWorksIntro:
      "Ownership type changes fees, admission route and seat availability more than almost any other single factor. This tool splits Delhi colleges by type so you can compare like with like.",
    steps: [
      { title: "Pick an ownership type", body: "Government, government-aided, private unaided and deemed universities each operate under different fee and admission rules." },
      { title: "Narrow by stream and course", body: "Government provision is uneven across streams — plentiful in some, almost absent in others." },
      { title: "Compare within the type", body: "Once type is fixed, fees and cutoffs become genuinely comparable." },
    ],
    basisHeading: "How the types actually differ",
    basisPoints: [
      "Government and aided colleges charge fees set or approved by the state, which is why they are substantially cheaper — and why their cutoffs are the highest.",
      "Private unaided colleges set fees within the limits approved by the state's Fee Regulating Authority, and typically hold both CAP and institute-level quota seats.",
      "Deemed universities admit largely through their own process and set their own fees; state CAP counselling generally does not apply.",
      "Autonomous status is about academic freedom — designing its own syllabus and exams — and is independent of ownership.",
      "Scholarships and freeships (EBC, SC/ST post-matric, MahaDBT, NSP) apply differently by type, and can change the real cost dramatically.",
    ],
    table: {
      heading: "Ownership types compared",
      columns: ["Type", "Fee setting", "Admission route", "What to expect"],
      rows: [
        ["Government",       "Set by the state",                 "State CAP counselling",              "Lowest fees, highest cutoffs, fewest seats."],
        ["Government-aided", "State-approved, partly subsidised", "Mostly state CAP",                   "Close to government on cost; often long-established."],
        ["Private unaided",  "Approved by the Fee Regulating Authority", "CAP plus institute-level quota", "Higher fees, more seats, wider cutoff range."],
        ["Deemed university","Set by the university",            "Its own entrance and counselling",   "Highest fees; state CAP usually does not apply."],
        ["Autonomous",       "Follows its ownership type",       "Follows its ownership type",         "Own syllabus and exams; status is separate from ownership."],
      ],
      footnote: "Fee regulation is a state matter and changes between cycles. Treat the approved fee notice for the current year as the authority.",
    },
    tipsHeading: "Deciding between government and private",
    tips: [
      "Apply for scholarships and freeships before ruling a private college out on cost. For many eligible families the net figure is far lower than the sticker fee.",
      "Compare a government college's weaker department against a private college's strongest one — ownership alone does not settle course quality.",
      "Check the total across all years plus hostel, exam and development charges. First-year fees understate the real commitment.",
      "For a private college, ask for the Fee Regulating Authority's approved fee for the current year in writing.",
    ],
    faqs: [
      { q: "Are government colleges always better?", a: "They are almost always cheaper and usually harder to enter, which tends to concentrate strong students — but 'better' depends on the department. A well-run private college can outperform a government one in a specific course, particularly on placement support and infrastructure." },
      { q: "What is the difference between deemed and private?", a: "A deemed university has degree-granting powers of its own: it sets its own syllabus, exams and fees, and admits through its own process. A private affiliated college awards the affiliating university's degree and usually participates in state counselling." },
      { q: "Can I get a government-college fee at a private college?", a: "Not directly, but scholarships and freeships can close much of the gap for eligible candidates. Check EBC, SC/ST post-matric, MahaDBT and NSP eligibility before deciding." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.fees, T.naac, T.collegeFinder, T.compare, T.roi, T.counselling],
  },

  // ── NAAC Accredited ───────────────────────────────────────────────────────
  "naac-accredited-colleges": {
    howItWorksIntro:
      "NAAC accreditation is the closest thing to an independent quality audit of an Indian college. This tool lets you browse Delhi colleges by their NAAC grade and understand what each grade actually means.",
    steps: [
      { title: "Choose a grade band", body: "Grades run from A++ down to C. Each maps to a defined CGPA range, so the band is a real measurement rather than a label." },
      { title: "Filter by stream", body: "Accreditation is institution-wide, so pair it with course-level checks for the subject you want." },
      { title: "Check the accreditation is current", body: "Accreditation runs in cycles and expires. A grade from a lapsed cycle is historical." },
    ],
    basisHeading: "What NAAC does and does not assess",
    basisPoints: [
      "NAAC assesses the institution across curriculum, teaching and learning, research, infrastructure, student support, governance and institutional values.",
      "The grade is institution-wide. It does not rate individual departments, so a strong college can still house a weak one.",
      "It is an accreditation, not a ranking — it tells you a standard was met, not a league position. NIRF does the ranking.",
      "Accreditation is voluntary and cyclical. Newer institutes are not eligible until they have graduated a batch, so 'not accredited' can simply mean 'too new'.",
      "NAAC does not assess placement outcomes, which is why a good grade and a weak placement record can coexist.",
    ],
    table: {
      heading: "NAAC grade bands",
      columns: ["Grade", "CGPA band", "What it signals"],
      rows: NAAC_GRADE_ROWS,
      footnote: "Verify a college's current grade and its validity period on NAAC's official portal before treating it as decisive.",
    },
    tipsHeading: "Using accreditation in a shortlist",
    tips: [
      "Use NAAC as a floor, not a ranking: it is good for excluding institutions, less good for choosing between two strong ones.",
      "Always check the cycle's validity date. An A grade from an expired cycle is not a current assessment.",
      "Pair the grade with regulator approval for your specific course — AICTE, PCI, BCI, NMC or COA as applicable.",
      "For a new institute with no accreditation, look instead at promoter track record, faculty qualifications and regulator approvals.",
    ],
    faqs: [
      { q: "Does a NAAC A+ grade guarantee good placements?", a: "No. NAAC does not assess placement outcomes at all — it measures teaching, research, infrastructure and governance. Use the placement tools for outcomes, and treat the two as separate questions." },
      { q: "Should I avoid a college with no NAAC accreditation?", a: "Not automatically. Accreditation is voluntary and requires a graduated batch, so genuinely new institutes cannot hold it. What matters is that some verifiable quality signal exists — regulator approval, university affiliation, faculty credentials." },
      { q: "Is NAAC the same as NIRF?", a: "No. NAAC accredits: it certifies that an institution meets a standard, expressed as a grade. NIRF ranks: it orders institutions against each other. A college can be highly accredited and unranked, or ranked and modestly accredited." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.nirf, T.topRanked, T.govtPrivate, T.compare, T.collegeFinder, T.counselling],
  },

  // ── AI College Finder ─────────────────────────────────────────────────────
  // Page already has "Need More Help?" — we add the other five.
  "ai-finder": {
    howItWorksIntro:
      "The AI College Finder takes a plain-English description of what you want and turns it into a filtered, ranked shortlist. You do not have to know which filter to set — you describe the outcome.",
    steps: [
      { title: "Describe what you are looking for", body: "Write it as you would say it: the course, roughly what you can spend, the area of Delhi NCR, and what matters to you — hostel, placements, a quiet campus." },
      { title: "The request is turned into filters", body: "Your description is mapped onto the same underlying fields the manual tools use: course, fee range, location, accreditation, exam and placement." },
      { title: "Review and refine", body: "The shortlist comes back with the reasoning attached. If it read your intent wrongly, say so in the next message — it is a conversation, not a one-shot form." },
    ],
    basisHeading: "What the AI can and cannot do here",
    basisPoints: [
      "It searches CollegeDelhi's own college database. It does not browse the web, so it cannot surface a college that is not in the database.",
      "Rankings and matches come from stored fields — fees, courses, accreditation, placement, cutoffs — not from the model's own opinion of a college.",
      "The explanation attached to each suggestion is generated from those same fields, so it can be checked against the college's profile page.",
      "It can misread an ambiguous request. 'Good college, low fees' has no single answer, and you will get a broad list — being specific produces a better shortlist.",
      "For an admission decision, treat the output as a shortlist to verify, not as advice. Confirm every fee and cutoff on the college's official page.",
    ],
    table: {
      heading: "Vague request vs. specific request",
      intro: "The single biggest factor in output quality is how much you put in. Both columns are valid inputs; the right one gives a usable shortlist.",
      columns: ["Instead of", "Try", "Why it works better"],
      rows: [
        ["\"Best college in Delhi\"", "\"Best CSE college in Delhi under ₹2L a year\"", "Names a course and a budget, so the list can actually be filtered."],
        ["\"Cheap engineering college\"", "\"Engineering college in Delhi with fees under ₹1L and a hostel\"", "Turns 'cheap' into a number and adds a real constraint."],
        ["\"Good placements\"", "\"Delhi college with strong IT placements for a BCA graduate\"", "Ties the outcome to a course and a sector."],
        ["\"MBA college\"", "\"MBA in Delhi accepting CAT or CMAT, under ₹5L total, in Dwarka or Noida\"", "Gives exam, total budget and location in one go."],
      ],
    },
    tipsHeading: "Getting a better shortlist",
    tips: [
      "Give a number wherever you have one — a fee ceiling, a percentile, a commute limit. Numbers are what the filters actually act on.",
      "Mention your entrance exam and category; without them the list cannot be matched against cutoffs.",
      "Ask follow-up questions rather than restarting. 'Same list but only government colleges' works.",
      "Cross-check anything that will drive a decision against the college's own profile page and its official admission notice.",
    ],
    faqs: [
      { q: "Is this actually AI, or just a search filter with a chat box?", a: "The language understanding is a model — it reads your sentence and decides which filters to apply. The results themselves are not generated: they come from the college database, which is why each suggestion can be traced back to stored fees, cutoffs and placement fields rather than invented text." },
      { q: "Can it tell me my admission chances?", a: "Only as well as a cutoff comparison can. If you give it your exam, score and category it will match you against published cutoffs the same way the College Predictor does. It cannot know this year's applicant numbers or seat matrix, so no chance figure would be honest." },
      { q: "Why did it suggest a college that does not fit what I asked?", a: "Usually one constraint was read more loosely than you intended, or too few colleges matched everything at once and the list was widened. Tell it which constraint is non-negotiable and ask again." },
      dataFreshnessFaq,
      freeFaq,
    ],
    related: [T.collegeFinder, T.predictor, T.compare, T.counselling, T.courseFinder, T.roi],
  },

  // ── Compare Colleges ──────────────────────────────────────────────────────
  // Page already has "Why Compare..." + its own FAQ — we add four.
  "compare": {
    howItWorksIntro:
      "Comparison puts the same fields side by side for every college you pick, so you are reading like against like instead of jumping between two profile pages and trying to hold the numbers in your head.",
    steps: [
      { title: "Add the colleges", body: "Pick them from search, or use the compare button on any college card while you browse." },
      { title: "Read across one row at a time", body: "Each row is a single field — fees, placement, accreditation, cutoff — across every selected college. Rows, not columns, are where the decision gets made." },
      { title: "Narrow to a genuine shortlist", body: "Drop anything that fails a hard constraint (budget, course not offered, location) and compare what remains on the fields you actually care about." },
    ],
    basisHeading: "What is being compared, and the traps in each field",
    basisPoints: [
      "Fees: shown as a range because it varies by course and category. Compare the same course, and compare total cost across all years rather than year one.",
      "Placement: averages are pulled up by outliers, and each institute defines 'eligible' and 'placed' differently. Treat a small gap between two colleges as noise.",
      "Accreditation: a NAAC grade is institution-wide. Two colleges with the same grade can differ a lot in the department you care about.",
      "Cutoffs: only comparable within the same exam, category and branch.",
      "Anything not in the table — teaching quality, commute, campus culture, how responsive the administration is — does not show up here and often matters more.",
    ],
    table: {
      heading: "Which field should decide it",
      intro: "Not every row deserves equal weight. It depends on what the degree is for.",
      columns: ["If your priority is", "Weight most", "Largely ignore"],
      rows: [
        ["A job straight after the degree", "Placement record for your branch, recruiter repeat rate", "NIRF research score"],
        ["Higher study or research later",  "Faculty qualifications, NIRF, research output",             "Highest package"],
        ["Keeping total cost down",         "Total fees across all years, scholarship eligibility",      "Marquee recruiter names"],
        ["A specific specialisation",       "Whether the branch exists and its department strength",     "Institute-wide averages"],
        ["Daily quality of life",           "Location and commute, hostel, student reviews",             "Rankings generally"],
      ],
    },
    tipsHeading: "Comparing well",
    tips: [
      "Compare three or four colleges at most. Beyond that every column starts to look the same and the exercise stops helping.",
      "Fix your hard constraints first and only compare the colleges that already clear them.",
      "When two colleges look equal on paper, the tie-breaker is almost always commute, department reputation or fees — not a one-point ranking gap.",
      "Visit or speak to a current student before committing. No table captures what the place is like.",
    ],
    related: [T.collegeFinder, T.roi, T.placement, T.nirf, T.fees, T.counselling],
  },

  // ── Free Counselling ──────────────────────────────────────────────────────
  // Page already has "What Happens in Your Session?" + its own FAQ — we add four.
  "counselling": {
    basisHeading: "What a counsellor can help with — and what they cannot",
    basisPoints: [
      "Reading your score against realistic options, including colleges you may not have considered.",
      "Explaining the CAP counselling process: round structure, preference filling, document requirements and the deadlines that actually matter.",
      "Working out real cost after scholarships and freeships you may be eligible for, rather than sticker fees.",
      "What they cannot do: guarantee a seat, influence a cutoff, or arrange admission outside the official process. Anyone promising that is not worth listening to.",
      "The final decision on any seat rests with the admitting authority and the published merit list.",
    ],
    table: {
      heading: "What to have ready before the call",
      intro: "A ten-minute call goes much further when these are at hand.",
      columns: ["Bring", "Why it matters"],
      rows: [
        ["Your exam name and score or percentile", "Nothing specific can be said without it — it decides which colleges are even in range."],
        ["Your category",                          "Reserved-category cutoffs differ from open-category ones for the same seat."],
        ["Class 10 and 12 marks",                  "Some courses have a minimum-percentage eligibility bar independent of the entrance exam."],
        ["A realistic annual budget",              "Decides whether government, aided or private is the right conversation."],
        ["Preferred course and any location limit","Turns a broad discussion into a specific shortlist."],
        ["Domicile and caste certificate status",  "A missing or expired certificate can invalidate a claim, and it takes time to fix."],
      ],
      footnote: "Do not share bank details, card numbers or OTPs with anyone claiming to arrange admission. Official fees are paid only to the institute or the state portal.",
    },
    tipsHeading: "Getting the most out of the session",
    tips: [
      "Write your questions down first. Sessions are short and it is easy to forget the one thing you actually needed.",
      "Ask for a tiered list — safe, target and ambitious — rather than a single recommendation.",
      "Ask what could go wrong: which document, deadline or eligibility rule is most likely to trip you up.",
      "Verify anything you are told against the official notification before you act on it. A good counsellor will expect you to.",
    ],
    related: [T.collegeFinder, T.predictor, T.fees, T.deadlines, T.compare, T.cutoffs],
  },

  // ── ROI Calculator ────────────────────────────────────────────────────────
  // Page already has three sections plus its FAQ — we add two.
  "roi-calculator": {
    howItWorksIntro:
      "Return on investment reframes the fee question: not 'is this expensive?' but 'how long does this degree take to pay for itself?' The calculator puts total cost against expected earnings to answer that.",
    steps: [
      { title: "Enter the total cost, not the first-year fee", body: "Add every year's tuition plus hostel, exam and development charges. A four-year course at a modest annual fee can still be a large total." },
      { title: "Use a realistic starting salary", body: "Use the median for your branch if you can find it, not the advertised average and certainly not the highest package. The average is inflated by a few outlier offers." },
      { title: "Read the payback period", body: "The output is how long the salary difference takes to recover the cost. A shorter payback means less financial risk if things do not go to plan." },
    ],
    basisHeading: "What the calculation assumes",
    basisPoints: [
      "It compares total course cost against expected earnings. It is arithmetic on your inputs, not a forecast — change the salary input and the answer changes.",
      "It does not model salary growth, inflation, or the tax you will actually pay, all of which shift a real payback period.",
      "Education-loan interest is a real cost and can add substantially over a repayment term. Include it in total cost if you are borrowing.",
      "Scholarships and freeships reduce total cost directly and are the single biggest lever most families have. Check eligibility before concluding a college is unaffordable.",
      "A degree's value is not only financial. A cheaper course with worse teaching is not automatically the better decision.",
    ],
    related: [T.fees, T.placement, T.placementCompare, T.compare, T.govtPrivate, T.counselling],
  },

  // ── Fees Calculator ───────────────────────────────────────────────────────
  // Page already has five sections — we add one.
  "delhi-college-fees-calculator": {
    basisHeading: "What the estimate includes — and the costs it does not",
    basisPoints: [
      "Included: tuition across the full course duration, based on the fee range each college publishes for that course and category.",
      "Usually NOT included and frequently underestimated: hostel and mess, exam and university charges, development or infrastructure fees, caution deposit, uniform or equipment, and a laptop where the course requires one.",
      "Fees differ by category. Open-category figures are the highest, and EBC, SC/ST and OBC candidates may pay substantially less or nothing after a freeship.",
      "Scholarships and freeships (MahaDBT, NSP, EBC, SC/ST post-matric, institute merit awards) reduce the real figure and are applied for separately — the estimate does not assume any of them.",
      "Private-college fees are set within limits approved by the state's Fee Regulating Authority and can be revised between cycles. Treat the current year's approved fee notice as the authority, and get it in writing before you pay.",
    ],
    related: [T.roi, T.govtPrivate, T.collegeFinder, T.compare, T.counselling, T.deadlines],
  },

  // ── Admission Deadline Tracker ────────────────────────────────────────────
  // Page already has five sections — we add one.
  "delhi-admission-deadline-tracker-2026": {
    tipsHeading: "How people actually miss admission deadlines",
    tips: [
      "Certificates, not forms. Domicile, caste, caste-validity, non-creamy-layer and income certificates take weeks to issue and are the most common reason a claim is rejected at verification. Start them before the application window opens.",
      "Assuming the registration deadline is the only one. Application, document verification, preference filling, seat acceptance and fee payment each close separately — missing the seat-acceptance window forfeits an allotted seat.",
      "Leaving it to the last day. Official portals slow down or fall over under deadline load, and there is no appeal for a submission that did not go through.",
      "Filling a short preference list. Listing only a few colleges is the most common reason a candidate with a usable score ends up unallotted.",
      "Trusting a screenshot. Dates get extended and occasionally pulled forward — confirm against the official CET Cell or university notification before relying on any date.",
    ],
    related: [T.predictor, T.collegeFinder, T.fees, T.counselling, T.cutoffs, T.compare],
  },
}

/** Human-readable tool name used in section headings, per route key. */
export const TOOL_NAMES: Record<string, string> = {
  "college-finder": "College Finder",
  "admission-predictor": "College Predictor",
  "best-placement-colleges": "Placement Finder",
  "top-ranked-colleges": "Top Ranked Colleges tool",
  "course-finder": "Course Finder",
  "government-private-colleges": "Govt / Private Finder",
  "naac-accredited-colleges": "NAAC Finder",
  "ai-finder": "AI College Finder",
  "compare": "college comparison",
  "counselling": "counselling session",
  "roi-calculator": "ROI Calculator",
  "delhi-college-fees-calculator": "Fees Calculator",
  "delhi-admission-deadline-tracker-2026": "Deadline Tracker",
}

/**
 * Which section blocks each page needs from ToolPageSections.
 *
 * Pages absent from this map get all six. The entries below are pages that
 * already ship some of their own sections — they are topped up to six rather
 * than given a second FAQ or a duplicate "related guides" list.
 */
export const TOOL_SECTIONS: Record<string, ToolSectionKey[]> = {
  // has "Need More Help?" → +5 = 6
  "ai-finder": ["howItWorks", "basis", "table", "tips", "faqs"],
  // has "Why Compare Colleges Before You Decide" + its own FAQ → +4 = 6
  "compare": ["howItWorks", "basis", "table", "tips"],
  // has "What Happens in Your Session?" (its own how-it-works) + FAQ → +4 = 6
  "counselling": ["basis", "table", "tips", "related"],
  // has 4 sections incl. its own FAQ → +2 = 6
  "roi-calculator": ["howItWorks", "basis"],
  // has 5 sections incl. FAQ and related guides → +1 = 6
  "delhi-college-fees-calculator": ["basis"],
  // has 5 sections incl. FAQ and related guides → +1 = 6
  "delhi-admission-deadline-tracker-2026": ["tips"],
}
