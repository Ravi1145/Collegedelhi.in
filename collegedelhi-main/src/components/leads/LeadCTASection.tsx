import LeadCapture from "@/components/leads/LeadCapture"

// Drop-in lead-capture section for SEO pages that don't render through
// SEOLandingPage. Server-safe wrapper: all interactivity lives in LeadCapture.
export default function LeadCTASection({
  heading = "Confused Which College Fits Your Score & Budget?",
  subtext = "Tell us your marks and budget — a Delhi admission expert will call you back with a personalised college list, cutoffs, and fee breakdown. 100% free.",
  source = "inline_form",
  collegeName,
}: {
  heading?: string
  subtext?: string
  source?: string
  collegeName?: string
}) {
  return (
    <section className="max-w-5xl mx-auto px-4 my-10">
      <div className="bg-gradient-to-r from-[#0A1628] to-[#1E3A5F] rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="text-white">
          <h2 className="text-xl sm:text-2xl font-extrabold mb-2">{heading}</h2>
          <p className="text-blue-200 text-sm leading-relaxed">{subtext}</p>
          <ul className="mt-4 space-y-1.5 text-sm text-blue-100">
            <li>✓ Personalised college shortlist in 2 hours</li>
            <li>✓ Real cutoffs &amp; seat availability for 2026</li>
            <li>✓ Free — no charges, no spam calls</li>
          </ul>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          <p className="font-bold text-gray-900 mb-1">Get Free Expert Callback</p>
          <p className="text-xs text-gray-500 mb-4">Delhi NCR admissions 2026 — cutoffs, fees &amp; direct admission options.</p>
          <LeadCapture source={source} collegeName={collegeName} buttonText="Request Free Callback" minimal />
        </div>
      </div>
    </section>
  )
}

