// Who wrote a page, when its data was last checked, and where the data comes from.
// Shown on college, exam and blog pages; Google's quality guidelines look for exactly this.
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

export type Source = { label: string; url: string }

const fmt = (d?: string | null) => {
  if (!d) return null
  const t = new Date(d)
  return isNaN(t.getTime()) ? null : t.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
}

export default function ContentTrust({ updated, sources = [], author, className = "" }: { updated?: string | null; sources?: Source[]; author?: string | null; className?: string }) {
  const date = fmt(updated)
  const list = sources.filter((s, i, a) => s.url && a.findIndex((x) => x.url === s.url) === i)
  return (
    <aside aria-label="About this information" className={`rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 text-sm text-gray-600 ${className}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck className="h-5 w-5" aria-hidden /></span>
        <div className="min-w-0 space-y-1.5">
          <p>
            Written by <strong className="text-gray-900">{author || "CollegeDelhi Editorial Team"}</strong>
            {date && <> · Last updated <time dateTime={new Date(updated!).toISOString()}>{date}</time></>}
          </p>
          {list.length > 0 && (
            <p>
              Sources:{" "}
              {list.map((s, i) => (
                <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="text-orange-700 underline-offset-2 hover:underline">{s.label}</a></span>
              ))}
            </p>
          )}
          <p className="text-xs text-gray-500">
            Fees, cutoffs and dates change every year; confirm them on the official website before you apply.{" "}
            <Link href="/editorial-policy" className="underline-offset-2 hover:underline">How we check data</Link>
            {" · "}Found a mistake? <a href="mailto:support@collegedelhi.in" className="underline-offset-2 hover:underline">support@collegedelhi.in</a>
          </p>
        </div>
      </div>
    </aside>
  )
}
