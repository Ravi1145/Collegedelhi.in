"use client"
import { useCallback, useEffect, useState, type ReactNode } from "react"
import { api, qs, upload } from "@/admin/lib/api"

export function useDebounced<T>(v: T, ms = 250) {
  const [d, setD] = useState(v)
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t) }, [v, ms])
  return d
}

export const Err = ({ msg }: { msg: string }) => (msg ? <p role="alert" className="text-sm text-red-700 mb-3">{msg}</p> : null)
export const Ok = ({ msg }: { msg: string }) => (msg ? <p role="status" className="text-sm text-green-700 mb-3">{msg}</p> : null)

export function Pager({ page, pages, setPage }: { page: number; pages: number; setPage: (n: number) => void }) {
  if (pages <= 1) return null
  return (
    <div className="flex items-center gap-3 mt-4 text-sm">
      <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  )
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "green" | "amber" | "slate" | "red" | "indigo" }) {
  const t = { green: "bg-green-100 text-green-800", amber: "bg-amber-100 text-amber-800", slate: "bg-slate-100 text-slate-600", red: "bg-red-100 text-red-800", indigo: "bg-indigo-100 text-indigo-800" }[tone]
  return <span className={`px-2 py-0.5 rounded-full text-xs whitespace-nowrap ${t}`}>{children}</span>
}
export const statusTone = (s: string) => (s === "published" || s === "approved" || s === "enrolled" ? "green" : s === "draft" || s === "pending" || s === "new" ? "amber" : s === "lost" || s === "rejected" ? "red" : "slate")

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`card w-full ${wide ? "max-w-4xl" : "max-w-xl"} max-h-[90vh] overflow-auto p-5`}>
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold">{title}</h2><button className="text-slate-500 text-xl leading-none" aria-label="Close" onClick={onClose}>×</button></div>
        {children}
      </div>
    </div>
  )
}

const isImg = (u: string) => /^(\/|https?:\/\/|data:image\/)/.test(u || "")

// Choose from the media library or upload a new image.
export function MediaPicker({ onPick, onClose, folder = "general" }: { onPick: (url: string) => void; onClose: () => void; folder?: string }) {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const d = useDebounced(search)
  const load = useCallback(() => api(`/api/v1/admin/media?${qs({ page, limit: 24, search: d })}`).then((r) => { setItems(r.data); setPages(r.totalPages) }).catch((e) => setErr(e.message)), [page, d])
  useEffect(() => { load() }, [load])
  async function onFile(f?: File) {
    if (!f) return
    setBusy(true); setErr("")
    try { const m = await upload(f, folder); onPick(m.url) } catch (e: any) { setErr(e.message) } finally { setBusy(false) }
  }
  return (
    <Modal title="Choose an image" onClose={onClose} wide>
      <div className="flex gap-2 mb-3 flex-wrap">
        <label className="btn cursor-pointer">{busy ? "Uploading…" : "Upload new"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} /></label>
        <input className="input max-w-xs" placeholder="Search library" aria-label="Search library" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      </div>
      <Err msg={err} />
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {items.map((m) => (
          <button key={m._id} type="button" className="border border-[var(--line)] rounded-lg p-1 hover:border-indigo-400 text-left" onClick={() => onPick(m.url)}>
            <img src={m.url} alt={m.alt || m.name} className="w-full h-20 object-cover rounded" />
            <div className="text-[11px] text-slate-500 truncate mt-1">{m.name}</div>
          </button>
        ))}
        {!items.length && <p className="col-span-full text-sm text-slate-500">No images yet. Upload one.</p>}
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
    </Modal>
  )
}

export function ImageField({ id, value, onChange, folder }: { id?: string; value: string; onChange: (v: string) => void; folder?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <div className="flex gap-2">
        <input id={id} className="input" value={value ?? ""} placeholder="/uploads/… or https://…" onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="btn btn-ghost whitespace-nowrap" onClick={() => setOpen(true)}>Choose</button>
      </div>
      {isImg(value) && <img src={value} alt="Preview" className="mt-2 h-24 rounded border border-[var(--line)] object-contain bg-white" />}
      {open && <MediaPicker folder={folder} onClose={() => setOpen(false)} onPick={(u) => { onChange(u); setOpen(false) }} />}
    </div>
  )
}

// Pick colleges (stored as a list of ids; the order you pick is the order they show).
export function CollegePicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [all, setAll] = useState<{ _id: string; name: string; city: string }[]>([])
  const [search, setSearch] = useState("")
  useEffect(() => { api("/api/v1/admin/colleges?limit=200&status=published").then((r) => setAll(r.data)).catch(() => {}) }, [])
  const byId = new Map(all.map((c) => [c._id, c]))
  const s = search.toLowerCase()
  const options = all.filter((c) => !value.includes(c._id) && (!s || c.name.toLowerCase().includes(s))).slice(0, 8)
  const move = (i: number, d: number) => { const v = [...value]; const j = i + d; if (j < 0 || j >= v.length) return;[v[i], v[j]] = [v[j], v[i]]; onChange(v) }
  return (
    <div>
      <ol className="space-y-1 mb-2">
        {value.map((id, i) => (
          <li key={id} className="flex items-center gap-2 text-sm bg-slate-50 rounded px-2 py-1">
            <span className="flex-1">{byId.get(id)?.name || "Unknown college"}</span>
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="px-1">↑</button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="px-1">↓</button>
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((x) => x !== id))} className="px-1 text-red-700">×</button>
          </li>
        ))}
        {!value.length && <li className="text-xs text-slate-500">Nothing pinned. Colleges come from the filters above.</li>}
      </ol>
      <input className="input" placeholder="Search a college to pin…" aria-label="Search a college to pin" value={search} onChange={(e) => setSearch(e.target.value)} />
      {search && <ul className="border border-[var(--line)] rounded mt-1 bg-white">{options.map((c) => <li key={c._id}><button type="button" className="w-full text-left px-2 py-1 text-sm hover:bg-slate-50" onClick={() => { onChange([...value, c._id]); setSearch("") }}>{c.name} <span className="text-slate-500">· {c.city}</span></button></li>)}{!options.length && <li className="px-2 py-1 text-sm text-slate-500">No match</li>}</ul>}
    </div>
  )
}

export const Spinner = () => <p className="text-sm text-slate-500">Loading…</p>
