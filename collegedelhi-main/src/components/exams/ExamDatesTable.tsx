import Link from "next/link"
import { BACKEND_URL, backendFetch } from "@/lib/backend"

type Exam = { slug: string; name: string; cycleYear?: number | string; importantDates?: { event: string; date: string }[] }

// Dates exactly as entered on each exam in the admin.
export default async function ExamDatesTable() {
  let exams: Exam[] = []
  try {
    const res = await backendFetch(`${BACKEND_URL}/exams?limit=200`, { next: { revalidate: 300 } })
    if (res.ok) exams = (await res.json()).data ?? []
  } catch { /* hidden when unavailable */ }
  const rows = exams.filter((e) => e.importantDates?.length)
  if (!rows.length) return null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-3">Important Exam Dates</h2>
      <div className="overflow-x-auto bg-white border border-gray-100 rounded-2xl">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr><th className="px-4 py-3">Exam</th><th className="px-4 py-3">Event</th><th className="px-4 py-3">Date</th></tr>
          </thead>
          <tbody>
            {rows.flatMap((e) => (e.importantDates ?? []).map((d, i) => (
              <tr key={`${e.slug}-${i}`} className="border-t border-gray-100">
                <td className="px-4 py-2.5 font-semibold"><Link href={`/exams/${e.slug}`} className="text-orange-700 hover:underline">{e.name}</Link></td>
                <td className="px-4 py-2.5 text-gray-700">{d.event}</td>
                <td className="px-4 py-2.5 text-gray-700">{d.date}</td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500 mt-2">Confirm every date on the official exam website before applying.</p>
    </section>
  )
}
