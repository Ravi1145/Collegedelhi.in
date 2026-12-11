"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { post } from "@/admin/lib/api"

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setErr("")
    try { await post("/api/v1/auth/login", { email, password }); router.replace("/admin") }
    catch (x: any) { setErr(x.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold">CollegeDelhi Admin</h1>
          <p className="text-sm text-slate-500">Sign in to manage the site.</p>
        </div>
        <div><label className="label" htmlFor="e">Email</label><input id="e" className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  )
}
