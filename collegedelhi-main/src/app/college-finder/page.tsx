import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import CollegeFinderTool from "@/components/tools/CollegeFinderTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { Compass } from "lucide-react"

const KEY = "college-finder"

export const metadata: Metadata = genMeta({
  title: "College Finder — Find Colleges in Delhi by Course, Exam Score & Cutoffs",
  description:
    "Use the CollegeDelhi College Finder to discover the best colleges in Delhi by course, entrance exam, your score, category, location and scholarships — matched against real published cutoffs.",
  path: "/college-finder",
  keywords: ["college finder delhi", "find colleges delhi", "college cutoff matcher", "college recommendation tool"],
})

export default function CollegeFinderPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">College Finder</h1>
          </div>
          <p className="text-blue-200 text-sm sm:text-base max-w-2xl">
            Tell us your course, exam, score, category, location and scholarship preference — we&apos;ll match you against
            real published cutoffs to find the best colleges in Delhi, including colleges recommended by CollegeDelhi.
          </p>
        </div>
      </div>

      {/* Tool */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <CollegeFinderTool />
      </div>

      {/* Supporting content — how it works, data basis, exam mapping, tips, FAQs */}
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
