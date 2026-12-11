"use client"
import { useCallback, useEffect, useState } from "react"
import { api, del, fmtDate, patch, post, put, qs } from "@/admin/lib/api"
import { Badge, Err, Modal, Pager, statusTone, useDebounced } from "@/admin/components/ui"

type F = { key: string; label: string; type?: "textarea" | "number" | "bool" | "college"; wide?: boolean; createOnly?: boolean }
const TABS: { k: string; l: string; fields: F[] }[] = [
  { k: "qna", l: "Q&A", fields: [{ key: "question", label: "Question", type: "textarea", wide: true }, { key: "answer", label: "Answer", type: "textarea", wide: true }, { key: "askedBy", label: "Asked by" }, { key: "college", label: "College" }, { key: "stream", label: "Stream" }, { key: "verified", label: "Verified", type: "bool" }] },
  { k: "reviews", l: "Reviews", fields: [{ key: "collegeSlug", label: "College", type: "college", createOnly: true }, { key: "userName", label: "Reviewer name" }, { key: "rating", label: "Rating (1–5)", type: "number" }, { key: "title", label: "Title" }, { key: "course", label: "Course" }, { key: "year", label: "Year" }, { key: "comment", label: "Review", type: "textarea", wide: true }] },
  { k: "alumni", l: "Alumni", fields: [{ key: "name", label: "Name" }, { key: "collegeName", label: "College" }, { key: "graduationYear", label: "Graduation year", type: "number" }, { key: "currentRole", label: "Current role" }, { key: "company", label: "Company" }, { key: "location", label: "Location" }, { key: "message", label: "Message", type: "textarea", wide: true }] },
]

function EntryForm({ tab, item, onClose, onDone }: { tab: (typeof TABS)[number]; item: any | null; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState<Record<string, any>>(item || { rating: 5 })
  const [colleges, setColleges] = useState<any[]>([])
  const [err, setErr] = useState("")
  useEffect(() => { if (tab.fields.some((x) => x.type === "college")) api("/api/v1/admin/colleges?limit=200&status=published").then((r) => setColleges(r.data)).catch(() => {}) }, [tab])
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const body: Record<string, any> = {}
    for (const x of tab.fields) { if (x.createOnly && item) continue; if (f[x.key] !== undefined) body[x.key] = x.type === "number" ? Number(f[x.key]) : f[x.key] }
    try { item ? await put(`/api/v1/admin/${tab.k}/${item._id}`, body) : await post(`/api/v1/admin/${tab.k}`, body); onDone() } catch (x: any) { setErr(x.message) }
  }
  return (
    <Modal title={`${item ? "Edit" : "Add"} ${tab.l.replace(/s$/, "")}`} onClose={onClose}>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        {!item && <p className="sm:col-span-2 text-xs text-slate-500">Entries you add here go live straight away. Only add real ones you collected from real people.</p>}
        {tab.fields.filter((x) => !(x.createOnly && item)).map((x) => (
          <div key={x.key} className={x.wide ? "sm:col-span-2" : ""}>
            <label className="label" htmlFor={`m-${x.key}`}>{x.label}</label>
            {x.type === "textarea" ? <textarea id={`m-${x.key}`} rows={4} className="input" value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} />
              : x.type === "bool" ? <input id={`m-${x.key}`} type="checkbox" checked={!!f[x.key]} onChange={(e) => setF({ ...f, [x.key]: e.target.checked })} />
              : x.type === "college" ? <select id={`m-${x.key}`} className="input" required value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })}><option value="">Choose…</option>{colleges.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}</select>
              : <input id={`m-${x.key}`} className="input" type={x.type === "number" ? "number" : "text"} min={x.key === "rating" ? 1 : undefined} max={x.key === "rating" ? 5 : undefined} value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} />}
          </div>
        ))}
        <div className="sm:col-span-2"><Err msg={err} /><button className="btn">{item ? "Save changes" : "Add"}</button></div>
      </form>
    </Modal>
  )
}

