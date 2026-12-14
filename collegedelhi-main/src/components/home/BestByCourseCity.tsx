import Link from "next/link"

const GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Best colleges in Delhi",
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
    <section className="py-12 px-4 bg-white" aria-labelledby="best-by-course-city">
      <div className="max-w-6xl mx-auto">
        <h2 id="best-by-course-city" className="text-2xl font-bold text-gray-900 mb-2">Best colleges by course and city</h2>
        <p className="text-sm text-gray-600 mb-8 max-w-2xl">Jump straight to the list you need. Each page compares fees, NAAC grades, NIRF ranks and placements.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">{g.title}</h3>
              <ul className="space-y-2">
                {g.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="text-sm text-gray-700 hover:text-red-700 hover:underline">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
