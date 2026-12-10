import { Metadata } from "next"
import Script from "next/script"
import { generateMetadata as genMeta } from "@/lib/seo"
import NaacFinderTool from "@/components/tools/NaacFinderTool"
import ToolPageSections, { toolFaqSchema } from "@/components/tools/ToolPageSections"
import { TOOL_CONTENT, TOOL_NAMES } from "@/components/tools/toolPageContent"
import { ShieldCheck } from "lucide-react"

const KEY = "naac-accredited-colleges"

export const metadata: Metadata = genMeta({
  title: "NAAC Accredited Colleges in Delhi — Finder Tool",
  description: "Find NAAC A++, A+ and A accredited colleges in Delhi by stream, with recommended picks from CollegeDelhi.",
  path: "/naac-accredited-colleges",
  keywords: ["naac colleges delhi", "naac a++ colleges delhi", "accredited colleges delhi"],
})

export default function Page() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] py-12 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0"><ShieldCheck className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">NAAC Accredited Colleges</h1>
            <p className="text-blue-200 text-sm mt-1">Find NAAC A++, A+ and A accredited colleges in Delhi by stream.</p>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8"><NaacFinderTool /></div>
      <ToolPageSections toolName={TOOL_NAMES[KEY]} content={TOOL_CONTENT[KEY]} />
      <Script
        id="tool-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolFaqSchema(TOOL_CONTENT[KEY].faqs)) }}
      />
    </div>
  )
}
