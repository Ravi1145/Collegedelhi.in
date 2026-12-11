"use client"
import { useCallback, useEffect, useState } from "react"
import { api, del, patch, qs, upload } from "@/admin/lib/api"
import { Err, Modal, Ok, Pager, useDebounced } from "@/admin/components/ui"

const FOLDERS = ["general", "colleges", "blogs", "blocks", "listing-pages"]

export default function Media() {
  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [folder, setFolder] = useState("")
  const [search, setSearch] = useState("")
  const [up, setUp] = useState("general")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const [msg, setMsg] = useState("")
  const [sel, setSel] = useState<any | null>(null)
  const [alt, setAlt] = useState("")
  const q = useDebounced(search)

  const load = useCallback(() => api(`/api/v1/admin/media?${qs({ page, limit: 24, folder, search: q })}`).then((r) => { setItems(r.data); setTotal(r.total); setPages(r.totalPages); setErr("") }).catch((e) => setErr(e.message)), [page, folder, q])
  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [folder, q])

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    setBusy(true); setErr(""); setMsg("")
    let n = 0
    for (const f of Array.from(files)) { try { await upload(f, up); n++ } catch (e: any) { setErr(`${f.name}: ${e.message}`) } }
    setBusy(false); if (n) setMsg(`${n} image${n > 1 ? "s" : ""} uploaded`); load()
  }
  const full = (u: string) => `${location.origin}${u}`

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Images <span className="text-sm font-normal text-slate-500">({total})</span></h1>
      <p className="text-sm text-slate-500 mb-4">Upload logos, banners and blog pictures once, then pick them in any form. PNG, JPG, WebP or GIF, up to 5 MB.</p>
      <div className="flex gap-2 mb-4 flex-wrap items-center">
        <select className="input max-w-[150px]" aria-label="Upload into folder" value={up} onChange={(e) => setUp(e.target.value)}>{FOLDERS.map((f) => <option key={f}>{f}</option>)}</select>
        <label className="btn cursor-pointer">{busy ? "Uploading…" : "Upload images"}<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={busy} onChange={(e) => { onFiles(e.target.files); e.target.value = "" }} /></label>
        <input className="input max-w-[220px] ml-auto" placeholder="Search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-[150px]" aria-label="Show folder" value={folder} onChange={(e) => setFolder(e.target.value)}><option value="">All folders</option>{FOLDERS.map((f) => <option key={f}>{f}</option>)}</select>
      </div>
      <Err msg={err} /><Ok msg={msg} />
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {items.map((m) => (
          <button key={m._id} className="card p-2 text-left hover:border-indigo-300" onClick={() => { setSel(m); setAlt(m.alt || "") }}>
            <img src={m.url} alt={m.alt || m.name} className="w-full h-28 object-cover rounded" />
            <div className="text-xs mt-1 truncate">{m.name}</div><div className="text-[11px] text-slate-500">{m.folder} · {(m.size / 1024).toFixed(0)} KB</div>
          </button>
        ))}
        {!items.length && <p className="col-span-full text-sm text-slate-500">No images yet.</p>}
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
      {sel && (
        <Modal title={sel.name || "Image"} onClose={() => setSel(null)}>
          <img src={sel.url} alt={sel.alt || ""} className="max-h-64 mx-auto rounded border border-[var(--line)]" />
          <label className="label mt-4" htmlFor="m-url">Address</label>
          <div className="flex gap-2"><input id="m-url" readOnly className="input" value={full(sel.url)} onFocus={(e) => e.target.select()} /><button className="btn btn-ghost" onClick={() => navigator.clipboard?.writeText(full(sel.url))}>Copy</button></div>
          <label className="label mt-3" htmlFor="m-alt">Description for screen readers and Google (alt text)</label>
          <input id="m-alt" className="input" value={alt} onChange={(e) => setAlt(e.target.value)} />
          <div className="flex gap-2 mt-4">
            <button className="btn" onClick={async () => { try { await patch(`/api/v1/admin/media/${sel._id}`, { alt }); setSel(null); load() } catch (e: any) { setErr(e.message) } }}>Save</button>
            <button className="btn btn-danger" onClick={async () => { if (confirm("Delete this image? Pages that use it will show a broken picture.")) { try { await del(`/api/v1/admin/media/${sel._id}`); setSel(null); load() } catch (e: any) { setErr(e.message) } } }}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
