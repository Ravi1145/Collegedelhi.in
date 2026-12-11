"use client"
import { useEffect, useState } from "react"
import { api, post, put } from "@/admin/lib/api"
import { Err, Ok, Spinner } from "@/admin/components/ui"

type Def = { group: string; key: string; label: string; type: "text" | "textarea" | "bool"; public: boolean; hint?: string }

export default function Settings() {
  const [defs, setDefs] = useState<Def[]>([])
  const [vals, setVals] = useState<Record<string, any>>({})
  const [smtp, setSmtp] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const [msg, setMsg] = useState("")
  const [to, setTo] = useState("")

  useEffect(() => { api("/api/v1/admin/settings").then((r) => { setDefs(r.data.defs); setVals(r.data.values); setSmtp(r.data.smtp); setLoaded(true) }).catch((e) => setErr(e.message)) }, [])
  if (!loaded) return err ? <Err msg={err} /> : <Spinner />
  const groups = [...new Set(defs.map((d) => d.group))]

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true)
    try { const r = await put("/api/v1/admin/settings", { values: vals }); setMsg(`Saved (${r.data.saved} settings)`) } catch (x: any) { setErr(x.message) } finally { setBusy(false) }
  }
  async function testMail() { setErr(""); setMsg(""); try { await post("/api/v1/admin/settings/test-email", { to }); setMsg(`Test email sent to ${to}`) } catch (x: any) { setErr(x.message) } }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">Settings</h1>
      <p className="text-sm text-slate-500 mb-4">Contact details, announcement bar, tracking and alert emails. Settings marked <b>public</b> are sent to the website; the rest stay private.</p>
      <form onSubmit={save} className="space-y-5">
        {groups.map((g) => (
          <section key={g} className="card p-5">
            <h2 className="font-semibold mb-3">{g}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {defs.filter((d) => d.group === g).map((d) => (
                <div key={d.key} className={d.type === "textarea" ? "sm:col-span-2" : ""}>
                  <label className="label" htmlFor={`s-${d.key}`}>{d.label} {d.public ? <span className="font-normal">· public</span> : <span className="font-normal">· private</span>}</label>
                  {d.type === "bool" ? <input id={`s-${d.key}`} type="checkbox" checked={!!vals[d.key]} onChange={(e) => setVals({ ...vals, [d.key]: e.target.checked })} />
                    : d.type === "textarea" ? <textarea id={`s-${d.key}`} rows={3} className="input" value={vals[d.key] ?? ""} onChange={(e) => setVals({ ...vals, [d.key]: e.target.value })} />
                    : <input id={`s-${d.key}`} className="input" value={vals[d.key] ?? ""} onChange={(e) => setVals({ ...vals, [d.key]: e.target.value })} />}
                  {d.hint && <p className="text-xs text-slate-500 mt-1">{d.hint}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <Err msg={err} /><Ok msg={msg} />
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
      </form>

      <section className="card p-5 mt-6">
        <h2 className="font-semibold mb-1">Email sending</h2>
        <p className="text-sm mb-3">{smtp ? "SMTP is set up on the server." : "SMTP is not set up. Add SMTP_HOST, SMTP_USER and SMTP_PASS to the API settings file (Hostinger email works: smtp.hostinger.com, port 465), then restart the API."}</p>
        <div className="flex gap-2 flex-wrap"><input className="input max-w-xs" type="email" placeholder="your@email.com" aria-label="Send a test email to" value={to} onChange={(e) => setTo(e.target.value)} /><button type="button" className="btn btn-ghost" disabled={!to} onClick={testMail}>Send test email</button></div>
      </section>
      <section className="card p-5 mt-6">
        <h2 className="font-semibold mb-1">Backup</h2>
        <p className="text-sm mb-3">Download everything (content, leads, settings, automations; not passwords) as one file. Do this regularly and keep it somewhere safe.</p>
        <a className="btn btn-ghost inline-block" href="/api/v1/admin/backup.json">Download backup</a>
      </section>
    </div>
  )
}
