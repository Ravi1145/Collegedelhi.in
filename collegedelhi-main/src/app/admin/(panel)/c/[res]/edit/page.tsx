"use client"
import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { api, fromLocalInput, post, put, toLocalInput } from "@/admin/lib/api"
import { RESOURCES, type Field } from "@/admin/lib/resources"
import { CollegePicker, Err, ImageField, MediaPicker, Spinner } from "@/admin/components/ui"

const SKIP = new Set(["_id", "createdAt", "updatedAt", "approvalStatus", "avg_rating", "total_reviews", "entrance_exams_accepted", "logo_filename", "createdBy", "__v", "colleges"])
const jsonDefault = (k: string) => (k === "hostel_info" || k === "extra" || k === "filters" ? {} : [])

function FiltersEditor({ value, onChange, pinned, sortBy, max }: { value: Record<string, any>; onChange: (v: Record<string, any>) => void; pinned: string[]; sortBy: string; max: number }) {
  const [preview, setPreview] = useState<string[] | null>(null)
  const [err, setErr] = useState("")
  const set = (k: string, v: any) => { onChange({ ...value, [k]: v }); setPreview(null) }
  const txt = (k: string, label: string, hint?: string) => (
    <div><label className="label" htmlFor={`flt-${k}`}>{label}</label><input id={`flt-${k}`} className="input" value={value[k] ?? ""} onChange={(e) => set(k, e.target.value)} />{hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}</div>
  )
  async function run() {
    setErr("")
    try { const r = await post("/api/v1/admin/listing-pages/preview", { filters: value, pinnedIds: pinned, sortBy, maxItems: max }); setPreview(r.data.map((c: any) => `${c.name} (${c.city})`)) }
    catch (e: any) { setErr(e.message) }
  }
  return (
    <div className="border border-[var(--line)] rounded-lg p-3">
      <div className="grid sm:grid-cols-3 gap-3">
        {txt("city", "City", "Exact, e.g. Delhi")}{txt("type", "College type", "Government, Private…")}{txt("stream", "Stream", "Management, Engineering…")}
        {txt("course", "Offers course", "Matches course names, e.g. MBA")}{txt("exam", "Accepts exam", "e.g. CAT, JEE Main")}{txt("nameContains", "Name contains")}
        <div><label className="label" htmlFor="flt-minRating">Minimum rating</label><input id="flt-minRating" type="number" step="0.1" min="0" max="5" className="input" value={value.minRating ?? ""} onChange={(e) => set("minRating", e.target.value)} /></div>
        <div><label className="label" htmlFor="flt-maxFees">Starting fees up to (₹/yr)</label><input id="flt-maxFees" type="number" className="input" value={value.maxFees ?? ""} onChange={(e) => set("maxFees", e.target.value)} /></div>
        <div><label className="label" htmlFor="flt-minPlacement">Average package at least (₹/yr)</label><input id="flt-minPlacement" type="number" className="input" value={value.minPlacement ?? ""} onChange={(e) => set("minPlacement", e.target.value)} /></div>
      </div>
      <label className="flex items-center gap-2 text-sm mt-3"><input type="checkbox" checked={!!value.featuredOnly} onChange={(e) => set("featuredOnly", e.target.checked)} /> Only featured colleges</label>
      <div className="mt-3 flex items-center gap-3"><button type="button" className="btn btn-ghost" onClick={run}>Preview matching colleges</button>{err && <span className="text-sm text-red-700">{err}</span>}</div>
      {preview && <ol className="mt-2 text-sm list-decimal pl-5 columns-1 sm:columns-2">{preview.map((n, i) => <li key={i}>{n}</li>)}{!preview.length && <li className="list-none text-slate-500 -ml-5">No college matches yet.</li>}</ol>}
    </div>
  )
}

