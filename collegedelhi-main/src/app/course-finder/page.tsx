import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import CourseFinderTool from "@/components/tools/CourseFinderTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { BookOpen } from "lucide-react"

const KEY = "course-finder"

export const metadata: Metadata = genMeta({
  title: "Course Finder — Find Colleges by Course in Delhi",
  description: "Search any course or programme to find the best colleges in Delhi that offer it, with recommended picks from CollegeDelhi.",
  path: "/course-finder",
  keywords: ["course finder delhi", "colleges by course delhi", "find college by course"],
})

export default function Page() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Course Finder</h1>
            <p className="text-blue-200 text-sm mt-1">Search a course to find colleges in Delhi that offer it — with CollegeDelhi recommended picks.</p>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8"><CourseFinderTool /></div>
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
