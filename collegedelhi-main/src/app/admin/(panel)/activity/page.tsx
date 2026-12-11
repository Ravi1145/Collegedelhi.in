"use client"
import { useCallback, useEffect, useState } from "react"
import { api, fmtDate } from "@/admin/lib/api"
import { Err, Pager } from "@/admin/components/ui"

export default function Activity() {
  const [rows, setRows] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [err, setErr] = useState("")
  const load = useCallback(() => api(`/api/v1/admin/activity?page=${page}&limit=30`).then((r) => { setRows(r.data); setPages(r.totalPages); setErr("") }).catch((e) => setErr(e.message)), [page])
  useEffect(() => { load() }, [load])
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Activity</h1>
      <p className="text-sm text-slate-500 mb-4">Who changed what, newest first.</p>
      <Err msg={err} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">{["When", "Who", "What", "Item"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id} className="border-b border-[var(--line)] last:border-0"><td className="p-3 whitespace-nowrap">{fmtDate(r.at)}</td><td className="p-3">{r.who}</td><td className="p-3 capitalize">{r.action} {r.entity.replace(/_/g, " ")}</td><td className="p-3 text-slate-600 break-all">{r.detail || r.entityId}</td></tr>)}
            {!rows.length && <tr><td colSpan={4} className="p-6 text-center text-slate-500">Nothing yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
    </div>
  )
}
