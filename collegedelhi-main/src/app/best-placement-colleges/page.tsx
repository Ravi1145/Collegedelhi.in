import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import PlacementFinderTool from "@/components/tools/PlacementFinderTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { TrendingUp } from "lucide-react"

const KEY = "best-placement-colleges"

export const metadata: Metadata = genMeta({
  title: "Best Placement Colleges in Delhi — Ranked by Average Package",
  description: "Find the best colleges in Delhi by placement. Filter by stream and minimum package to see top colleges ranked by average package, with CollegeDelhi recommended picks.",
  path: "/best-placement-colleges",
  keywords: ["best placement colleges delhi", "top placement colleges", "highest package colleges delhi", "placement comparator"],
})

export default function BestPlacementCollegesPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0"><TrendingUp className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Best Placement Colleges</h1>
            <p className="text-blue-200 text-sm mt-1">Discover top colleges in Delhi ranked by average placement package.</p>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8"><PlacementFinderTool /></div>
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
