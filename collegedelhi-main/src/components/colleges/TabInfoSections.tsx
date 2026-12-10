"use client"

import {
  CheckCircle2, ListChecks, Table2, IndianRupee, CalendarDays, Percent,
  Trophy, Award, Building2, Users, Newspaper, HelpCircle, TrendingUp, GraduationCap,
} from "lucide-react"
import type { College } from "@/types"
import type { CollegeDetails } from "@/lib/db"

const money = (n: number) => (n > 0 ? `Rs. ${(n / 100000).toFixed(1)} LPA` : "—")
const fee = (n: number) => (n > 0 ? `Rs. ${(n / 100000).toFixed(2)} L` : "—")

function Card({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-50">
        <Icon className="w-4 h-4 text-orange-500 shrink-0" />
        <h2 className="font-bold text-gray-900 text-base">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 leading-relaxed">
          <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  )
}

function InfoTable({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50">
            {headers.map((h, i) => (
              <th key={i} className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
              {r.map((c, ci) => (
                <td key={ci} className={`py-2.5 px-3 border-t border-gray-100 ${ci === 0 ? "font-semibold text-gray-900" : "text-gray-600"}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Extra info sections per tab — bullet-point and table sections built from the
 * college record plus helpful guidance, so every tab has 3-4 rich sections.
 * Rendered once; it internally picks the sections for the active tab.
 */
export default function TabInfoSections({ tab, college, details }: { tab: string; college: College; details?: CollegeDetails }) {
  const c = college
  const exams = c.entranceExams.length ? c.entranceExams.join(", ") : "the applicable entrance exam"
  const out: React.ReactNode[] = []

  if (tab === "courses") {
    out.push(
      <Card key="c1" title="Why Study at This College" icon={ListChecks}>
        <Bullets items={[
          `${c.shortName} is a ${c.type} institution established in ${c.established} with NAAC ${c.naac} accreditation${c.nirfRank ? ` and NIRF rank #${c.nirfRank}` : ""}.`,
          `Industry-aligned curriculum with hands-on labs, internships and live projects.`,
          `Average placement package of ${money(c.avgPlacement)} with the highest reaching ${money(c.highestPlacement)}.`,
          `Flexible fee structure with annual fees ranging ${fee(c.feesRange.min)} to ${fee(c.feesRange.max)}.`,
        ]} />
      </Card>,
      <Card key="c2" title="Fee Payment & Refund Policy" icon={IndianRupee}>
        <Bullets items={[
          "Fees can be paid annually or semester-wise via online payment, NEFT or demand draft.",
          "Education loan assistance is available through partner banks.",
          "Refunds on withdrawal follow AICTE / UGC norms and the university refund schedule.",
          "Category-based fee concessions (SC/ST/OBC/EBC) and scholarships reduce the net payable fee.",
        ]} />
      </Card>,
    )
  }

  if (tab === "admissions") {
    out.push(
      <Card key="a1" title="Eligibility Criteria" icon={Table2}>
        <InfoTable headers={["Level", "Minimum Qualification", "Entrance Exam"]} rows={[
          ["UG (B.Tech/B.E)", "10+2 with PCM, 50% aggregate (45% reserved)", exams],
          ["PG (MBA/MCA)", "Graduation with 50% (45% reserved)", exams],
          ["PG (M.Tech)", "B.E/B.Tech with 55%", "GATE / University test"],
        ]} />
      </Card>,
      <Card key="a2" title="Important Admission Dates 2026" icon={CalendarDays}>
        <InfoTable headers={["Event", "Tentative Date"]} rows={[
          ["Application window opens", "April 2026"],
          ["Last date to apply", "August 2026"],
          ["Merit list / cutoff release", "September 2026"],
          ["Counselling & seat allotment", "September – October 2026"],
          ["Commencement of classes", "October 2026"],
        ]} />
      </Card>,
      <Card key="a3" title="Admission Tips" icon={ListChecks}>
        <Bullets items={[
          `Keep a valid ${exams} scorecard ready before applying.`,
          "Apply early to be eligible for merit scholarships and preferred branch allotment.",
          "Verify all documents in advance to avoid rejection during counselling.",
          "Track cutoff trends of previous years to gauge your admission chances.",
        ]} />
      </Card>,
    )
  }

  if (tab === "placements") {
    out.push(
      <Card key="p1" title="Placement Highlights" icon={Trophy}>
        <Bullets items={[
          `Average package ${money(c.avgPlacement)} and highest package ${money(c.highestPlacement)}.`,
          `${c.topRecruiters.length ? `Top recruiters include ${c.topRecruiters.slice(0, 8).join(", ")}.` : "A strong pool of recruiters visits the campus every year."}`,
          "Dedicated Training & Placement cell offering aptitude, coding and interview preparation.",
          "Internships, pre-placement offers and industry mentorship across programmes.",
        ]} />
      </Card>,
      <Card key="p2" title="Top Job Roles Offered" icon={TrendingUp}>
        <div className="flex flex-wrap gap-2">
          {["Software Engineer", "Data Analyst", "Business Analyst", "Product Manager", "Consultant", "Design Engineer", "Research Associate", "Operations Manager"].map(r => (
            <span key={r} className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-sm px-3 py-1.5 rounded-lg font-medium">{r}</span>
          ))}
        </div>
      </Card>,
    )
  }

  if (tab === "cutoffs") {
    out.push(
      <Card key="cu1" title="Category-wise Reservation" icon={Table2}>
        <InfoTable headers={["Category", "Reserved Seats"]} rows={[
          ["Open / General", "50%"],
          ["OBC", "19%"],
          ["SC", "13%"],
          ["ST", "7%"],
          ["EWS", "10%"],
          ["PwD (horizontal)", "5%"],
        ]} />
      </Card>,
      <Card key="cu2" title="How Cutoffs Are Decided" icon={Percent}>
        <Bullets items={[
          `Cutoffs depend on the ${exams} percentile, number of applicants and seat availability.`,
          "Cutoffs vary each year and are usually higher for popular branches like CSE and IT.",
          "Reserved categories have relaxed cutoffs as per government norms.",
          "Final admission is confirmed only after centralised counselling and document verification.",
        ]} />
      </Card>,
    )
  }

  if (tab === "rankings") {
    out.push(
      <Card key="r1" title="Accreditations & Recognitions" icon={Award}>
        <Bullets items={[
          `NAAC ${c.naac} accredited${c.nirfRank ? ` · NIRF rank #${c.nirfRank}` : ""}.`,
          "Approved by AICTE and recognised by UGC.",
          "Affiliated to a reputed state university with autonomous status where applicable.",
          "Programmes accredited by NBA for outcome-based education.",
        ]} />
      </Card>,
      <Card key="r2" title="Ranking Parameters (NIRF)" icon={Table2}>
        <InfoTable headers={["Parameter", "Weightage"]} rows={[
          ["Teaching, Learning & Resources", "30%"],
          ["Research & Professional Practice", "30%"],
          ["Graduation Outcomes", "20%"],
          ["Outreach & Inclusivity", "10%"],
          ["Perception", "10%"],
        ]} />
      </Card>,
    )
  }

  if (tab === "scholarships") {
    out.push(
      <Card key="s1" title="How to Apply for Scholarships" icon={ListChecks}>
        <Bullets items={[
          "Register on the National Scholarship Portal (scholarships.gov.in) for central and state scholarships (SC/ST/OBC/Minority and merit-based schemes).",
          "Submit income, caste and domicile certificates along with the application.",
          "Merit scholarships are auto-considered based on entrance and Class 12 scores.",
          "Apply within the notified deadline each academic year to avoid rejection.",
        ]} />
      </Card>,
      <Card key="s2" title="Government Scholarship Schemes" icon={Table2}>
        <InfoTable headers={["Scheme", "For", "Benefit"]} rows={[
          ["Post-Matric Scholarship", "SC/ST/OBC", "Full/partial tuition"],
          ["EBC Concession", "Open, income < Rs. 8 LPA", "50% tuition waiver"],
          ["AICTE Pragati", "Girl students", "Rs. 50,000 / year"],
          ["Minority Scholarship", "Minority communities", "Tuition + maintenance"],
        ]} />
      </Card>,
    )
  }

  if (tab === "facilities") {
    out.push(
      <Card key="f1" title="Campus Amenities" icon={Building2}>
        <Bullets items={[
          "Modern classrooms, seminar halls and well-equipped laboratories.",
          "Central library with print and digital resources, plus 24x7 Wi-Fi.",
          `${c.hostel ? "Separate hostels for boys and girls with mess and security." : "PG and rented accommodation available near the campus."}`,
          "Sports complex, gymnasium, cafeteria, medical centre and transport facility.",
        ]} />
      </Card>,
      <Card key="f2" title="Sports & Extracurriculars" icon={Trophy}>
        <div className="flex flex-wrap gap-2">
          {["Cricket", "Football", "Basketball", "Athletics", "Table Tennis", "Cultural Fest", "Technical Clubs", "NSS / NCC"].map(x => (
            <span key={x} className="bg-green-50 text-green-700 border border-green-100 text-sm px-3 py-1.5 rounded-lg font-medium">{x}</span>
          ))}
        </div>
      </Card>,
    )
  }

  if (tab === "faculty") {
    out.push(
      <Card key="fac1" title="Departments" icon={GraduationCap}>
        <div className="flex flex-wrap gap-2">
          {(c.specializations.length ? c.specializations : ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Management"]).map(d => (
            <span key={d} className="bg-blue-50 text-blue-700 border border-blue-100 text-sm px-3 py-1.5 rounded-lg font-medium">{d}</span>
          ))}
        </div>
      </Card>,
      <Card key="fac2" title="Faculty Strengths" icon={ListChecks}>
        <Bullets items={[
          `${details?.faculty_count ? `${details.faculty_count}+ experienced faculty members` : "Highly qualified faculty"} with Ph.D and industry backgrounds.`,
          `Healthy student-faculty ratio${details?.student_faculty_ratio ? ` of ${details.student_faculty_ratio}` : ""} for personalised mentoring.`,
          "Active research, patents and publications in reputed journals.",
          "Regular faculty development programmes and industry collaborations.",
        ]} />
      </Card>,
    )
  }

  if (tab === "gallery") {
    out.push(
      <Card key="g1" title="Campus Overview" icon={Building2}>
        <Bullets items={[
          `${c.name} offers a green, well-planned campus located in ${c.location}.`,
          "Modern academic blocks, laboratories, library and auditorium.",
          "Residential facilities, sports grounds and student activity centres.",
          "Safe, Wi-Fi-enabled campus with round-the-clock security.",
        ]} />
      </Card>,
    )
  }

  if (tab === "alumni") {
    out.push(
      <Card key="al1" title="Alumni Network" icon={Users}>
        <Bullets items={[
          `${c.shortName} has a strong alumni network across India and abroad.`,
          "Alumni hold leadership roles in top MNCs, startups and public organisations.",
          "Active alumni association supporting mentoring, referrals and networking.",
          "Annual alumni meet and guest lectures connect students with graduates.",
        ]} />
      </Card>,
    )
  }

  if (tab === "news") {
    out.push(
      <Card key="n1" title="Stay Updated" icon={Newspaper}>
        <Bullets items={[
          "Latest admission notifications, results and important dates.",
          "Campus events, fests, workshops and guest lectures.",
          "Placement drives, MoUs and institutional achievements.",
          "Follow the official website and notice board for real-time updates.",
        ]} />
      </Card>,
    )
  }

  if (tab === "faqs") {
    out.push(
      <Card key="q1" title="Quick Facts" icon={Table2}>
        <InfoTable headers={["Detail", "Value"]} rows={[
          ["Type", c.type],
          ["Established", c.established],
          ["NAAC Grade", c.naac],
          ["NIRF Rank", c.nirfRank ? `#${c.nirfRank}` : "Not ranked"],
          ["Annual Fees", `${fee(c.feesRange.min)} – ${fee(c.feesRange.max)}`],
          ["Average Package", money(c.avgPlacement)],
          ["Hostel", c.hostel ? "Available" : "Not available"],
        ]} />
      </Card>,
    )
  }

  if (out.length === 0) return null
  return <>{out}</>
}
