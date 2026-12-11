"use client"
import { useCallback, useEffect, useState } from "react"
import { api, fmtDate, patch, post } from "@/admin/lib/api"
import { Badge, Err, Modal, Ok } from "@/admin/components/ui"
import { useMe } from "@/admin/components/Shell"

const ROLES = [["super_admin", "Super admin: everything"], ["editor", "Editor: content, images, reviews"], ["counsellor", "Counsellor: leads only"]]

function MyPassword() {
  const [f, setF] = useState({ current: "", next: "" })
  const [err, setErr] = useState("")
  const [msg, setMsg] = useState("")
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("")
    try { await post("/api/v1/auth/password", f); setMsg("Password changed. Other devices were signed out."); setF({ current: "", next: "" }) } catch (x: any) { setErr(x.message) }
  }
  return (
    <section className="card p-5 mb-8 max-w-xl">
      <h2 className="font-semibold mb-3">Change my password</h2>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        <div><label className="label" htmlFor="pw-cur">Current password</label><input id="pw-cur" type="password" autoComplete="current-password" required className="input" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></div>
        <div><label className="label" htmlFor="pw-new">New password (10+ characters)</label><input id="pw-new" type="password" autoComplete="new-password" required minLength={10} className="input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></div>
        <div className="sm:col-span-2"><Err msg={err} /><Ok msg={msg} /><button className="btn">Change password</button></div>
      </form>
    </section>
  )
}

function UserForm({ user, onClose, onDone }: { user: any | null; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState<any>(user ? { name: user.name, role: user.role, isActive: user.isActive, password: "" } : { email: "", name: "", role: "counsellor", password: "" })
  const [err, setErr] = useState("")
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("")
    try {
      if (user) { const b: any = { name: f.name, role: f.role, isActive: f.isActive }; if (f.password) b.password = f.password; await patch(`/api/v1/admin/users/${user.id}`, b) }
      else await post("/api/v1/admin/users", f)
      onDone()
    } catch (x: any) { setErr(x.message) }
  }
  return (
    <Modal title={user ? `Edit ${user.name || user.email}` : "Add a team member"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {!user && <div><label className="label" htmlFor="u-email">Email</label><input id="u-email" type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>}
        <div><label className="label" htmlFor="u-name">Name</label><input id="u-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="u-role">Role</label><select id="u-role" className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="u-pw">{user ? "Set a new password (leave empty to keep)" : "Password (10+ characters)"}</label><input id="u-pw" type="password" autoComplete="new-password" minLength={user ? undefined : 10} required={!user} className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <p className="text-xs text-slate-500 mt-1">Share it with them privately. Changing it signs them out everywhere.</p></div>
        {user && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Can sign in</label>}
        <Err msg={err} /><button className="btn">{user ? "Save" : "Add"}</button>
      </form>
    </Modal>
  )
}

export default function Team() {
  const me = useMe()
  const [users, setUsers] = useState<any[]>([])
  const [edit, setEdit] = useState<{ user: any | null } | null>(null)
  const [err, setErr] = useState("")
  const load = useCallback(() => api("/api/v1/admin/users").then((r) => setUsers(r.data)).catch((e) => setErr(e.message)), [])
  useEffect(() => { if (me?.role === "super_admin") load() }, [load, me])
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Team &amp; account</h1>
      <MyPassword />
      {me?.role === "super_admin" && (
        <>
          <div className="flex items-center justify-between mb-3"><h2 className="text-lg font-bold">People who can sign in</h2><button className="btn" onClick={() => setEdit({ user: null })}>+ Add member</button></div>
          <Err msg={err} />
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b border-[var(--line)]">{["Name", "Email", "Role", "Last sign-in", "Status", ""].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--line)] last:border-0">
                    <td className="p-3 font-medium">{u.name || "—"}</td><td className="p-3">{u.email}</td><td className="p-3 capitalize">{u.role.replace("_", " ")}</td><td className="p-3 whitespace-nowrap">{fmtDate(u.lastLoginAt)}</td>
                    <td className="p-3"><Badge tone={u.isActive ? "green" : "slate"}>{u.isActive ? "active" : "blocked"}</Badge></td>
                    <td className="p-3 text-right"><button className="text-[var(--brand)] font-medium" onClick={() => setEdit({ user: u })}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {edit && <UserForm user={edit.user} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load() }} />}
    </div>
  )
}
