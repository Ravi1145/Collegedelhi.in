import type { Guide } from "@/components/seo/DeepGuide"

// Evergreen long-form guides. No cutoffs, fees, packages or dates are stated here because they change every cycle;
// the guides teach how to evaluate and where to confirm the current numbers.

export const delhiCollegesGuide: Guide = {
  title: "How to choose the best college in Delhi: a complete guide",
  intro:
    "Delhi is one of the few Indian cities where a student can find a central university, a Delhi government university, several state-funded technical institutes, national-level medical and law institutions, and a large private sector within one metro network. That range is an advantage, but it also makes the choice harder. This guide explains how the system fits together, how to read rankings and accreditation properly, how to decide between government and private options, and how to avoid the mistakes that cost students a year or a lot of money.",
  sections: [
    {
      id: "how-delhi-system-works",
      heading: "How higher education in Delhi is organised",
      paragraphs: [
        "Colleges in Delhi sit under several different types of institution, and the type decides how you apply. Central universities such as the University of Delhi, Jamia Millia Islamia and Jawaharlal Nehru University run their own admission processes. Delhi government universities, including Delhi Technological University, Netaji Subhas University of Technology and Indira Gandhi Delhi Technical University for Women, admit through their own counselling arrangements. Guru Gobind Singh Indraprastha University (GGSIPU) runs a large affiliating system, and many private colleges in Delhi and nearby cities are affiliated to it. National institutions such as the IITs, AIIMS and the National Law University have separate national exam routes.",
        "Because of this, there is no single 'Delhi admission form'. Before you shortlist, write down which route each college uses, because the exam you prepare for decides which colleges are open to you.",
      ],
      table: {
        head: ["Type of institution", "Examples in Delhi NCR", "Usual way in"],
        rows: [
          ["Central university", "University of Delhi, Jamia Millia Islamia, JNU", "A national entrance test, commonly CUET for many undergraduate courses; confirm the current cycle"],
          ["Delhi state technical university", "DTU, NSUT, IGDTUW", "JEE Main based counselling; confirm the current counselling body and quota rules"],
          ["Affiliating university colleges", "GGSIPU-affiliated colleges in Delhi and nearby cities", "University counselling; rules differ by course and year"],
          ["National institute", "IIT Delhi, AIIMS Delhi, NLU Delhi", "JEE Advanced, NEET UG, AILET and similar national exams"],
          ["Private university or college", "Several in Delhi, Noida, Greater Noida and Gurugram", "Own entrance test or exam score plus interview; direct admission is common"],
        ],
      },
    },
    {
      id: "read-rankings",
      heading: "How to read NIRF rankings, NAAC grades and approvals",
      paragraphs: [
        "Three things are often mixed up. NIRF is the National Institutional Ranking Framework published by the Ministry of Education. It ranks institutions by category such as overall, engineering, management, pharmacy, law and medical, and it is published every year. NAAC is the National Assessment and Accreditation Council, which grades the quality of an institution on a letter scale. Approvals from bodies such as UGC and AICTE tell you whether a college and its course are recognised at all.",
        "A ranking compares institutions with each other in a single year. An accreditation grade tells you whether a college meets a quality standard. An approval tells you whether the degree is valid. A good shortlist uses all three: check that the course is approved, check the accreditation status, and use the ranking to compare options.",
      ],
      bullets: [
        "Check the latest NIRF list for the category that matches your course. An overall rank says little about a specific programme.",
        "Check NAAC status on the council's official website, because the accreditation framework is being revised and old grades can expire.",
        "For engineering and management programmes, check the AICTE approval for the specific course and year of intake.",
        "A college can be strong in one department and weak in another. Always look at the department you will actually join.",
      ],
      links: [{ label: "NAAC A+ colleges in Delhi", href: "/naac-a-plus-colleges-delhi" }, { label: "NAAC accredited colleges", href: "/naac-accredited-colleges" }],
    },
    {
      id: "government-vs-private",
      heading: "Government or private: how to decide",
      paragraphs: [
        "Government and state-funded colleges in Delhi charge far lower fees and usually attract strong peer groups, but entry is competitive and seats are limited. Private colleges offer more seats and more flexibility, but fees vary widely and quality varies even more. Neither category is automatically better. The right comparison is between a specific course at a specific college and your realistic alternatives.",
      ],
      table: {
        head: ["Factor", "Government or state-funded", "Private"],
        rows: [
          ["Fees", "Generally much lower", "Wide range; compare the total cost of the full course, not one year"],
          ["Admission", "Entrance exam or merit based, competitive", "Entrance score, merit and sometimes interview; more seats"],
          ["Peer group", "Usually selected through a national or state exam", "Mixed; depends on the college's own cutoff"],
          ["Facilities", "Varies; older campuses in some cases", "Often newer campuses; check what is actually available"],
          ["Placements", "Strong at top institutes; varies below that", "Varies widely; verify with the placement report"],
          ["Flexibility", "Fixed curriculum, fixed rules", "More electives and industry tie-ups at some colleges"],
        ],
      },
      links: [{ label: "Government colleges in Delhi", href: "/government-colleges-delhi" }, { label: "Low fee colleges in Delhi", href: "/low-fee-colleges-delhi" }, { label: "Colleges in Delhi with hostel", href: "/colleges-in-delhi-with-hostel" }],
    },
    {
      id: "choose-by-stream",
      heading: "Start with the stream, not the college name",
      paragraphs: [
        "Students often search for 'best college in Delhi' as though one answer fits everyone. The better question is which college is best for the course you want and the score you can realistically expect. A college that is excellent for humanities may be an average choice for engineering.",
      ],
      bullets: [
        "Engineering: compare the branch you want, not only the college. Computer science seats close at a very different cutoff from civil or production engineering at the same college.",
        "Management: look at the entrance exams each business school accepts and the profile of the batch, not only the headline package.",
        "Medical: admission is through national counselling after NEET UG; the government and private medical seat structures are very different in cost.",
        "Law: check whether the college is recognised by the Bar Council of India and which entrance test it uses.",
        "Arts, science and commerce: Delhi University colleges differ greatly by course, so check the specific course's admission process and the college's strengths.",
      ],
      links: [
        { label: "Engineering colleges", href: "/engineering-colleges-delhi" },
        { label: "MBA colleges", href: "/mba-colleges-delhi" },
        { label: "Medical colleges", href: "/medical-colleges-delhi" },
        { label: "Law colleges", href: "/law-colleges-delhi" },
        { label: "Commerce colleges", href: "/commerce-colleges-delhi" },
      ],
    },
    {
      id: "location-commute",
      heading: "Location, commute and living costs across Delhi NCR",
      paragraphs: [
        "Delhi NCR is spread across three states. Delhi, Noida and Greater Noida (Uttar Pradesh), and Gurugram and Faridabad (Haryana) each have different state rules, which matters for quota seats and some scholarships. Many students live in one part of the city and study in another, so the Delhi Metro and the daily commute shape the experience of a college as much as the syllabus does.",
        "Before you commit, travel to the campus at the hour you would actually commute. A college that looks convenient on a map can mean a long journey in peak traffic. If you plan to stay in a hostel or a paying-guest room, compare the total monthly cost including food and transport, since rents differ sharply between neighbourhoods near North Campus, South Delhi and the Noida belt.",
      ],
      links: [{ label: "Colleges in Delhi NCR", href: "/colleges-delhi-ncr" }, { label: "South Delhi", href: "/colleges-south-delhi" }, { label: "North Delhi", href: "/colleges-north-delhi" }, { label: "Greater Noida", href: "/colleges-greater-noida" }],
    },
    {
      id: "placements-roi",
      heading: "How to judge placements and return on investment",
      paragraphs: [
        "Placement figures are the most misused numbers in college marketing. A headline package usually describes the best offer in a batch, not what a typical student received. To judge a placement claim fairly, ask for the placement report and look at the following.",
      ],
      bullets: [
        "The median package, not only the average or the highest. The median shows what the middle student earned.",
        "The percentage of eligible students who were placed, and how 'eligible' is defined.",
        "The mix of recruiters: a long list of well-known companies hiring in numbers is a stronger sign than a few large offers.",
        "Whether the data is for the specific course you are joining, since one department can place very differently from another.",
        "Whether the report is signed off by the institution and covers a recent batch.",
      ],
    },
    {
      id: "application-timeline",
      heading: "A practical admission timeline",
      paragraphs: [
        "Exact dates change every year, so use this as a sequence rather than a calendar. Begin at least a year before you need a seat, and always confirm dates on the official portals.",
      ],
      bullets: [
        "Twelve months before: decide your stream, list the entrance exams for it, and start preparation.",
        "Six to nine months before: register for the exams and note the application windows for the universities you want.",
        "After results: check each university's counselling or application process and prepare documents, including mark sheets, identity proof, category certificates if applicable and domicile proof for quota seats.",
        "During counselling: fill choices in the order you truly prefer them. Do not list a college you would refuse to join.",
        "After allotment: confirm the seat, pay fees only through the official portal, and keep every receipt.",
      ],
    },
    {
      id: "mistakes-to-avoid",
      heading: "Common mistakes students make, and red flags to watch for",
      bullets: [
        "Paying for a 'guaranteed seat' or 'direct admission' to an agent. Seats are allotted by counselling or by the college itself; pay only through official channels and get a receipt from the institution.",
        "Trusting a '100 per cent placement' claim without a report that shows the numbers.",
        "Choosing only by ranking and ignoring the branch, the commute or the fees.",
        "Skipping the approval check. Confirm that the course is recognised before paying any fee.",
        "Applying to one college only. Keep safe, target and reach options.",
        "Missing documents, such as a category or domicile certificate, until the last week of counselling.",
      ],
    },
  ],
  faqs: [
    { q: "Which is the best college in Delhi?", a: "It depends on the course. Different institutions lead in engineering, management, medicine, law and the humanities. Start by choosing the stream, then compare colleges within it using NIRF rank for that category, accreditation status, fees and placement reports." },
    { q: "Is a Delhi University college better than a private university?", a: "Not automatically. Delhi University colleges are strong and affordable but admission is competitive and varies by course. A private university can be the better choice for a specific programme. Compare the course, the faculty, the fees and the outcomes." },
    { q: "Do I need an entrance exam to study in Delhi?", a: "For most government and central institutions, yes. Many private colleges also accept entrance scores or run their own tests. Check the admission page of each college for the current cycle." },
    { q: "How can I check whether a college is genuine?", a: "Check its recognition with UGC or the relevant regulator, such as AICTE for technical courses or the Bar Council of India for law, and verify NAAC status on the council's official website. Avoid paying anyone other than the institution's official account." },
    { q: "Are colleges in Noida and Gurugram part of Delhi?", a: "They are part of the wider Delhi NCR region but sit in different states, which can affect quota seats and some scholarships. Confirm the rules that apply to you." },
    { q: "When should I start applying?", a: "Begin preparing a year ahead. Application windows open after national exam results, and dates change each year, so follow the official portals." },
    { q: "Can I get free guidance on choosing a college?", a: "Yes. Use the counselling form on this page and a counsellor will suggest options that match your marks, course and budget at no charge." },
  ],
}

