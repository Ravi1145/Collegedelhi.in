"use client"
import { useCallback, useEffect, useState } from "react"
import { api, del, fmtDate, fromLocalInput, patch, post, qs, toLocalInput } from "@/admin/lib/api"
import { Badge, Err, Modal, Pager, statusTone, useDebounced } from "@/admin/components/ui"
import { useMe } from "@/admin/components/Shell"

const STATUSES = ["new", "contacted", "interested", "applied", "enrolled", "lost"]
type Team = { id: string; name: string; role: string }

function LeadDrawer({ id, team, onClose, onChanged }: { id: string; team: Team[]; onClose: () => void; onChanged: () => void }) {
  const me = useMe()
  const [l, setL] = useState<any>(null)
  const [notes, setNotes] = useState("")
  const [err, setErr] = useState("")
  const load = useCallback(() => api(`/api/v1/admin/leads/${id}`).then((r) => { setL(r.data); setNotes(r.data.notes || "") }).catch((e) => setErr(e.message)), [id])
  useEffect(() => { load() }, [load])
  const save = async (body: object) => { try { await patch(`/api/v1/admin/leads/${id}`, body); setErr(""); await load(); onChanged() } catch (e: any) { setErr(e.message) } }
  if (!l) return <Modal title="Lead" onClose={onClose}><Err msg={err} />{!err && <p className="text-sm text-slate-500">Loading…</p>}</Modal>
  const wa = `https://wa.me/91${l.phone}`
  return (
    <Modal title={l.name} onClose={onClose} wide>
      <Err msg={err} />
      <div className="grid md:grid-cols-2 gap-5">
        <div className="space-y-3 text-sm">
          <div className="flex gap-2 flex-wrap">
            <a className="btn" href={`tel:${l.phone}`}>Call {l.phone}</a>
            <a className="btn btn-ghost" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            {l.email && <a className="btn btn-ghost" href={`mailto:${l.email}`}>Email</a>}
          </div>
          <dl className="grid grid-cols-[110px_1fr] gap-y-1">
            {[["Email", l.email], ["Course", l.course], ["College", l.college], ["City", l.city], ["Stream", l.stream], ["Exam", [l.examType, l.examScore].filter(Boolean).join(" · ")], ["Source", l.source], ["Page", l.pageUrl],
              ["Campaign", [l.utmSource, l.utmMedium, l.utmCampaign].filter(Boolean).join(" / ")], ["Times submitted", l.submissions], ["First seen", fmtDate(l.createdAt)], ["Last enquiry", fmtDate(l.lastSubmittedAt)]].map(([k, v]) => (
              <div key={String(k)} className="contents"><dt className="text-slate-500">{k}</dt><dd className="break-words">{v || "—"}</dd></div>
            ))}
          </dl>
          {l.message && <p className="bg-slate-50 rounded p-2 whitespace-pre-wrap">{l.message}</p>}
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="d-status">Status</label><select id="d-status" className="input" value={l.status} onChange={(e) => save({ status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="label" htmlFor="d-assign">Assigned to</label>
              <select id="d-assign" className="input" value={l.assignedTo || ""} onChange={(e) => save({ assignedTo: e.target.value || null })}>
                <option value="">Unassigned</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}{t.id === me?.id ? " (me)" : ""}</option>)}
              </select></div>
          </div>
          <div><label className="label" htmlFor="d-follow">Follow-up reminder</label>
            <div className="flex gap-2"><input id="d-follow" type="datetime-local" className="input" value={toLocalInput(l.followUpAt)} onChange={(e) => save({ followUpAt: fromLocalInput(e.target.value) })} />
              {l.followUpAt && <button className="btn btn-ghost" onClick={() => save({ followUpAt: null })}>Clear</button>}</div></div>
          <div><label className="label" htmlFor="d-notes">Notes</label>
            <textarea id="d-notes" rows={4} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== (l.notes || "") && save({ notes })} placeholder="What was discussed?" /></div>
          {me?.role === "super_admin" && <button type="button" className="text-sm text-red-700 underline" onClick={async () => { if (confirm(`Delete ${l.name} and their history for good? This cannot be undone.`)) { try { await del(`/api/v1/admin/leads/${id}`); onChanged(); onClose() } catch (e: any) { setErr(e.message) } } }}>Delete this lead permanently</button>}
          <div>
            <h3 className="label">Timeline</h3>
            <ol className="text-sm space-y-1 max-h-48 overflow-auto">
              {l.events.map((e: any) => <li key={e.id} className="flex gap-2"><span className="text-slate-500 whitespace-nowrap">{fmtDate(e.at)}</span><span>{e.text}{e.by ? ` — ${e.by}` : ""}</span></li>)}
              {!l.events.length && <li className="text-slate-500">No activity yet.</li>}
            </ol>
          </div>
        </div>
      </div>
    </Modal>
  )
}

