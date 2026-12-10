import Link from "next/link"
import { ShieldCheck, Calculator, PhoneCall } from "lucide-react"

// Replaces the former testimonials block. Named student quotes were removed because they
// could not be verified as genuine; bring them back only with real, consented reviews.
const POINTS = [
  {
    icon: ShieldCheck,
    title: "Honest, dated figures",
    text: "We work from official college notices, NIRF and placement reports, show when each page was last updated, and correct any figure you report as wrong.",
  },
  {
    icon: Calculator,
    title: "Free tools for Delhi decisions",
    text: "Predict your college from your score, calculate total fees and return on investment, and compare placements side by side.",
  },
  {
    icon: PhoneCall,
    title: "Free one-to-one counselling",
    text: "Tell us your score and budget and a counsellor will help you build a realistic Delhi NCR shortlist for MBA, BBA, BCA, B.Tech and more.",
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-bold text-red-600 uppercase tracking-widest mb-2">Why CollegeDelhi</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Built for students choosing a college in Delhi NCR
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/counselling"
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 rounded-xl transition-colors text-sm"
          >
            Get your free Delhi college shortlist &rarr;
          </Link>
          <p className="text-xs text-gray-500 mt-3">100% free &middot; No spam</p>
        </div>
      </div>
    </section>
  )
}
