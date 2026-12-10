import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import TopRankedFinderTool from "@/components/tools/TopRankedFinderTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { Award } from "lucide-react"

const KEY = "top-ranked-colleges"

export const metadata: Metadata = genMeta({
  title: "Top Ranked Colleges in Delhi — NIRF, Rating & Placement",
  description: "Find the top-ranked colleges in Delhi by NIRF rank, student rating or placement. Filter by stream to see the best colleges, with CollegeDelhi recommended picks.",
  path: "/top-ranked-colleges",
  keywords: ["top ranked colleges delhi", "nirf colleges delhi", "best colleges delhi", "top rated colleges delhi"],
})

export default function TopRankedCollegesPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0"><Award className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Top Ranked Colleges</h1>
            <p className="text-blue-200 text-sm mt-1">Best colleges in Delhi ranked by NIRF, rating or placement.</p>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8"><TopRankedFinderTool /></div>
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