function Editor() {
  const { res } = useParams<{ res: string }>()
  const id = useSearchParams().get("id") || "new"
  const cfg = RESOURCES[res]
  const router = useRouter()
  const isNew = id === "new"
  const [form, setForm] = useState<Record<string, any>>({})
  const [jsonText, setJsonText] = useState<Record<string, string>>({})
  const [extra, setExtra] = useState("{}")
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState("")
  const [saved, setSaved] = useState("")
  const [busy, setBusy] = useState(false)
  const [picker, setPicker] = useState<string | null>(null)

  useEffect(() => {
    if (!cfg) return
    setLoaded(false); setErr(""); setSaved("")
    const defaults: Record<string, any> = { ...(cfg.newDefaults || {}) }
    for (const f of cfg.fields) if (f.defaultValue !== undefined && defaults[f.key] === undefined) defaults[f.key] = f.defaultValue
    const toJsonText = (d: any) => { const jt: Record<string, string> = {}; for (const f of cfg.fields) if (f.type === "json") jt[f.key] = JSON.stringify(d[f.key] ?? jsonDefault(f.key), null, 2); return jt }
    if (isNew) { setForm(defaults); setJsonText(toJsonText(defaults)); setExtra("{}"); setLoaded(true); return }
    api(`/api/v1/admin/${cfg.endpoint}/${id}`).then((r) => {
      const d = r.data
      setForm(d); setJsonText(toJsonText(d))
      if (cfg.extraJson) {
        const known = new Set(cfg.fields.map((f) => f.key))
        setExtra(JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k]) => !known.has(k) && !SKIP.has(k))), null, 2))
      }
      setLoaded(true)
    }).catch((e) => setErr(e.message))
  }, [cfg, id, isNew])

  if (!cfg) return <p>Unknown section.</p>
  if (!loaded) return err ? <Err msg={err} /> : <Spinner />

  const set = (k: string, v: any) => { setForm((f) => ({ ...f, [k]: v })); setSaved("") }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setErr(""); setSaved("")
    const body: Record<string, any> = {}
    for (const f of cfg.fields) {
      if (f.type === "json") {
        try { body[f.key] = JSON.parse(jsonText[f.key] || JSON.stringify(jsonDefault(f.key))) }
        catch { return setErr(`"${f.label}" is not valid JSON`) }
      } else if (f.type === "number") body[f.key] = form[f.key] === "" || form[f.key] == null ? null : Number(form[f.key])
      else if (f.type === "datetime") body[f.key] = form[f.key] || null
      else if (form[f.key] !== undefined) body[f.key] = form[f.key]
    }
    if (cfg.extraJson) {
      try { Object.assign(body, JSON.parse(extra || "{}")) } catch { return setErr("\"Other details\" is not valid JSON") }
    }
    setBusy(true)
    try {
      if (isNew) { const r = await post(`/api/v1/admin/${cfg.endpoint}`, body); router.replace(`/admin/c/${res}/edit?id=${r.data._id}`) }
      else { const r = await put(`/api/v1/admin/${cfg.endpoint}/${id}`, body); setForm(r.data); setSaved("Saved") }
    } catch (x: any) { setErr(x.message) } finally { setBusy(false) }
  }

  const input = (f: Field) => {
    const v = form[f.key]
    const common = { id: `f-${f.key}`, className: "input" }
    switch (f.type) {
      case "bool": return <input type="checkbox" id={`f-${f.key}`} checked={!!v} onChange={(e) => set(f.key, e.target.checked)} />
      case "select": return <select {...common} value={String(v ?? f.defaultValue ?? f.options![0])} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
      case "textarea": return (
        <div>
          <textarea {...common} rows={f.rows || 4} value={v ?? ""} onChange={(e) => set(f.key, e.target.value)} />
          {f.imageButton && <button type="button" className="btn btn-ghost mt-2" onClick={() => setPicker(f.key)}>Insert image</button>}
        </div>
      )
      case "json": return <textarea {...common} rows={6} spellCheck={false} className="input font-mono text-xs" value={jsonText[f.key] ?? "[]"} onChange={(e) => { setJsonText((t) => ({ ...t, [f.key]: e.target.value })); setSaved("") }} />
      case "image": return <ImageField id={`f-${f.key}`} value={v ?? ""} onChange={(u) => set(f.key, u)} folder={res} />
      case "datetime": return <input {...common} type="datetime-local" value={toLocalInput(v)} onChange={(e) => set(f.key, fromLocalInput(e.target.value))} />
      case "filters": return <FiltersEditor value={v || {}} onChange={(x) => set(f.key, x)} pinned={form.pinnedIds || []} sortBy={form.sortBy || "featured"} max={Number(form.maxItems) || 30} />
      case "colleges": return <CollegePicker value={v || []} onChange={(x) => set(f.key, x)} />
      default: return <input {...common} type={f.type === "number" ? "number" : "text"} value={v ?? ""} onChange={(e) => set(f.key, e.target.value)} />
    }
  }

  const livePath = res === "listing-pages" && form.slug ? `/best/${form.slug}` : ""
  return (
    <form onSubmit={save}>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div>
          <Link href={`/admin/c/${res}`} className="text-sm text-slate-500">← {cfg.label}</Link>
          <h1 className="text-2xl font-bold">{isNew ? `New ${cfg.singular}` : form[cfg.titleKey] || "Edit"}</h1>
          {livePath && form.status === "published" && <p className="text-xs text-slate-500">Live at <code>{livePath}</code></p>}
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-green-700" role="status">{saved}</span>}
          <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </div>
      <Err msg={err} />
      <div className="card p-5 grid md:grid-cols-2 gap-4">
        {cfg.fields.map((f) => (
          <div key={f.key} className={f.wide || f.type === "filters" || f.type === "colleges" ? "md:col-span-2" : ""}>
            <label className="label" htmlFor={`f-${f.key}`}>{f.label}</label>
            {input(f)}
            {f.hint && <p className="text-xs text-slate-500 mt-1">{f.hint}</p>}
          </div>
        ))}
        {cfg.extraJson && (
          <div className="md:col-span-2">
            <label className="label" htmlFor="f-extra">Other details (JSON)</label>
            <textarea id="f-extra" rows={14} spellCheck={false} className="input font-mono text-xs" value={extra} onChange={(e) => { setExtra(e.target.value); setSaved("") }} />
            <p className="text-xs text-slate-500 mt-1">Eligibility, fees, dates, careers and other structured details.</p>
          </div>
        )}
      </div>
      {picker && <MediaPicker folder={res} onClose={() => setPicker(null)} onPick={(u) => { set(picker, `${form[picker] ?? ""}\n<img src="${u}" alt="" loading="lazy">\n`); setPicker(null) }} />}
    </form>
  )
}

export default function Page() { return <Suspense fallback={<Spinner />}><Editor /></Suspense> }
