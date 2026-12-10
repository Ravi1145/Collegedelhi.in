import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import CollegePredictorTool from "@/components/tools/CollegePredictorTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { Target } from "lucide-react"

const KEY = "admission-predictor"

export const metadata: Metadata = genMeta({
  title: "College Predictor — Predict Your Colleges in Delhi by Percentile",
  description: "Enter your entrance exam, percentile and category to predict the best colleges in Delhi you can get into, with recommended picks from CollegeDelhi.",
  path: "/admission-predictor",
  keywords: ["college predictor delhi", "admission predictor", "jee main college predictor", "percentile college predictor"],
})

export default function AdmissionPredictorPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0"><Target className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">College Predictor</h1>
            <p className="text-blue-200 text-sm mt-1">Predict the colleges you can target based on your percentile.</p>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <CollegePredictorTool />
      </div>

      {/* The page's own bespoke "How it works" and FAQ blocks were replaced by
          the shared ToolPageSections: it carries those two plus a data-basis
          section, a CAP-tier reference table, tips and related-tool links, and
          it emits FAQPage JSON-LD, which the hand-rolled FAQ did not. */}
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