export const mbaGuide: Guide = {
  title: "MBA in Delhi NCR: how to choose a business school",
  intro:
    "Delhi NCR has one of the densest clusters of management schools in India, from a university department to autonomous business schools in Delhi, Gurugram, Noida and Ghaziabad. The proximity to corporate head offices, consulting firms and start-ups is a real advantage for internships and live projects. This guide explains how admission works, how to compare schools beyond the headline package, what an MBA actually costs, and how to build a sensible shortlist.",
  sections: [
    {
      id: "admission-route",
      heading: "How MBA admission works",
      paragraphs: [
        "Most MBA and PGDM programmes in Delhi NCR admit on the basis of a national or institute level entrance exam followed by a selection round of group discussion, written ability test and personal interview. The most widely used exams are CAT, which is conducted by the Indian Institutes of Management, along with XAT, CMAT, MAT and in some cases GMAT. Some universities run their own admission tests.",
        "Each school weights the components differently. Some give a large share to the exam score, while others place more weight on your academic record, work experience and interview. Read the admission page of each school for the current cycle instead of relying on last year's cutoffs.",
      ],
      table: {
        head: ["Exam", "Conducted by", "Typically used for"],
        rows: [
          ["CAT", "Indian Institutes of Management", "IIMs and many leading business schools"],
          ["XAT", "Xavier School of Management, Jamshedpur", "XLRI and a large set of other schools"],
          ["CMAT", "National Testing Agency", "AICTE-approved management institutes"],
          ["MAT", "All India Management Association", "A wide range of private schools"],
          ["GMAT", "Graduate Management Admission Council", "Schools that accept an international score"],
        ],
      },
    },
    {
      id: "exams-and-cutoffs",
      heading: "Exams and cutoffs: where to go next",
      paragraphs: ["Two guides go deeper on the parts students ask about most."],
      links: [{ label: "MBA entrance exams compared", href: "/mba-entrance-exams-delhi" }, { label: "How MBA cutoffs work", href: "/mba-cutoffs-delhi" }],
    },
    {
      id: "mba-vs-pgdm",
      heading: "MBA or PGDM: what is the difference?",
      paragraphs: [
        "An MBA is awarded by a university or a college affiliated to one. A PGDM, a postgraduate diploma in management, is awarded by an autonomous institute that designs its own curriculum. Autonomous institutes can update courses quickly, which is why many leading business schools offer a PGDM. Employers generally look at the reputation of the school and the quality of the batch, not the label, but check that the programme is approved and what the credential is recognised as, especially if you plan to pursue further study abroad.",
      ],
      links: [{ label: "PGDM colleges in Delhi", href: "/pgdm-colleges-delhi" }, { label: "Government MBA colleges", href: "/government-mba-colleges-delhi" }, { label: "Private MBA colleges", href: "/private-mba-colleges-delhi" }],
    },
    {
      id: "compare-schools",
      heading: "How to compare business schools properly",
      paragraphs: ["A single number never tells you which school is right. Use a short checklist and apply it to every school on your list."],
      bullets: [
        "Batch profile: ask for the share of students with work experience and the range of academic backgrounds.",
        "Curriculum: look at the specialisations offered, how many are electives, and whether live projects or internships are built in.",
        "Faculty: check how many full-time faculty hold doctorates and whether the school publishes their research.",
        "Placements: look at the median package and the number of recruiters, not only the highest offer. Ask how many students sat for placements.",
        "Internships: ask what share of the batch received a pre-placement offer from the summer internship.",
        "Accreditation: check AICTE approval and, where relevant, international accreditations such as AACSB, EQUIS or AMBA.",
        "Alumni network: a strong network in your target industry can matter more than rank.",
      ],
      links: [{ label: "MBA placement data", href: "/mba-colleges-delhi-placement" }, { label: "CAT-accepting colleges", href: "/cat-colleges-delhi" }],
    },
    {
      id: "cost-and-roi",
      heading: "What an MBA costs and how to think about return",
      paragraphs: [
        "MBA fees in Delhi NCR range from a few lakh rupees at government-funded departments to many times that at premium private schools. Always compare the total cost of the two-year programme including hostel, books, travel and the income you give up while studying, not just the tuition line.",
        "A simple way to judge return is to divide the total cost by the realistic median post-MBA salary you can expect from that school, then ask how many years it takes to recover the investment. If a loan is involved, include the interest. A school that costs more can still be the right choice if its outcomes in your target industry are clearly stronger, but the arithmetic should be done before you commit.",
      ],
      links: [{ label: "Low fee MBA colleges", href: "/low-fees-mba-colleges-delhi" }, { label: "MBA scholarships", href: "/mba-colleges-delhi-scholarship" }, { label: "Direct admission MBA", href: "/direct-admission-mba-colleges-delhi" }],
    },
    {
      id: "location",
      heading: "Delhi, Gurugram, Noida or Ghaziabad: does location matter?",
      paragraphs: [
        "For an MBA, location affects your internship options and your network. Gurugram hosts many corporate offices and consulting firms, Delhi has a mix of public sector, media and policy organisations, and Noida and Greater Noida have a large technology and media presence. Think about the industry you want to enter and how easily you can attend interviews, guest sessions and internships from the campus you choose.",
      ],
      links: [{ label: "MBA colleges in Gurgaon", href: "/mba-colleges-gurgaon" }, { label: "MBA colleges in Noida", href: "/mba-colleges-noida" }, { label: "MBA colleges in Greater Noida", href: "/mba-colleges-greater-noida" }],
    },
    {
      id: "build-shortlist",
      heading: "How to build a shortlist you can actually act on",
      bullets: [
        "Take your best realistic exam score and list the schools that accept it.",
        "Split them into three groups: one or two reach schools, several target schools and one or two safe schools.",
        "For each school, note the application deadline, the exam accepted, the selection process and the total fee.",
        "Visit or attend an open session for your top choices and speak to current students, not only the admissions office.",
        "Keep your documents ready, including graduation marks, identity proof, work-experience letters if any and category certificates.",
      ],
    },
  ],
  faqs: [
    { q: "Which exam do I need for an MBA in Delhi?", a: "Most leading schools accept CAT, and many also accept XAT, CMAT, MAT or GMAT. The exact exams differ by school, so check each admission page for the current cycle." },
    { q: "Can I do an MBA after any graduation stream?", a: "Generally yes. Most programmes accept graduates from any discipline with a minimum percentage set by the school, but eligibility rules differ, so confirm on the admission page." },
    { q: "Is work experience necessary?", a: "Many schools admit freshers, while some programmes prefer or require experience. Experience helps in selection and in classroom discussion, but it is not compulsory at every school." },
    { q: "Is a PGDM valid for jobs and further study?", a: "Employers focus on the reputation of the school and the batch. A PGDM from an approved autonomous institute is widely accepted, but check recognition if you plan to study abroad." },
    { q: "How do I compare placement claims?", a: "Ask for the placement report and look at the median package, the share of students placed and the list of recruiters. A single highest package does not describe a typical outcome." },
    { q: "Is direct admission safe?", a: "Only if it is made through the institute's official process and fees go to the institute's own account. Be careful with agents who promise guaranteed seats." },
    { q: "Where can I get free help shortlisting schools?", a: "Use the counselling form on this page. A counsellor will suggest schools that match your score, budget and career goals at no charge." },
  ],
}

