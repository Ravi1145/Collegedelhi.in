"use client"
import { useState } from "react"

const EXAMS = ["CAT", "XAT", "CMAT", "MAT", "GMAT", "NMAT", "SNAP", "Not taken yet"]
const BANDS = ["Below 70", "70 to 80", "80 to 90", "90 to 95", "95 to 99", "Above 99", "Score not out yet"]
const EXPERIENCE = ["Fresher", "Under 2 years", "2 to 5 years", "Over 5 years"]
const SPECS = ["Marketing", "Finance", "HR", "Business analytics", "Operations", "IT", "International business", "Not decided"]

type Props = { source?: "lead_magnet" | "cutoff_page" | "exam_page"; heading?: string; subtext?: string; button?: string }

export default function MbaLeadForm({
  source = "lead_magnet",
  heading = "Get a free MBA shortlist for your score",
  subtext = "Tell us your exam and score band. A counsellor will share the schools that fit and the cutoffs each school has published.",
  button = "Get my free shortlist",
}: Props) {
  const [f, setF] = useState({ name: "", phone: "", email: "", exam: "CAT", band: "Score not out yet", exp: "Fresher", spec: "Not decided", consent: false })
  const [state, setState] = useState<"idle" | "busy" | "done">("idle")
  const [err, setErr] = useState("")
  const set = (k: string, v: string | boolean) => setF((p) => ({ ...p, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr("")
    const phone = f.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "")
    if (f.name.trim().length < 2) return setErr("Please enter your name.")
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr("Enter a valid 10-digit mobile number.")
    if (!f.consent) return setErr("Please tick the box so we can call you.")
    setState("busy")
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: f.name.trim(), phone, email: f.email.trim(), stream: "MBA", course_interest: f.spec,
          exam_type: f.exam, exam_score: f.band, career_goal: `Experience: ${f.exp}`,
          source, page_url: typeof window !== "undefined" ? window.location.href : "",
          preferred_contact: "call",
        }),
      })
      if (!r.ok) {
        const j = await r.json().catch(() => ({}))
        throw new Error(j?.errors?.[0]?.message || j?.message || "Could not submit. Please try again.")
      }
      setState("done")
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not submit. Please try again.")
      setState("idle")
    }
  }

  if (state === "done")
    return (
      <div role="status" className="rounded-2xl bg-green-50 border border-green-200 p-6 text-center">
        <p className="font-bold text-green-900 mb-1">Thank you. We have your details.</p>
        <p className="text-sm text-green-800">A counsellor will call you with schools that fit your profile.</p>
      </div>
    )

  const sel = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
  return (
    <form onSubmit={submit} className="rounded-2xl bg-white border border-gray-100 shadow-lg p-5 sm:p-6" noValidate>
      <h2 className="text-lg font-extrabold text-gray-900 mb-1">{heading}</h2>
      <p className="text-xs text-gray-600 mb-4">{subtext}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><label htmlFor={`${source}-n`} className="block text-xs font-semibold text-gray-600 mb-1">Name</label>
          <input id={`${source}-n`} className={sel} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label htmlFor={`${source}-p`} className="block text-xs font-semibold text-gray-600 mb-1">Mobile number</label>
          <input id={`${source}-p`} className={sel} inputMode="numeric" autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit number" /></div>
        <div><label htmlFor={`${source}-e`} className="block text-xs font-semibold text-gray-600 mb-1">Email (optional)</label>
          <input id={`${source}-e`} type="email" className={sel} autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div><label htmlFor={`${source}-x`} className="block text-xs font-semibold text-gray-600 mb-1">Exam</label>
          <select id={`${source}-x`} className={sel} value={f.exam} onChange={(e) => set("exam", e.target.value)}>{EXAMS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><label htmlFor={`${source}-b`} className="block text-xs font-semibold text-gray-600 mb-1">Percentile band</label>
          <select id={`${source}-b`} className={sel} value={f.band} onChange={(e) => set("band", e.target.value)}>{BANDS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><label htmlFor={`${source}-w`} className="block text-xs font-semibold text-gray-600 mb-1">Work experience</label>
          <select id={`${source}-w`} className={sel} value={f.exp} onChange={(e) => set("exp", e.target.value)}>{EXPERIENCE.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor={`${source}-s`} className="block text-xs font-semibold text-gray-600 mb-1">Specialisation interest</label>
          <select id={`${source}-s`} className={sel} value={f.spec} onChange={(e) => set("spec", e.target.value)}>{SPECS.map((o) => <option key={o}>{o}</option>)}</select></div>
      </div>
      <label className="flex items-start gap-2 mt-4 text-xs text-gray-600">
        <input type="checkbox" className="mt-0.5" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} />
        <span>I agree to be contacted by CollegeDelhi about MBA admissions. See the <a href="/privacy" className="underline">privacy policy</a>.</span>
      </label>
      {err && <p role="alert" className="text-sm text-red-700 mt-3">{err}</p>}
      <button disabled={state === "busy"} className="mt-4 w-full bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold rounded-xl py-3 text-sm">
        {state === "busy" ? "Sending…" : button}
      </button>
    </form>
  )
}
