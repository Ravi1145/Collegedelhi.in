import Link from "next/link"
import { ArrowRight, BookOpen, Briefcase, Cpu, Monitor, PenTool, Pill, Scale, Stethoscope } from "lucide-react"

// Class names are written out in full so Tailwind can find them.
const categories = [
  { href: "/engineering-colleges-delhi", icon: Cpu,         label: "Engineering",    sub: "B.Tech / BE",      tag: "Most Popular", tile: "bg-blue-50 text-blue-600 group-hover:bg-blue-600" },
  { href: "/mba-colleges-delhi",         icon: Briefcase,   label: "MBA",            sub: "Management",       tag: "CAT",          tile: "bg-orange-50 text-orange-600 group-hover:bg-orange-500" },
  { href: "/medical-colleges-delhi",     icon: Stethoscope, label: "Medical",        sub: "MBBS / BDS",       tag: "NEET",         tile: "bg-rose-50 text-rose-600 group-hover:bg-rose-600" },
  { href: "/arts-colleges-delhi",        icon: BookOpen,    label: "Arts & Science", sub: "BA / BSc / BCom",  tag: "CUET",         tile: "bg-purple-50 text-purple-600 group-hover:bg-purple-600" },
  { href: "/law-colleges-delhi",         icon: Scale,       label: "Law",            sub: "LLB / BA LLB",     tag: "AILET",        tile: "bg-slate-100 text-slate-600 group-hover:bg-slate-700" },
  { href: "/design-colleges-delhi",      icon: PenTool,     label: "Design",         sub: "B.Des / B.Arch",   tag: "NATA",         tile: "bg-pink-50 text-pink-600 group-hover:bg-pink-600" },
  { href: "/bca-colleges-delhi",         icon: Monitor,     label: "BCA / BSc IT",   sub: "Computer Apps",    tag: "JEE Main",     tile: "bg-cyan-50 text-cyan-700 group-hover:bg-cyan-600" },
  { href: "/pharmacy-colleges-delhi",    icon: Pill,        label: "Pharmacy",       sub: "B.Pharm / D.Pharm", tag: "JEE Main",    tile: "bg-green-50 text-green-600 group-hover:bg-green-600" },
]

export default function QuickExploreSection() {
  return (
    <section className="py-12 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">Browse by Stream</h2>
            <p className="text-sm text-gray-500 mt-1">Find the right college for your stream &amp; career goal</p>
          </div>
          <Link href="/colleges" className="shrink-0 text-sm font-semibold text-red-700 hover:text-red-800 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map(({ href, icon: Icon, label, sub, tag, tile }) => (
            <Link
              key={href}
              href={href}
              className="group relative flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors group-hover:text-white ${tile}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="rounded-full border border-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-500 whitespace-nowrap">{tag}</span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold leading-tight text-gray-900">{label}</p>
                  <p className="mt-1 text-xs text-gray-500">{sub}</p>
                </div>
                <ArrowRight className="hidden sm:block h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-gray-700" aria-hidden />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
