import type { Guide } from "@/components/seo/DeepGuide"

// Evergreen MBA exam and cutoff guidance. No dates, fees, question counts or cutoff values appear here because they change
// every cycle. Each section tells the reader where to confirm the current figure.

export const mbaExamsGuide: Guide = {
  title: "MBA entrance exams for Delhi NCR colleges: CAT, XAT, CMAT, MAT, GMAT and more",
  intro:
    "Most MBA and PGDM colleges in Delhi, Gurugram, Noida and Ghaziabad admit through a national entrance exam, followed by a group discussion, written ability test and personal interview. Choosing the right exam matters, because each exam opens a different set of schools and each has its own format and calendar. This guide explains what each exam is, who it suits, how to choose between them, and how to plan your preparation. Always confirm dates, fees and the latest pattern on each exam's official website.",
  sections: [
    {
      id: "exam-overview",
      heading: "The main MBA entrance exams at a glance",
      table: {
        head: ["Exam", "Conducted by", "Accepted by", "Good fit if"],
        rows: [
          ["CAT", "One of the Indian Institutes of Management, on rotation", "IIMs and many leading business schools", "You want the widest choice and can prepare for a competitive exam"],
          ["XAT", "XLRI, Jamshedpur", "XLRI, XAMI member schools and many others", "You are comfortable with a decision making section and want more options"],
          ["CMAT", "National Testing Agency", "AICTE approved management institutes", "You want a shorter route into many private and university schools"],
          ["MAT", "All India Management Association", "A wide range of private business schools", "You want several attempts in a year as a back-up"],
          ["GMAT", "Graduate Management Admission Council", "Schools that accept an international score", "You have work experience or plan to apply abroad as well"],
          ["NMAT", "Graduate Management Admission Council", "NMIMS and some other schools", "You are targeting schools that use it"],
          ["SNAP", "Symbiosis International University", "Symbiosis institutes", "You are applying to Symbiosis schools"],
        ],
      },
      paragraphs: [
        "Acceptance changes by school and by year. Before you register, open the admission page of every school on your list and write down which exams it accepts for the current cycle.",
      ],
    },
    {
      id: "cat",
      heading: "CAT: the widest door",
      paragraphs: [
        "The Common Admission Test is conducted by the Indian Institutes of Management, with one IIM taking responsibility each year. It tests verbal ability and reading comprehension, data interpretation and logical reasoning, and quantitative ability. Scores are reported as percentiles, which show the share of candidates who scored below you.",
        "CAT is the exam most Delhi NCR business schools prefer for their top programmes, and a strong percentile also opens many private schools. Because of its competitiveness, it needs the longest preparation. Check the official CAT website for the current pattern, registration window and fee.",
      ],
      links: [{ label: "CAT accepting colleges in Delhi", href: "/cat-colleges-delhi" }],
    },
    {
      id: "xat",
      heading: "XAT: a different test with more schools",
      paragraphs: [
        "The Xavier Aptitude Test is conducted by XLRI, Jamshedpur. Along with verbal ability, quantitative ability and data interpretation, it includes a decision making section and a general knowledge section that is evaluated separately in many cycles. Many schools beyond XLRI accept it, which makes it a useful second exam alongside CAT.",
      ],
    },
    {
      id: "cmat-mat",
      heading: "CMAT and MAT: practical options for many private schools",
      paragraphs: [
        "CMAT is conducted by the National Testing Agency and is accepted by many AICTE approved management institutes. MAT is conducted by the All India Management Association several times a year, so you can take it more than once if the first attempt does not go well. Neither is a substitute for CAT at the most selective schools, but both can secure a seat at good private schools, and both are worth taking as insurance.",
      ],
    },
    {
      id: "gmat-nmat-snap",
      heading: "GMAT, NMAT and SNAP",
      paragraphs: [
        "GMAT is conducted by the Graduate Management Admission Council and is widely accepted internationally. A smaller number of Indian schools accept it for one-year or executive programmes, so it makes most sense if you have work experience or plan to apply abroad too. NMAT is also conducted by the council and is used mainly by NMIMS and a few other schools. SNAP is conducted by Symbiosis International University for the Symbiosis institutes.",
      ],
    },
    {
      id: "choose-exam",
      heading: "How to choose which exams to take",
      bullets: [
        "Start from the schools, not the exam. List the schools you would join and note the exams each accepts.",
        "Take CAT if you can prepare seriously, since it opens the most doors.",
        "Add one or two exams that overlap with your target schools, such as XAT or CMAT.",
        "Treat MAT as insurance if your main attempts are early in the cycle.",
        "Do not register for exams no school on your list accepts.",
        "Check each exam's registration window early, because several close months before the test.",
      ],
    },
    {
      id: "prepare",
      heading: "A realistic preparation plan",
      paragraphs: ["Exact timelines differ, but most students do better with a steady plan than with a last-minute rush."],
      bullets: [
        "Six to nine months before the exam: read the official syllabus and pattern, take a diagnostic mock test and find your weakest section.",
        "Months two to five: work on concepts for quantitative ability and build a daily reading habit for verbal ability.",
        "Months five to seven: take full-length mock tests every week and review every mistake.",
        "Final month: reduce new material, revise formulas and practise time management.",
        "After the exam: start preparing for the group discussion, written ability test and interview while you wait for results.",
      ],
      links: [{ label: "MBA admission without CAT", href: "/mba-admission-delhi-without-cat" }, { label: "PGDM vs MBA", href: "/pgdm-vs-mba-delhi" }],
    },
    {
      id: "after-exam",
      heading: "What happens after the exam",
      paragraphs: [
        "A good score gets you a shortlist call, not a seat. Schools then assess you through a group discussion or written ability test and a personal interview, and combine these with your exam score, academic record and work experience. Prepare for this stage as seriously as for the exam. Practise speaking on current business topics, review your resume and be ready to explain why you want an MBA and why that school.",
      ],
      links: [{ label: "How MBA cutoffs work", href: "/mba-cutoffs-delhi" }, { label: "Best MBA colleges in Delhi", href: "/mba-colleges-delhi" }],
    },
  ],
  faqs: [
    { q: "Which MBA exam is best for Delhi colleges?", a: "CAT opens the most schools, but the best exam is the one your target schools accept. Check the admission page of each school and plan around those exams." },
    { q: "Can I get into a good MBA college without CAT?", a: "Yes. Many schools accept XAT, CMAT, MAT, GMAT or their own tests. The most selective programmes lean on CAT, so check the exams each school accepts for the current cycle." },
    { q: "How many exams should I take?", a: "Most students take CAT plus one or two others that overlap with their target schools. Taking too many exams spreads your preparation thin." },
    { q: "What does a percentile mean?", a: "A percentile shows the share of candidates who scored below you. A 90 percentile means you scored higher than 90 per cent of test takers." },
    { q: "Can freshers apply for MBA in Delhi?", a: "Most full-time programmes accept freshers. Some programmes prefer or require work experience, so check eligibility on each school's page." },
    { q: "Where do I find official dates and fees?", a: "On each exam's official website. Dates and fees change every cycle, so avoid relying on old posts or third party lists." },
    { q: "How can I get help shortlisting schools for my score?", a: "Use the form on this page. A counsellor will suggest schools that match your exam score band, experience and specialisation interest, at no charge." },
  ],
}

