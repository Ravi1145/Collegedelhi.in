import Link from "next/link"
import { Building2, ChevronRight, ClipboardList, MapPin, Navigation } from "lucide-react"

const GROUPS = [
  {
    title: "Best colleges in Delhi",
    icon: Building2, tile: "bg-blue-50 text-blue-600",
    links: [
      { label: "Best colleges in Delhi", href: "/best-colleges-in-delhi" },
      { label: "Best MBA colleges in Delhi", href: "/best-mba-colleges-delhi" },
      { label: "Best BTech colleges in Delhi", href: "/btech-colleges-delhi" },
      { label: "Best medical colleges in Delhi", href: "/medical-colleges-delhi" },
      { label: "Best law colleges in Delhi", href: "/law-colleges-delhi" },
      { label: "Best BBA colleges in Delhi", href: "/bba-colleges-delhi" },
      { label: "Best BCA colleges in Delhi", href: "/bca-colleges-delhi" },
      { label: "Government colleges in Delhi", href: "/government-colleges-delhi" },
    ],
  },
  {
    title: "MBA exams and admission",
    icon: ClipboardList, tile: "bg-orange-50 text-orange-600",
    links: [
      { label: "MBA entrance exams: CAT, XAT, CMAT, MAT", href: "/mba-entrance-exams-delhi" },
      { label: "MBA cutoffs in Delhi NCR", href: "/mba-cutoffs-delhi" },
      { label: "CAT accepting colleges in Delhi", href: "/cat-colleges-delhi" },
      { label: "MBA admission without CAT", href: "/mba-admission-delhi-without-cat" },
      { label: "XAT accepting colleges", href: "/xat-colleges-delhi-ncr" },
      { label: "MAT accepting colleges", href: "/mat-colleges-delhi" },
      { label: "PGDM vs MBA", href: "/pgdm-vs-mba-delhi" },
      { label: "Low fee MBA colleges in Delhi", href: "/low-fees-mba-colleges-delhi" },
    ],
  },
  {
    title: "Noida and Greater Noida",
    icon: MapPin, tile: "bg-emerald-50 text-emerald-600",
    links: [
      { label: "Best BTech colleges in Noida", href: "/best-btech-colleges-in-noida" },
      { label: "Engineering colleges in Noida", href: "/engineering-colleges-noida" },
      { label: "Best MBA colleges in Noida", href: "/mba-colleges-noida" },
      { label: "MBA colleges in Greater Noida", href: "/mba-colleges-greater-noida" },
      { label: "Colleges in Greater Noida", href: "/colleges-greater-noida" },
      { label: "BBA colleges in Noida", href: "/bba-colleges-noida" },
    ],
  },
  {
    title: "Gurugram and NCR",
    icon: Navigation, tile: "bg-violet-50 text-violet-600",
    links: [
      { label: "Colleges in Gurugram", href: "/colleges-gurugram" },
      { label: "MBA colleges in Gurgaon", href: "/mba-colleges-gurgaon" },
      { label: "Best colleges in Delhi NCR", href: "/colleges-delhi-ncr" },
      { label: "Colleges in Delhi with hostel", href: "/colleges-in-delhi-with-hostel" },
    ],
  },
]

export default function BestByCourseCity() {
  return (
    <section className="py-14 bg-surface" aria-labelledby="best-by-course-city">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 id="best-by-course-city" className="text-xl sm:text-2xl font-extrabold text-gray-900">Best colleges by course and city</h2>
          <p className="text-sm text-gray-500 mt-1">Jump straight to the list you need. Each page compares fees, NAAC grades, NIRF ranks and placements.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-start">
          {GROUPS.map(({ title, icon: Icon, tile, links }) => (
            <div key={title} className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="text-sm font-bold leading-tight text-gray-900">{title}</h3>
              </div>
              <ul className="p-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600">
                      <span>{l.label}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-red-700" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
