"use client"
import { useCallback, useEffect, useState } from "react"
import { api, del, fmtDate, post, put } from "@/admin/lib/api"
import { Badge, Err, Modal, Ok, Pager } from "@/admin/components/ui"

type Meta = { events: Record<string, string>; actions: Record<string, { label: string; events: string | string[] }>; ops: string[]; smtp: boolean; leadFields: string[]; reviewFields: string[] }
const OP_LABEL: Record<string, string> = { eq: "is", neq: "is not", contains: "contains", in: "is one of", gte: "is at least", lte: "is at most", empty: "is empty", not_empty: "is filled in" }
const STATUSES = ["new", "contacted", "interested", "applied", "enrolled", "lost"]
const blank = { name: "", event: "lead.created", action: "email", conditions: [] as any[], config: { to: "notify", subject: "", body: "" } as Record<string, any>, isEnabled: true }

function Editor({ meta, item, team, onClose, onDone }: { meta: Meta; item: any | null; team: any[]; onClose: () => void; onDone: () => void }) {
  const [a, setA] = useState<any>(item ? { ...item } : { ...blank })
  const [err, setErr] = useState("")
  const [msg, setMsg] = useState("")
  const [busy, setBusy] = useState(false)
  const allowed = (act: string) => { const e = meta.actions[act].events; return e === "*" || e.includes(a.event) }
  const actions = Object.keys(meta.actions).filter(allowed)
  const fields = a.event.startsWith("review") ? meta.reviewFields : meta.leadFields
  const cfg = a.config || {}
  const setCfg = (k: string, v: any) => setA({ ...a, config: { ...cfg, [k]: v } })
  const setEvent = (event: string) => { const ok = Object.keys(meta.actions).find((x) => { const e = meta.actions[x].events; return x === a.action && (e === "*" || e.includes(event)) }); setA({ ...a, event, action: ok || "email", config: ok ? cfg : { to: "notify" } }) }
  const setCond = (i: number, k: string, v: string) => setA({ ...a, conditions: a.conditions.map((c: any, j: number) => (j === i ? { ...c, [k]: v } : c)) })

  async function save(e?: React.FormEvent) {
    e?.preventDefault(); setErr(""); setBusy(true)
    try { item ? await put(`/api/v1/admin/automations/${item._id}`, a) : await post("/api/v1/admin/automations", a); onDone() } catch (x: any) { setErr(x.message) } finally { setBusy(false) }
  }
  async function test() {
    setErr(""); setMsg("")
    try {
      if (!item) return setErr("Save the automation first, then test it.")
      await put(`/api/v1/admin/automations/${item._id}`, a)
      const r = await post(`/api/v1/admin/automations/${item._id}/test`)
      setMsg(`Test worked: ${r.data.message}`)
    } catch (x: any) { setErr(x.message) }
  }

  return (
    <Modal title={item ? "Edit automation" : "New automation"} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-4">
        <div><label className="label" htmlFor="au-name">Name</label><input id="au-name" className="input" required value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} /></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="label" htmlFor="au-event">When this happens</label><select id="au-event" className="input" value={a.event} onChange={(e) => setEvent(e.target.value)}>{Object.entries(meta.events).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label className="label" htmlFor="au-action">Do this</label><select id="au-action" className="input" value={a.action} onChange={(e) => setA({ ...a, action: e.target.value, config: e.target.value === "email" ? { to: "notify" } : e.target.value === "approve" ? { minRating: 4 } : e.target.value === "set_status" ? { status: "contacted" } : {} })}>{actions.map((k) => <option key={k} value={k}>{meta.actions[k].label}</option>)}</select></div>
        </div>

        {!["digest.daily"].includes(a.event) && (
          <div>
            <div className="label">Only if (all must match)</div>
            {a.conditions.map((c: any, i: number) => (
              <div key={i} className="flex gap-2 mb-2 flex-wrap">
                <select className="input max-w-[170px]" aria-label="Field" value={c.field} onChange={(e) => setCond(i, "field", e.target.value)}>{fields.map((f) => <option key={f}>{f}</option>)}</select>
                <select className="input max-w-[150px]" aria-label="Condition" value={c.op} onChange={(e) => setCond(i, "op", e.target.value)}>{meta.ops.map((o) => <option key={o} value={o}>{OP_LABEL[o]}</option>)}</select>
                {!["empty", "not_empty"].includes(c.op) && <input className="input max-w-[220px]" aria-label="Value" value={c.value ?? ""} onChange={(e) => setCond(i, "value", e.target.value)} />}
                <button type="button" className="text-red-700 px-2" aria-label="Remove condition" onClick={() => setA({ ...a, conditions: a.conditions.filter((_: any, j: number) => j !== i) })}>×</button>
              </div>
            ))}
            <button type="button" className="btn btn-ghost" onClick={() => setA({ ...a, conditions: [...a.conditions, { field: fields[0], op: "eq", value: "" }] })}>+ Add condition</button>
            {!a.conditions.length && <span className="text-xs text-slate-500 ml-2">No conditions: runs every time.</span>}
          </div>
        )}

        {a.action === "email" && (
          <div className="space-y-3">
            {!meta.smtp && <p className="text-sm bg-amber-50 border border-amber-200 rounded p-2">Email sending is not set up on the server yet (SMTP in the API settings file). You can still save this; it will start working once SMTP is added.</p>}
            <div><label className="label" htmlFor="au-to">Send to</label><input id="au-to" className="input" value={cfg.to ?? ""} onChange={(e) => setCfg("to", e.target.value)} />
              <p className="text-xs text-slate-500 mt-1"><code>notify</code> = the lead-alert emails in Settings · <code>digest</code> = the daily-summary emails · <code>assigned</code> = the lead&apos;s counsellor · <code>lead</code> = the lead themselves · or type email addresses, comma separated.</p></div>
            <div><label className="label" htmlFor="au-sub">Subject</label><input id="au-sub" className="input" value={cfg.subject ?? ""} onChange={(e) => setCfg("subject", e.target.value)} placeholder="New lead: {{name}} ({{course}})" /></div>
            <div><label className="label" htmlFor="au-body">Message</label><textarea id="au-body" rows={6} className="input" value={cfg.body ?? ""} onChange={(e) => setCfg("body", e.target.value)} placeholder="Leave empty for the standard message. Use {{name}}, {{phone}}, {{course}}, {{college}}, {{city}}, {{source}}…" /></div>
          </div>
        )}
        {a.action === "webhook" && (
          <div className="space-y-3">
            <div><label className="label" htmlFor="au-url">Webhook URL (https)</label><input id="au-url" className="input" value={cfg.url ?? ""} onChange={(e) => setCfg("url", e.target.value)} placeholder="https://hooks.zapier.com/…" /></div>
            <div><label className="label" htmlFor="au-secret">Secret (optional, sent as the X-CollegeDelhi-Secret header)</label><input id="au-secret" className="input" value={cfg.secret ?? ""} onChange={(e) => setCfg("secret", e.target.value)} /></div>
            <p className="text-xs text-slate-500">Use this to push each lead into Google Sheets, a CRM or a WhatsApp provider through Zapier or Make. The lead&apos;s details are sent as JSON.</p>
          </div>
        )}
        {a.action === "assign" && (
          <div><div className="label">Choose from (leave empty for all counsellors)</div>
            <div className="flex gap-3 flex-wrap">{team.filter((t) => t.role === "counsellor").map((t) => (
              <label key={t.id} className="text-sm flex items-center gap-1"><input type="checkbox" checked={(cfg.adminIds || []).includes(t.id)} onChange={(e) => setCfg("adminIds", e.target.checked ? [...(cfg.adminIds || []), t.id] : (cfg.adminIds || []).filter((x: string) => x !== t.id))} />{t.name}</label>
            ))}{!team.some((t) => t.role === "counsellor") && <span className="text-sm text-slate-500">Add counsellors in Team first.</span>}</div>
            <p className="text-xs text-slate-500 mt-1">Each new lead goes to the counsellor with the fewest open leads.</p></div>
        )}
        {a.action === "set_status" && <div><label className="label" htmlFor="au-st">Set status to</label><select id="au-st" className="input max-w-[200px]" value={cfg.status ?? "contacted"} onChange={(e) => setCfg("status", e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>}
        {a.action === "approve" && (
          <div><label className="label" htmlFor="au-min">Approve automatically when the rating is at least</label><input id="au-min" type="number" min={1} max={5} className="input max-w-[100px]" value={cfg.minRating ?? 4} onChange={(e) => setCfg("minRating", Number(e.target.value))} />
            <p className="text-xs text-slate-500 mt-1">Reviews containing a link or email address are never auto-approved. Lower ratings stay in the queue for you.</p></div>
        )}

        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!a.isEnabled} onChange={(e) => setA({ ...a, isEnabled: e.target.checked })} /> Switched on</label>
        <Err msg={err} /><Ok msg={msg} />
        <div className="flex gap-2"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save"}</button>{item && ["email", "webhook"].includes(a.action) && <button type="button" className="btn btn-ghost" onClick={test}>Save &amp; send a test</button>}</div>
      </form>
    </Modal>
  )
}

export default function Automations() {
  const [meta, setMeta] = useState<Meta | null>(null)
  const [list, setList] = useState<any[]>([])
  const [team, setTeam] = useState<any[]>([])
  const [runs, setRuns] = useState<any[]>([])
  const [rp, setRp] = useState(1)
  const [rpages, setRpages] = useState(1)
  const [edit, setEdit] = useState<{ item: any | null } | null>(null)
  const [err, setErr] = useState("")
  const load = useCallback(() => api("/api/v1/admin/automations").then((r) => setList(r.data)).catch((e) => setErr(e.message)), [])
  const loadRuns = useCallback(() => api(`/api/v1/admin/automation-runs?page=${rp}&limit=15`).then((r) => { setRuns(r.data); setRpages(r.totalPages) }).catch(() => {}), [rp])
  useEffect(() => { load(); api("/api/v1/admin/automations/meta").then((r) => setMeta(r.data)).catch((e) => setErr(e.message)); api("/api/v1/admin/team").then((r) => setTeam(r.data)).catch(() => {}) }, [load])
  useEffect(() => { loadRuns() }, [loadRuns])

  const toggle = async (a: any) => { try { await put(`/api/v1/admin/automations/${a._id}`, { isEnabled: !a.isEnabled }); load() } catch (e: any) { setErr(e.message) } }
  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap"><h1 className="text-2xl font-bold">Automations</h1><button className="btn" disabled={!meta} onClick={() => setEdit({ item: null })}>+ New automation</button></div>
      <p className="text-sm text-slate-500 mb-4 max-w-3xl">Rules that run by themselves: email you when a lead arrives, hand each lead to the least busy counsellor, remind you of follow-ups, send a morning summary, or push leads to Google Sheets. The starter ones are switched off until email is set up.</p>
      {meta && !meta.smtp && <div className="card p-3 mb-4 text-sm bg-amber-50 border-amber-300">Email sending is not set up on the server (add SMTP details to the API settings file). Email automations will log a failure until then; assignment, status and webhook automations work already.</div>}
      <Err msg={err} />
      <div className="card overflow-x-auto mb-8">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">{["On", "Name", "When", "Does", "Runs", "Last run", ""].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a._id} className="border-b border-[var(--line)] last:border-0">
                <td className="p-3"><input type="checkbox" aria-label={`Switch ${a.name} on or off`} checked={a.isEnabled} onChange={() => toggle(a)} /></td>
                <td className="p-3 font-medium">{a.name}</td><td className="p-3">{meta?.events[a.event] || a.event}</td><td className="p-3">{meta?.actions[a.action]?.label.split(" (")[0] || a.action}</td>
                <td className="p-3">{a.runCount}</td><td className="p-3 whitespace-nowrap">{fmtDate(a.lastRunAt)}</td>
                <td className="p-3 text-right whitespace-nowrap"><button className="text-[var(--brand)] font-medium mr-3" onClick={() => setEdit({ item: a })}>Edit</button><button className="text-red-700" onClick={async () => { if (confirm(`Delete "${a.name}"?`)) { try { await del(`/api/v1/admin/automations/${a._id}`); load() } catch (e: any) { setErr(e.message) } } }}>Delete</button></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No automations yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <h2 className="text-lg font-bold mb-2">Recent runs</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">{["When", "Automation", "Result", "Details"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {runs.map((r) => <tr key={r.id} className="border-b border-[var(--line)] last:border-0"><td className="p-3 whitespace-nowrap">{fmtDate(r.at)}</td><td className="p-3">{r.automation}</td><td className="p-3"><Badge tone={r.ok ? "green" : "red"}>{r.ok ? "ok" : "failed"}</Badge></td><td className="p-3 break-words">{r.message}</td></tr>)}
            {!runs.length && <tr><td colSpan={4} className="p-6 text-center text-slate-500">Nothing has run yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={rp} pages={rpages} setPage={setRp} />
      {edit && meta && <Editor meta={meta} item={edit.item} team={team} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load(); loadRuns() }} />}
    </div>
  )
}