export const mbaCutoffsGuide: Guide = {
  title: "MBA cutoffs in Delhi NCR: how to read them and estimate your chances",
  intro:
    "Students search for 'MBA cutoff in Delhi' hoping for one number. In practice there is no single cutoff. Each school sets its own shortlisting bar, the bar changes every year, and it differs by category and by exam. We do not publish cutoff numbers that we cannot trace to an official source, because a wrong number can cost you an application. This guide shows you how cutoffs actually work, where to find the real figures, and how to turn them into a realistic shortlist.",
  sections: [
    {
      id: "what-is-cutoff",
      heading: "What an MBA cutoff really means",
      paragraphs: [
        "A cutoff is usually the minimum exam percentile a school uses to decide whom to call for the next stage. It is not a guarantee of admission. Many schools also set sectional cutoffs, which means you need a minimum percentile in each section, not just overall. Clearing the cutoff gets you an invitation to the group discussion, written ability test and interview, where the final decision is made.",
      ],
      bullets: [
        "Shortlisting cutoff: decides who is called for the selection round.",
        "Sectional cutoff: a minimum percentile in each exam section.",
        "Final selection: a combined score from the exam, group discussion or written test, interview, academics and work experience.",
        "Category cutoffs: reserved categories often have different shortlisting percentiles.",
      ],
    },
    {
      id: "why-it-changes",
      heading: "Why last year's cutoff is only a guide",
      paragraphs: [
        "Cutoffs move with the number of applicants, the difficulty of the exam, the number of seats and how many students accept offers elsewhere. A school that shortlisted at one percentile last year can change that bar this year. Use past cutoffs to build a range, never to make a final decision. When a school says nothing about cutoffs, it usually means it uses a composite score instead.",
      ],
    },
    {
      id: "where-to-find",
      heading: "Where to find the real numbers",
      bullets: [
        "The school's own admission page or brochure for the current cycle.",
        "The shortlisting criteria the school publishes after results are announced.",
        "The exam's official website for score cards and percentile information.",
        "Admissions teams, by email or phone, when a figure is not published.",
        "Current students and recent alumni, who can tell you what they scored and which stages mattered.",
      ],
      paragraphs: ["Be cautious about unsourced cutoff tables on forums and third party sites. Many are copied from older years or are guesses."],
    },
    {
      id: "chance-sheet",
      heading: "Build your own chance sheet",
      paragraphs: [
        "Copy this table into a spreadsheet and fill it from official sources. It takes an hour and gives you a shortlist you can trust.",
      ],
      table: {
        head: ["School", "Exam accepted", "Published shortlisting percentile", "Sectional cutoff", "Deadline", "Total fee", "Your score", "Reach, target or safe"],
        rows: [
          ["School one", "Fill from official page", "Fill", "Fill", "Fill", "Fill", "Your percentile", "Decide"],
          ["School two", "Fill from official page", "Fill", "Fill", "Fill", "Fill", "Your percentile", "Decide"],
          ["School three", "Fill from official page", "Fill", "Fill", "Fill", "Fill", "Your percentile", "Decide"],
        ],
      },
      bullets: [
        "Safe: your score clears the last published cutoff with a comfortable margin.",
        "Target: your score is close to the cutoff, either side of it.",
        "Reach: your score is below the cutoff but the school fits your goals, so apply only if your profile is strong elsewhere.",
        "Aim for a mix: a few targets, one or two safe schools and one or two reaches.",
      ],
    },
    {
      id: "improve-chances",
      heading: "What to do if your score is below your target cutoff",
      bullets: [
        "Look at schools that accept a different exam where you may score better, such as XAT, CMAT or MAT.",
        "Strengthen the rest of your profile, because many schools weigh academics and work experience heavily.",
        "Prepare seriously for the group discussion and interview, which can change the final outcome.",
        "Consider retaking the exam if the cycle allows and you can improve meaningfully.",
        "Apply to a spread of schools instead of putting everything on a few reaches.",
      ],
      links: [{ label: "MBA entrance exams", href: "/mba-entrance-exams-delhi" }, { label: "MBA without CAT", href: "/mba-admission-delhi-without-cat" }, { label: "Low fee MBA colleges", href: "/low-fees-mba-colleges-delhi" }],
    },
    {
      id: "related",
      heading: "Explore MBA colleges by city and type",
      links: [
        { label: "Best MBA colleges in Delhi", href: "/mba-colleges-delhi" },
        { label: "MBA colleges in Gurgaon", href: "/mba-colleges-gurgaon" },
        { label: "MBA colleges in Noida", href: "/mba-colleges-noida" },
        { label: "Government MBA colleges", href: "/government-mba-colleges-delhi" },
        { label: "PGDM colleges", href: "/pgdm-colleges-delhi" },
        { label: "MBA scholarships", href: "/mba-colleges-delhi-scholarship" },
      ],
    },
  ],
  faqs: [
    { q: "What is the CAT cutoff for MBA colleges in Delhi?", a: "It differs for each school and changes every year, and it differs by category. Check each school's published shortlisting criteria for the current cycle instead of relying on a single number from a third party site." },
    { q: "Is clearing the cutoff enough to get admission?", a: "No. The cutoff only gets you shortlisted. The final decision combines your exam score, group discussion or written test, interview, academics and work experience." },
    { q: "Do cutoffs differ by category?", a: "Yes. Reserved categories often have different shortlisting percentiles. Check the school's admission page for category specific criteria." },
    { q: "Can I apply if my score is just below last year's cutoff?", a: "You can, as a reach option, but cutoffs change each year. Keep most of your applications in the target and safe groups." },
    { q: "Why do you not list exact cutoffs?", a: "Because we only publish numbers we can trace to an official source. A wrong figure can mislead your decisions, so we show you how to find the real ones and help you shortlist." },
    { q: "How can I find out which schools fit my percentile?", a: "Use the form on this page. A counsellor will share the schools that fit your score band and the cutoffs each school has published." },
  ],
}
