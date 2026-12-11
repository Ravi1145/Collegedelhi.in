"use client"
import { useCallback, useEffect, useState } from "react"
import { api, del, patch, post, qs } from "@/admin/lib/api"
import { Badge, Err, Modal, useDebounced } from "@/admin/components/ui"

const STATUS = ["existing", "to_build", "built"]
const INTENTS = ["informational", "commercial", "transactional", "navigational"]

export default function Seo() {
  const [rows, setRows] = useState<any[]>([])
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ keyword: "", cluster: "", intent: "informational", targetPage: "", priority: "2", needs: "" })
  const [err, setErr] = useState("")
  const q = useDebounced(search)
  const load = useCallback(() => api(`/api/v1/admin/seo-keywords?${qs({ status, search: q })}`).then((r) => { setRows(r.data); setErr("") }).catch((e) => setErr(e.message)), [status, q])
  useEffect(() => { load() }, [load])
  const upd = async (id: number, body: object) => { try { await patch(`/api/v1/admin/seo-keywords/${id}`, body); load() } catch (e: any) { setErr(e.message) } }

  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap"><h1 className="text-2xl font-bold">SEO plan <span className="text-sm font-normal text-slate-500">({rows.length})</span></h1><button className="btn" onClick={() => setAdding(true)}>+ Add keyword</button></div>
      <p className="text-sm text-slate-500 mb-4 max-w-3xl">Each keyword points at the page that should rank for it. Fill the position, clicks and impressions from Google Search Console each month; leave a field empty if you do not know the real number.</p>
      <div className="flex gap-2 mb-4 flex-wrap">
        <input className="input max-w-xs" placeholder="Search keyword" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-[160px]" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{STATUS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
      </div>
      <Err msg={err} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">{["Keyword", "Page", "P", "Status", "Position", "Clicks 28d", "Impr. 28d", ""].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k.id} className="border-b border-[var(--line)] last:border-0 align-top">
                <td className="p-3"><div className="font-medium">{k.keyword}</div><div className="text-xs text-slate-500">{k.cluster} · {k.intent}</div>{k.needs && <div className="text-xs text-amber-700 mt-1">Needs: {k.needs}</div>}</td>
                <td className="p-3 text-xs break-all">{k.target_page}</td><td className="p-3"><Badge tone={k.priority === 1 ? "red" : k.priority === 2 ? "amber" : "slate"}>{k.priority}</Badge></td>
                <td className="p-3"><select className="input" aria-label={`Status of ${k.keyword}`} value={k.status} onChange={(e) => upd(k.id, { status: e.target.value })}>{STATUS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></td>
                {(["current_position", "clicks_28d", "impressions_28d"] as const).map((c, i) => (
                  <td key={c} className="p-3"><input className="input w-24" type="number" step={c === "current_position" ? "0.1" : "1"} min="0" aria-label={`${["Position", "Clicks", "Impressions"][i]} for ${k.keyword}`} defaultValue={k[c] ?? ""} onBlur={(e) => String(k[c] ?? "") !== e.target.value && upd(k.id, { [["currentPosition", "clicks28d", "impressions28d"][i]]: e.target.value })} /></td>
                ))}
                <td className="p-3"><button className="text-red-700" onClick={async () => { if (confirm(`Remove "${k.keyword}"?`)) { await del(`/api/v1/admin/seo-keywords/${k.id}`); load() } }}>Remove</button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="p-6 text-center text-slate-500">No keywords.</td></tr>}
          </tbody>
        </table>
      </div>
      {adding && (
        <Modal title="Add a keyword" onClose={() => setAdding(false)}>
          <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await post("/api/v1/admin/seo-keywords", { ...f, priority: Number(f.priority) }); setAdding(false); setF({ ...f, keyword: "", needs: "" }); load() } catch (x: any) { setErr(x.message); setAdding(false) } }}>
            <div><label className="label" htmlFor="k-kw">Keyword</label><input id="k-kw" required className="input" value={f.keyword} onChange={(e) => setF({ ...f, keyword: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="k-cl">Group</label><input id="k-cl" className="input" value={f.cluster} onChange={(e) => setF({ ...f, cluster: e.target.value })} /></div>
              <div><label className="label" htmlFor="k-in">Intent</label><select id="k-in" className="input" value={f.intent} onChange={(e) => setF({ ...f, intent: e.target.value })}>{INTENTS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label" htmlFor="k-pg">Target page</label><input id="k-pg" className="input" placeholder="/best/…" value={f.targetPage} onChange={(e) => setF({ ...f, targetPage: e.target.value })} /></div>
              <div><label className="label" htmlFor="k-pr">Priority (1 = first)</label><select id="k-pr" className="input" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}>{["1", "2", "3"].map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div><label className="label" htmlFor="k-nd">What is needed before the page can be built honestly?</label><input id="k-nd" className="input" value={f.needs} onChange={(e) => setF({ ...f, needs: e.target.value })} /></div>
            <button className="btn">Add</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
