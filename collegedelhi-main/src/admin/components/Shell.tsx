"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createContext, useContext, useEffect, useState } from "react"
import { api, post, type Me } from "@/admin/lib/api"

const MeCtx = createContext<Me | null>(null)
export const useMe = () => useContext(MeCtx)

type Item = { href: string; label: string; roles: string[] }
const ALL = ["super_admin", "editor", "counsellor"], CONTENT = ["super_admin", "editor"], LEADS = ["super_admin", "counsellor"], SUPER = ["super_admin"]
const GROUPS: { title: string; items: Item[] }[] = [
  { title: "", items: [{ href: "/admin", label: "Dashboard", roles: ALL }] },
  { title: "Leads", items: [{ href: "/admin/leads", label: "Leads", roles: LEADS }, { href: "/admin/automations", label: "Automations", roles: SUPER }] },
  { title: "Content", items: [
    { href: "/admin/c/colleges", label: "Colleges", roles: CONTENT }, { href: "/admin/c/courses", label: "Courses", roles: CONTENT }, { href: "/admin/c/exams", label: "Exams", roles: CONTENT },
    { href: "/admin/c/blogs", label: "Blogs", roles: CONTENT }, { href: "/admin/c/listing-pages", label: "Listing pages", roles: CONTENT }, { href: "/admin/moderation", label: "Reviews & Q&A", roles: CONTENT } ] },
  { title: "Website", items: [
    { href: "/admin/c/blocks", label: "Site sections", roles: CONTENT }, { href: "/admin/media", label: "Images", roles: CONTENT }, { href: "/admin/c/redirects", label: "Redirects", roles: CONTENT },
    { href: "/admin/c/page-seo", label: "Page SEO", roles: CONTENT }, { href: "/admin/seo", label: "SEO plan", roles: SUPER } ] },
  { title: "Admin", items: [{ href: "/admin/settings", label: "Settings", roles: SUPER }, { href: "/admin/team", label: "Team & account", roles: ALL }, { href: "/admin/activity", label: "Activity", roles: SUPER }] },
]

export default function Shell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null)
  const path = usePathname()
  const router = useRouter()

  useEffect(() => {
    api<{ data: Me }>("/api/v1/auth/whoami").then((r) => setMe(r.data)).catch(() => router.replace("/admin/login"))
  }, [router])

  const [expired, setExpired] = useState(false)
  const [signInError, setSignInError] = useState("")
  useEffect(() => {
    const show = () => setExpired(true)
    window.addEventListener("cd-signed-out", show)
    return () => window.removeEventListener("cd-signed-out", show)
  }, [])
  const signIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await post("/api/v1/auth/login", { email: form.get("email"), password: form.get("password") })
      setExpired(false); setSignInError("")
    } catch (err) { setSignInError(err instanceof Error ? err.message : "Sign in failed") }
  }

  if (!me) return <div className="p-10 text-sm text-slate-500">Loading…</div>

  return (
    <MeCtx.Provider value={me}>
      {expired && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-label="Sign in again">
          <form onSubmit={signIn} className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl space-y-3">
            <h2 className="font-bold text-lg">Please sign in again</h2>
            <p className="text-sm text-slate-500">Your session ended. What you typed is still here; sign in, then save.</p>
            <input name="email" type="email" required defaultValue={me.email} aria-label="Email" className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm" />
            <input name="password" type="password" required autoFocus aria-label="Password" placeholder="Password" className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm" />
            {signInError && <p className="text-sm text-red-600">{signInError}</p>}
            <button className="w-full rounded-lg bg-[var(--brand)] px-3 py-2 text-sm font-semibold text-white">Sign in</button>
          </form>
        </div>
      )}
      <div className="min-h-screen md:flex">
        <aside className="md:w-60 md:min-h-screen bg-white border-b md:border-b-0 md:border-r border-[var(--line)] p-4">
          <div className="font-bold text-lg text-[var(--brand)] mb-4">CollegeDelhi Admin</div>
          <nav className="flex md:flex-col gap-1 overflow-x-auto" aria-label="Main">
            {GROUPS.map((g) => {
              const items = g.items.filter((n) => n.roles.includes(me.role))
              if (!items.length) return null
              return (
                <div key={g.title || "top"} className="flex md:flex-col gap-1">
                  {g.title && <div className="hidden md:block text-[11px] uppercase tracking-wide text-slate-400 mt-3 mb-1 px-3">{g.title}</div>}
                  {items.map((n) => {
                    const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href)
                    return <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap ${active ? "bg-indigo-50 text-[var(--brand)] font-semibold" : "text-slate-600 hover:bg-slate-50"}`}>{n.label}</Link>
                  })}
                </div>
              )
            })}
          </nav>
          <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs text-slate-500 hidden md:block">
            <div className="font-medium text-slate-700 truncate">{me.name || me.email}</div>
            <div className="mb-2 capitalize">{me.role.replace("_", " ")}</div>
            <button className="underline" onClick={async () => { await post("/api/v1/auth/logout").catch(() => {}); router.replace("/admin/login") }}>Sign out</button>
          </div>
        </aside>
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full min-w-0">{children}</main>
      </div>
    </MeCtx.Provider>
  )
}
