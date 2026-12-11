"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { api } from "@/admin/lib/api"
import { useMe } from "@/admin/components/Shell"
import { Err, Spinner } from "@/admin/components/ui"

type Stats = {
  leads: { total: number; new: number; today: number; unassigned: number; followUpsDue: number; byStatus: Record<string, number>; bySource: { source: string; n: number }[]; byCourse: { course: string; n: number }[]; perDay: { date: string; leads: number }[] }
  colleges: { published: number; draft: number }; courses: { published: number }; exams: { published: number }; blogs: { published: number; scheduled: number }
  pending: { qna: number; reviews: number; alumni: number }; automation: { enabled: number; failedToday: number }; smtp: boolean
}

function Bars({ data }: { data: { label: string; v: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.v))
  return (
    <div className="flex items-end gap-1 h-28" role="img" aria-label="Leads per day, last 14 days">
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center justify-end h-full" title={`${d.label}: ${d.v}`}>
          <div className="w-full bg-indigo-500 rounded-t" style={{ height: `${(d.v / max) * 100}%`, minHeight: d.v ? 3 : 1, opacity: d.v ? 1 : 0.25 }} />
          <div className="text-[10px] text-slate-500 mt-1">{d.label.slice(8)}</div>
        </div>
      ))}
    </div>
  )
}
const List = ({ rows, empty }: { rows: [string, number][]; empty: string }) => (
  <ul className="text-sm space-y-1">{rows.map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><b>{v}</b></li>)}{!rows.length && <li className="text-slate-500">{empty}</li>}</ul>
)

export default function Dashboard() {
  const me = useMe()
  const [s, setS] = useState<Stats | null>(null)
  const [err, setErr] = useState("")
  useEffect(() => { api<{ data: Stats }>("/api/v1/admin/stats").then((r) => setS(r.data)).catch((e) => setErr(e.message)) }, [])
  if (err) return <Err msg={err} />
  if (!s) return <Spinner />
  const pending = s.pending.qna + s.pending.reviews + s.pending.alumni
  const staff = me?.role !== "counsellor"
  const tiles = [
    { label: "New leads", value: s.leads.new, href: "/admin/leads", note: `${s.leads.today} today · ${s.leads.total} total` },
    { label: "Follow-ups due", value: s.leads.followUpsDue, href: "/admin/leads", note: `${s.leads.unassigned} leads have no owner` },
    ...(staff ? [
      { label: "Waiting for review", value: pending, href: "/admin/moderation", note: `${s.pending.qna} Q&A · ${s.pending.reviews} reviews · ${s.pending.alumni} alumni` },
      { label: "Published colleges", value: s.colleges.published, href: "/admin/c/colleges", note: `${s.colleges.draft} drafts · ${s.courses.published} courses · ${s.exams.published} exams` },
    ] : []),
  ]
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card p-5 hover:border-indigo-300">
            <div className="text-sm text-slate-500">{t.label}</div>
            <div className="text-3xl font-bold mt-1">{t.value}</div>
            <div className="text-xs text-slate-500 mt-2 min-h-4">{t.note}</div>
          </Link>
        ))}
      </div>
      {me?.role === "super_admin" && (!s.smtp || s.automation.failedToday > 0) && (
        <div className="card p-4 mt-4 text-sm border-amber-300 bg-amber-50">
          {!s.smtp && <p>Email is not set up yet, so automatic lead alerts and summaries cannot be sent. Add the SMTP details to the API settings file, then switch the automations on in <Link className="underline" href="/admin/automations">Automations</Link>.</p>}
          {s.automation.failedToday > 0 && <p>{s.automation.failedToday} automation run(s) failed today. <Link className="underline" href="/admin/automations">See why</Link>.</p>}
        </div>
      )}
      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <div className="card p-5 lg:col-span-2"><h2 className="font-semibold mb-3">Leads, last 14 days</h2><Bars data={s.leads.perDay.map((d) => ({ label: d.date, v: d.leads }))} /></div>
        <div className="card p-5"><h2 className="font-semibold mb-3">By status</h2><List rows={Object.entries(s.leads.byStatus)} empty="No leads yet." /></div>
        <div className="card p-5"><h2 className="font-semibold mb-3">Where leads come from</h2><List rows={s.leads.bySource.map((x) => [x.source || "unknown", x.n])} empty="No leads yet." /></div>
        <div className="card p-5"><h2 className="font-semibold mb-3">Courses asked about</h2><List rows={s.leads.byCourse.map((x) => [x.course, x.n])} empty="No leads yet." /></div>
        {staff && <div className="card p-5"><h2 className="font-semibold mb-3">Content</h2><List rows={[["Published blogs", s.blogs.published], ["Scheduled posts", s.blogs.scheduled], ["Automations on", s.automation.enabled]]} empty="" /></div>}
      </div>
    </div>
  )
}
