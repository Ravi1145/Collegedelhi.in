"use client"
import { useEffect, useRef, useState } from "react"

/**
 * Sidebar pinned directly below the fixed site header.
 *
 * The rail is taller than the room under the header (~1584px of cards vs
 * ~775px on a college page), so it cannot all be on screen at once. It stays
 * pinned at the header offset regardless: a card can only be clipped when the
 * rail sits higher than the header, so pinning it there and nowhere else makes
 * a cut heading impossible. Cards past the fold are read by scrolling before
 * the rail pins.
 *
 * The offset is measured from the live header rather than hardcoded per page:
 * the desktop header is 96px (h-14 top bar + h-10 nav) and grows by
 * --leadbar-h whenever the LeadBar is on screen, so the 80px each call site
 * used to pass sat behind the navbar on its own.
 *
 * Below lg (1024px) stickiness is off and the aside flows under the main content.
 */
export default function StickyAside({
  children,
  topOffset,
  bottomOffset = 16,
  className = "",
}: {
  children: React.ReactNode
  /** Override the measured header offset. Leave unset to measure it live. */
  topOffset?: number
  bottomOffset?: number
  className?: string
}) {
  const ref = useRef<HTMLElement | null>(null)
  // Current sticky `top`, written straight to the node — a state update per
  // scroll event would re-render the whole sidebar on every frame.
  const topRef = useRef(0)
  const [isDesktop, setIsDesktop] = useState<boolean>(false)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)")
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!isDesktop) {
      // Resizing down from desktop must drop the inline pin, or the rail stays
      // stuck on mobile.
      el.style.position = ""
      el.style.top = ""
      return
    }

    /** Where the fixed header ends, plus a small breathing gap. */
    const headerOffset = () => {
      if (topOffset != null) return topOffset
      const header = document.querySelector("header")
      // The header is fixed at top:var(--leadbar-h), so its own bottom edge in
      // viewport coordinates already accounts for the LeadBar stacked above it.
      const bottom = header?.getBoundingClientRect().bottom ?? 96
      return Math.round(Math.max(0, bottom)) + 12
    }

    // Start pinned under the header. Seeding before the listeners attach means
    // the first scroll's delta is applied rather than swallowed by set-up.
    el.style.position = "sticky"
    topRef.current = headerOffset()
    el.style.top = `${topRef.current}px`

    const apply = () => {
      // Always pin directly under the header — never above it. This is the one
      // rule that matters: a card can only be clipped when the rail is pinned
      // higher than the header, so that state simply never happens.
      const top = headerOffset()
      if (topRef.current !== top) {
        topRef.current = top
        el.style.top = `${top}px`
      }
    }

    window.addEventListener("scroll", apply, { passive: true })
    window.addEventListener("resize", apply)
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    // The rail's cards and blog thumbnails arrive from fetches after mount.
    // ResizeObserver normally catches that; re-checking a few times costs
    // nothing and closes the gap if it is late.
    const timers = [300, 1200, 2500].map(ms => window.setTimeout(apply, ms))
    return () => {
      window.removeEventListener("scroll", apply)
      window.removeEventListener("resize", apply)
      ro.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [topOffset, bottomOffset, isDesktop])

  return (
    <aside ref={ref} style={{ alignSelf: "start" }} className={className}>
      {children}
    </aside>
  )
}