function AddLead({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", course: "", college: "", city: "", source: "walk-in", message: "" })
  const [err, setErr] = useState("")
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function submit(e: React.FormEvent) { e.preventDefault(); try { await post("/api/v1/admin/leads", f); onDone() } catch (x: any) { setErr(x.message) } }
  return (
    <Modal title="Add a lead" onClose={onClose}>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        {([["name", "Name"], ["phone", "Mobile number"], ["email", "Email"], ["course", "Course"], ["college", "College"], ["city", "City"]] as const).map(([k, label]) => (
          <div key={k}><label className="label" htmlFor={`a-${k}`}>{label}</label><input id={`a-${k}`} className="input" required={k === "name" || k === "phone"} value={f[k]} onChange={(e) => set(k, e.target.value)} /></div>
        ))}
        <div><label className="label" htmlFor="a-source">Where from</label><select id="a-source" className="input" value={f.source} onChange={(e) => set("source", e.target.value)}>{["walk-in", "phone call", "whatsapp", "referral", "event", "manual"].map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="a-msg">Notes</label><textarea id="a-msg" rows={2} className="input" value={f.message} onChange={(e) => set("message", e.target.value)} /></div>
        <div className="sm:col-span-2"><Err msg={err} /><button className="btn">Add lead</button></div>
      </form>
    </Modal>
  )
}

export default function Leads() {
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [team, setTeam] = useState<Team[]>([])
  const [f, setF] = useState({ status: "", assignedTo: "", source: "", followUp: "", from: "", to: "", search: "" })
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [sel, setSel] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [err, setErr] = useState("")
  const search = useDebounced(f.search)
  const filter = { ...f, search }
  const query = qs(filter)

  const load = useCallback(() => {
    api(`/api/v1/admin/leads?${qs({ ...filter, page, limit: 25 })}`).then((r) => { setRows(r.data); setTotal(r.total); setPages(r.totalPages); setErr("") }).catch((e) => setErr(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, page])
  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1); setSel([]) }, [query])
  useEffect(() => { api("/api/v1/admin/team").then((r) => setTeam(r.data)).catch(() => {}) }, [])

  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }))
  const update = async (id: string, body: object) => { try { await patch(`/api/v1/admin/leads/${id}`, body); load() } catch (e: any) { setErr(e.message) } }
  const bulk = async (body: object) => { try { await post("/api/v1/admin/leads-bulk", { ids: sel, ...body }); setSel([]); load() } catch (e: any) { setErr(e.message) } }
  const allOn = rows.length > 0 && sel.length === rows.length

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Leads <span className="text-sm font-normal text-slate-500">({total})</span></h1>
        <div className="flex gap-2">
          <a className="btn btn-ghost" href={`/api/v1/admin/leads/export.csv?${query}`}>Export CSV</a>
          <button className="btn" onClick={() => setAdding(true)}>+ Add lead</button>
        </div>
      </div>
      <div className="flex gap-2 mb-3 flex-wrap items-end">
        <input className="input max-w-[220px]" placeholder="Name, phone, email, college" aria-label="Search" value={f.search} onChange={(e) => set("search", e.target.value)} />
        <select className="input max-w-[140px]" aria-label="Status" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input max-w-[170px]" aria-label="Assigned to" value={f.assignedTo} onChange={(e) => set("assignedTo", e.target.value)}>
          <option value="">Everyone&apos;s leads</option><option value="mine">Assigned to me</option><option value="unassigned">Unassigned</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select className="input max-w-[150px]" aria-label="Follow-up" value={f.followUp} onChange={(e) => set("followUp", e.target.value)}><option value="">Any follow-up</option><option value="due">Follow-up due</option></select>
        <label className="text-xs text-slate-500">From<input type="date" className="input" value={f.from} onChange={(e) => set("from", e.target.value)} /></label>
        <label className="text-xs text-slate-500">To<input type="date" className="input" value={f.to} onChange={(e) => set("to", e.target.value)} /></label>
      </div>
      {sel.length > 0 && (
        <div className="card p-3 mb-3 flex gap-2 items-center flex-wrap text-sm">
          <b>{sel.length} selected</b>
          <select className="input max-w-[160px]" aria-label="Set status for selected" value="" onChange={(e) => e.target.value && bulk({ status: e.target.value })}><option value="">Set status…</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <select className="input max-w-[180px]" aria-label="Assign selected" value="" onChange={(e) => e.target.value && bulk({ assignedTo: e.target.value === "none" ? null : e.target.value })}><option value="">Assign to…</option><option value="none">Unassign</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <button className="btn btn-ghost" onClick={() => setSel([])}>Clear</button>
        </div>
      )}
      <Err msg={err} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">
            <th className="p-3 w-8"><input type="checkbox" aria-label="Select all" checked={allOn} onChange={(e) => setSel(e.target.checked ? rows.map((r) => r._id) : [])} /></th>
            {["Name", "Phone", "Interest", "Source", "Received", "Owner", "Status"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((r) => {
              const due = r.followUpAt && new Date(r.followUpAt) <= new Date() && !["enrolled", "lost"].includes(r.status)
              return (
                <tr key={r._id} className="border-b border-[var(--line)] last:border-0 align-top">
                  <td className="p-3"><input type="checkbox" aria-label={`Select ${r.name}`} checked={sel.includes(r._id)} onChange={(e) => setSel(e.target.checked ? [...sel, r._id] : sel.filter((x) => x !== r._id))} /></td>
                  <td className="p-3"><button className="font-medium text-left text-[var(--brand)]" onClick={() => setOpen(r._id)}>{r.name}</button><div className="text-xs text-slate-500">{r.email}</div>{due && <Badge tone="red">follow-up due</Badge>}</td>
                  <td className="p-3 whitespace-nowrap"><a className="text-[var(--brand)]" href={`tel:${r.phone}`}>{r.phone}</a>{r.submissions > 1 && <div className="text-xs text-slate-500">enquired {r.submissions}×</div>}</td>
                  <td className="p-3">{[r.course, r.college].filter(Boolean).join(" · ") || "—"}{(r.examType || r.examScore) && <div className="text-xs text-slate-500">{[r.examType, r.examScore].filter(Boolean).join(" ")}</div>}</td>
                  <td className="p-3">{r.source}{r.utmSource && <div className="text-xs text-slate-500">{r.utmSource}</div>}</td>
                  <td className="p-3 whitespace-nowrap">{fmtDate(r.lastSubmittedAt)}</td>
                  <td className="p-3"><select className="input" aria-label={`Owner of ${r.name}`} value={r.assignedTo || ""} onChange={(e) => update(r._id, { assignedTo: e.target.value || null })}><option value="">—</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></td>
                  <td className="p-3"><select className="input" aria-label={`Status for ${r.name}`} value={r.status} onChange={(e) => update(r._id, { status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select><div className="mt-1"><Badge tone={statusTone(r.status)}>{r.status}</Badge></div></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={8} className="p-6 text-center text-slate-500">No leads match.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
      {open && <LeadDrawer id={open} team={team} onClose={() => setOpen(null)} onChanged={load} />}
      {adding && <AddLead onClose={() => setAdding(false)} onDone={() => { setAdding(false); load() }} />}
    </div>
  )
}
