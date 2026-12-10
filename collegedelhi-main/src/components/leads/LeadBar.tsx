"use client"

import { useState, useEffect, useRef } from "react"
import { X } from "lucide-react"

// Sits above the fixed header without covering it: publishes its height as --leadbar-h,
// which the header's `top` and the page's top padding both read (see Header.tsx, layout.tsx).
function setBarHeight(px: number) {
  document.documentElement.style.setProperty("--leadbar-h", `${px}px`)
}

export default function LeadBar() {
  const [dismissed, setDismissed] = useState(true) // start hidden to avoid SSR flash
  const [phone, setPhone] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wasDismissed = localStorage.getItem("lead_bar_dismissed") === "true"
    if (!wasDismissed) setDismissed(false)
  }, [])

  // Keep --leadbar-h in sync with the rendered height (it wraps on narrow screens)
  useEffect(() => {
    if (dismissed || !barRef.current) { setBarHeight(0); return }
    const el = barRef.current
    const update = () => setBarHeight(Math.round(el.getBoundingClientRect().height))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => { ro.disconnect(); setBarHeight(0) }
  }, [dismissed, submitted])

  const dismiss = () => {
    setDismissed(true)
    localStorage.setItem("lead_bar_dismissed", "true")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number")
      return
    }
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams(window.location.search)
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          source: "lead_bar",
          page_url: window.location.href,
          utm_source: params.get("utm_source") || "organic",
          utm_medium: params.get("utm_medium") || "none",
          utm_campaign: params.get("utm_campaign") || "none",
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) throw new Error("save failed")
      setSubmitted(true)
      setTimeout(dismiss, 6000)
    } catch {
      setError("Couldn't save your number. Try again.")
    } finally {
      setLoading(false)
    }
  }

  if (dismissed) return null

  return (
    <div
      ref={barRef}
      className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-[#0A1628] to-[#1a56db] text-white text-sm shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex items-center gap-3 flex-wrap sm:flex-nowrap">

        <p className="font-semibold text-white/90 shrink-0 text-xs sm:text-sm">
          Planning your 2027 admission? Get a free Delhi college shortlist
        </p>

        {submitted ? (
          <p className="text-green-300 font-semibold text-xs flex-1 text-center sm:text-right">
            Thanks. A counsellor will contact you shortly.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex items-center gap-2 flex-1 justify-end flex-wrap">
            <label className="flex items-center gap-1 text-[10px] text-white/70 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="accent-red-400 w-3 h-3"
              />
              <span>
                Agree{" "}
                <a href="/terms" className="underline hover:text-white">T&amp;C</a>
              </span>
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); setError("") }}
              placeholder="Mobile number"
              aria-label="Mobile number"
              className="w-36 sm:w-44 px-3 py-1 rounded-lg text-gray-900 text-xs placeholder-gray-500 outline-none focus:ring-2 focus:ring-red-400 bg-white"
              maxLength={10}
            />
            <button
              type="submit"
              disabled={loading || phone.length !== 10 || !agreedToTerms}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors shrink-0"
            >
              {loading ? "Sending…" : "Get shortlist"}
            </button>
            {error && <span role="alert" className="text-red-200 text-[11px] w-full text-right sm:w-auto">{error}</span>}
          </form>
        )}

        <button
          onClick={dismiss}
          className="text-white/60 hover:text-white p-1 shrink-0"
          aria-label="Dismiss announcement"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
