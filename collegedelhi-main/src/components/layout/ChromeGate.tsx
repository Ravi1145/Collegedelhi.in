"use client"
import { usePathname } from "next/navigation"

// The public site's header/footer/widgets are not shown inside the admin panel (/admin/...).
export default function ChromeGate({ before, after, children }: { before: React.ReactNode; after: React.ReactNode; children: React.ReactNode }) {
  const admin = (usePathname() || "").startsWith("/admin")
  if (admin) return <>{children}</>
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-700 text-white px-4 py-2 rounded z-50 font-semibold text-sm">
        Skip to main content
      </a>
      {before}
      <main id="main-content" className="flex-1 pt-[calc(3.5rem+var(--leadbar-h,0px))] lg:pt-[calc(6rem+var(--leadbar-h,0px))]">
        {children}
      </main>
      {after}
    </>
  )
}