export default function Moderation() {
  const [tabKey, setTabKey] = useState("qna")
  const tab = TABS.find((t) => t.k === tabKey)!
  const [filter, setFilter] = useState("pending")
  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [sel, setSel] = useState<string[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [edit, setEdit] = useState<{ item: any | null } | null>(null)
  const [err, setErr] = useState("")
  const q = useDebounced(search)

  const load = useCallback(() => {
    api(`/api/v1/admin/${tabKey}?${qs({ approval: filter, search: q, page, limit: 25 })}`).then((r) => { setRows(r.data); setPages(r.totalPages); setTotal(r.total); setErr("") }).catch((e) => setErr(e.message))
  }, [tabKey, filter, q, page])
  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1); setSel([]) }, [tabKey, filter, q])

  const act = async (id: string, body: object) => { try { await patch(`/api/v1/admin/${tabKey}/${id}`, body); load() } catch (e: any) { setErr(e.message) } }
  const bulk = async (approvalStatus: string) => { try { await post(`/api/v1/admin/${tabKey}/bulk`, { ids: sel, approvalStatus }); setSel([]); load() } catch (e: any) { setErr(e.message) } }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Reviews, Q&amp;A and alumni <span className="text-sm font-normal text-slate-500">({total})</span></h1>
        <button className="btn" onClick={() => setEdit({ item: null })}>+ Add {tab.l.replace(/s$/, "")}</button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {TABS.map((t) => <button key={t.k} className={`btn ${tabKey === t.k ? "" : "btn-ghost"}`} onClick={() => setTabKey(t.k)}>{t.l}</button>)}
        <input className="input max-w-[220px] ml-auto" placeholder="Search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-[150px]" aria-label="Filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="">All</option>
        </select>
      </div>
      {sel.length > 0 && (
        <div className="card p-3 mb-3 flex gap-2 items-center text-sm flex-wrap">
          <b>{sel.length} selected</b><button className="btn" onClick={() => bulk("approved")}>Approve</button><button className="btn btn-ghost" onClick={() => bulk("rejected")}>Reject</button><button className="btn btn-ghost" onClick={() => setSel([])}>Clear</button>
        </div>
      )}
      <Err msg={err} />
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r._id} className="card p-4">
            <div className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" aria-label="Select" checked={sel.includes(r._id)} onChange={(e) => setSel(e.target.checked ? [...sel, r._id] : sel.filter((x) => x !== r._id))} />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-slate-500 mb-1 flex gap-2 flex-wrap items-center">
                  <span>{r.askedBy || r.userName || r.name}</span><span>· {r.askedByEmail || r.userEmail || r.email || "no email"}</span><span>· {r.college || r.collegeName || ""}</span><span>· {fmtDate(r.createdAt)}</span><Badge tone={statusTone(r.approvalStatus)}>{r.approvalStatus}</Badge>
                </div>
                {tabKey === "qna" && <p className="font-medium">{r.question}</p>}
                {tabKey === "reviews" && <p><b>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</b> {r.title && <b>{r.title} — </b>}{r.comment}</p>}
                {tabKey === "alumni" && <p>{r.currentRole} {r.company && `at ${r.company}`} {r.graduationYear && `· ${r.graduationYear}`}<br />{r.message}</p>}
                {tabKey === "qna" && <textarea className="input mt-2" rows={2} placeholder="Write the answer…" aria-label="Answer" value={answers[r._id] ?? r.answer ?? ""} onChange={(e) => setAnswers({ ...answers, [r._id]: e.target.value })} />}
              </div>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button className="btn" onClick={() => act(r._id, { approvalStatus: "approved", ...(tabKey === "qna" ? { answer: answers[r._id] ?? r.answer ?? "" } : {}) })}>Approve</button>
              {r.approvalStatus !== "rejected" && <button className="btn btn-ghost" onClick={() => act(r._id, { approvalStatus: "rejected" })}>Reject</button>}
              <button className="btn btn-ghost" onClick={() => setEdit({ item: r })}>Edit</button>
              <button className="btn btn-danger" onClick={async () => { if (confirm("Delete permanently?")) { try { await del(`/api/v1/admin/${tabKey}/${r._id}`); load() } catch (e: any) { setErr(e.message) } } }}>Delete</button>
            </div>
          </div>
        ))}
        {!rows.length && <p className="text-sm text-slate-500">Nothing {filter || "here"}.</p>}
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
      {edit && <EntryForm tab={tab} item={edit.item} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load() }} />}
    </div>
  )
}