export const btechGuide: Guide = {
  title: "BTech in Delhi NCR: admission, branches and how to choose",
  intro:
    "A BTech seat in Delhi NCR can mean a state-funded technical university, a national institute, or a private university in Delhi, Noida or Greater Noida. The right choice depends on your JEE Main performance, the branch you want, your budget and where you plan to work afterwards. This guide explains how admission works, how to compare branches and colleges, how to read placement claims, and what to prepare before counselling begins.",
  sections: [
    {
      id: "how-admission-works",
      heading: "How BTech admission works",
      paragraphs: [
        "For most state-funded technical universities in Delhi, admission is based on a JEE Main rank followed by counselling, with a quota for applicants from Delhi and a separate pool for others. National institutes such as the IITs use JEE Advanced, and several national institutes use JoSAA counselling. Private universities in the region may use JEE Main scores, their own entrance tests or board marks, and some also offer management quota seats at higher fees.",
        "The counselling body, the quota percentages and the seat matrix are announced each year, so read the current brochure on the official portal. Do not rely on last year's numbers.",
      ],
      links: [{ label: "JEE Main colleges in Delhi", href: "/jee-colleges-delhi" }, { label: "Engineering colleges in Delhi", href: "/engineering-colleges-delhi" }],
    },
    {
      id: "choose-branch",
      heading: "Choosing a branch: computer science is not the only option",
      paragraphs: [
        "Many students put computer science first without checking whether it suits them. Branches differ in what you study, the jobs they lead to and how the demand for them changes. A strong student in a core branch at a better institute can do as well as an average student in computer science at a weaker one.",
      ],
      table: {
        head: ["Branch", "What you study", "Typical routes after graduation"],
        rows: [
          ["Computer science and engineering", "Programming, algorithms, systems, data and software design", "Software, data and product roles; higher study"],
          ["Information technology", "Software, networks and information systems", "Software and IT services roles"],
          ["Electronics and communication", "Circuits, signals, communication and embedded systems", "Electronics, telecom, embedded and software roles"],
          ["Electrical engineering", "Power, machines, control and electronics", "Power, automation and core engineering roles"],
          ["Mechanical engineering", "Design, thermal systems, manufacturing and materials", "Manufacturing, design and automotive roles"],
          ["Civil engineering", "Structures, materials, surveying and construction", "Construction, infrastructure and consulting roles"],
        ],
      },
      links: [{ label: "Computer engineering colleges", href: "/computer-engineering-colleges-delhi" }, { label: "Mechanical engineering colleges", href: "/mechanical-engineering-colleges-delhi" }],
    },
    {
      id: "compare-colleges",
      heading: "How to compare BTech colleges",
      bullets: [
        "Look at the branch-wise placement report, not the college's overall headline figure.",
        "Check the faculty profile, including how many hold doctorates and whether the department does research.",
        "Look at laboratory and project facilities for your branch.",
        "Ask about internships, industry projects and how many students receive pre-placement offers.",
        "Check the college's accreditation and AICTE approval for the specific branch.",
        "Compare the total four-year cost, including hostel, travel and exam fees.",
        "Talk to current students in your intended branch about teaching quality and campus life.",
      ],
      links: [{ label: "Placement data", href: "/engineering-colleges-delhi-placement" }, { label: "Private engineering colleges", href: "/private-engineering-colleges-delhi" }, { label: "BTech in Noida", href: "/best-btech-colleges-in-noida" }],
    },
    {
      id: "fees-scholarships",
      heading: "Fees, loans and scholarships",
      paragraphs: [
        "Fees for BTech in Delhi NCR vary enormously between government and private institutions. Compare the full four-year cost and check which fees are refundable if you withdraw. Education loans are widely available for approved institutions, and many scholarships exist for merit, category and income, offered by central and state governments and by colleges. Application windows are short and documents are strict, so start early and keep certificates ready.",
      ],
      links: [{ label: "Engineering scholarships", href: "/engineering-colleges-delhi-scholarship" }, { label: "Low fee engineering colleges", href: "/low-fees-engineering-colleges-delhi" }],
    },
    {
      id: "counselling-steps",
      heading: "A step by step plan for counselling",
      bullets: [
        "Check the official counselling portal for the registration window and the list of participating institutes.",
        "Register and keep your documents ready, including class 10 and 12 mark sheets, JEE Main scorecard, identity proof, category and domicile certificates where relevant.",
        "Study last year's opening and closing ranks as a rough guide, knowing that they change each year.",
        "Fill your choices in the order you truly prefer them, mixing reach, target and safe options.",
        "Accept the allotment, pay the seat acceptance fee only through the official portal and keep the receipt.",
        "Report to the college with originals before the last date.",
      ],
      links: [{ label: "Direct admission engineering", href: "/direct-admission-engineering-colleges-delhi" }],
    },
    {
      id: "avoid-pitfalls",
      heading: "Pitfalls to avoid",
      bullets: [
        "Paying an agent for a guaranteed seat. Official counselling allots seats without any middleman.",
        "Choosing a college only because of its overall ranking when your branch there is weak.",
        "Ignoring the commute. A long daily journey affects study time more than most students expect.",
        "Believing 100 per cent placement claims without a branch-wise report.",
        "Missing the document deadline for domicile or category certificates.",
      ],
    },
  ],
  faqs: [
    { q: "Which exam is required for BTech in Delhi?", a: "State-funded technical universities in Delhi use JEE Main based counselling, national institutes use JEE Advanced and JoSAA, and private universities may use JEE Main, their own tests or board marks. Check the current brochure for each college." },
    { q: "What is the Delhi quota?", a: "Several Delhi government universities reserve a share of seats for applicants who meet their Delhi eligibility rules and keep the rest for others. The percentages and eligibility rules change, so confirm the current ones on the official portal." },
    { q: "Is computer science the best branch?", a: "It is popular, but the best branch is the one that matches your interest and rank. A strong student in a core branch at a good institute can do as well as an average student in computer science elsewhere." },
    { q: "Can I get a BTech seat without JEE Main?", a: "Some private universities admit on their own tests or board marks. Check recognition, approvals and fees before paying anything, and use only the institution's official channels." },
    { q: "How do I verify that a college is approved?", a: "Check AICTE approval for the specific course on the official AICTE portal and the university's recognition with UGC." },
    { q: "How much should I rely on last year's cutoffs?", a: "Use them as a rough guide only. Cutoffs move every year with the number of applicants and the seat matrix." },
    { q: "Where can I get free counselling?", a: "Use the counselling form on this page and a counsellor will suggest colleges matching your rank, branch and budget at no cost." },
  ],
}
