"use client"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { api, del, fmtDate, qs } from "@/admin/lib/api"
import { RESOURCES } from "@/admin/lib/resources"
import { Badge, Err, Pager, statusTone, useDebounced } from "@/admin/components/ui"

export default function ListPage() {
  const { res } = useParams<{ res: string }>()
  const cfg = RESOURCES[res]
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [err, setErr] = useState("")
  const q = useDebounced(search)

  const load = useCallback(async () => {
    if (!cfg) return
    try {
      const r = await api(`/api/v1/admin/${cfg.endpoint}?${qs({ page, limit: 20, search: q, status })}`)
      setRows(r.data); setTotal(r.total); setPages(r.totalPages); setErr("")
    } catch (e: any) { setErr(e.message) }
  }, [cfg, page, q, status])
  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [q, status, res])

  if (!cfg) return <p>Unknown section.</p>
  const word = cfg.hardDelete ? "Delete" : "Archive"
  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">{cfg.label} <span className="text-sm font-normal text-slate-500">({total})</span></h1>
        <Link href={`/admin/c/${res}/edit?id=new`} className="btn">+ New {cfg.singular}</Link>
      </div>
      {cfg.blurb && <p className="text-sm text-slate-500 mb-4 max-w-3xl">{cfg.blurb}</p>}
      <div className="flex gap-2 mb-4 flex-wrap">
        <input className="input max-w-xs" placeholder="Search…" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        {cfg.hasStatusFilter && (
          <select className="input max-w-[160px]" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option>
          </select>
        )}
      </div>
      <Err msg={err} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">
            {cfg.columns.map((c) => <th key={c.key} className="p-3 font-medium">{c.label}</th>)}<th className="p-3" />
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id} className="border-b border-[var(--line)] last:border-0">
                {cfg.columns.map((c) => (
                  <td key={c.key} className="p-3">
                    {c.kind === "status" ? <Badge tone={statusTone(r[c.key])}>{r[c.key]}</Badge>
                      : c.kind === "bool" ? (r[c.key] ? "Yes" : "—")
                      : c.kind === "date" ? fmtDate(r[c.key])
                      : c.kind === "image" ? (r[c.key] ? <img src={r[c.key]} alt="" className="h-8 w-8 object-contain" /> : null)
                      : String(r[c.key] ?? "—")}
                  </td>
                ))}
                <td className="p-3 text-right whitespace-nowrap">
                  <Link className="text-[var(--brand)] font-medium mr-3" href={`/admin/c/${res}/edit?id=${r._id}`}>Edit</Link>
                  {r.status !== "archived" && (
                    <button className="text-red-700" onClick={async () => { if (confirm(cfg.hardDelete ? `Delete "${r[cfg.titleKey]}" for good?` : `Archive "${r[cfg.titleKey]}"? It disappears from the site but can be restored.`)) { try { await del(`/api/v1/admin/${cfg.endpoint}/${r._id}`); load() } catch (e: any) { setErr(e.message) } } }}>{word}</button>
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={cfg.columns.length + 1} className="p-6 text-center text-slate-500">Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
    </div>
  )
}
