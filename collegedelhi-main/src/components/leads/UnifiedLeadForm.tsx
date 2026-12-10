"use client"
/**
 * UnifiedLeadForm — single compact lead form used across the site.
 *
 * Two render modes:
 *   1. <UnifiedLeadForm mode="inline" ... />   →  rendered inline within a page
 *   2. <UnifiedLeadForm mode="modal" open onClose={...} ... />  →  modal dialog
 *
 * Fields: name, phone, email, stream, interestedCollege + T&C checkbox.
 *
 * If `collegeName` / `collegeSlug` props are passed (e.g. from a college detail
 * page) they are submitted with the lead so the admin can see which college
 * the lead was generated against.
 *
 * Returning visitors get a *compact* version — phone + course only. Someone
 * counts as returning when
 * an earlier submission in this browser left a `cd_lead` cookie behind. Their
 * name/email come from that identity and the college comes from the page, so
 * there is nothing left to re-type.
 */
import { useEffect, useId, useState } from "react"
import { GraduationCap, Phone, Mail, User, BookOpen, X, Loader2, Check, Sparkles, ChevronDown } from "lucide-react"
import { getLeadIdentity, saveLeadIdentity, hasKnownPhone, type LeadIdentity } from "@/lib/leadIdentity"
import { CollegeRow, KnownPhoneRow } from "./KnownDetails"

// Source names Delhi's /api/leads accepts (see leadSchema). Anything else falls back by render mode.
const VALID_SOURCES = [
  "enquiry_form", "college_page", "exit_popup", "counselling", "inline_form", "counselling_page",
  "popup_form", "blog_page", "exam_page", "stream_page", "city_page", "footer_form",
] as const
type LeadSource = (typeof VALID_SOURCES)[number]

const STREAMS = ["Engineering", "MBA", "Medical", "Management", "Law", "Architecture", "Design", "Commerce", "Arts & Science", "Pharmacy", "Other"]

interface BaseProps {
  /** Pre-fill the "interested college" field; submitted as `college` to the backend */
  collegeName?: string
  /** Source slug — sent as `source: "<sourceTag>:<collegeSlug or page>"` */
  collegeSlug?: string
  /** Custom source tag for analytics, e.g. "enquiry", "counselling", "exit_popup", "courses_page" */
  sourceTag?: string
  /** Courses offered by this college — used as the course dropdown for returning visitors */
  courses?: string[]
  /** Header title shown in the gradient bar */
  title?: string
  /** Sub-title shown below the title */
  subtitle?: string
  /** Submit button label (default: "Submit Enquiry →") */
  submitLabel?: string
  /** Called after a successful submission */
  onSuccess?: () => void
}

type Props =
  | (BaseProps & { mode?: "inline" })
  | (BaseProps & { mode: "modal"; open: boolean; onClose: () => void })

export default function UnifiedLeadForm(props: Props) {
  const { collegeName, collegeSlug, sourceTag, courses, title, subtitle, submitLabel, onSuccess } = props
  const isModal = props.mode === "modal"
  const modalOpen = isModal ? (props as { open: boolean }).open : true
  const modalOnClose = isModal ? (props as { onClose: () => void }).onClose : () => {}

  // This form can render more than once on a page (an inline copy plus the
  // exit-intent modal), so field ids have to be unique per instance.
  const uid = useId()

  // The cookie can only be read in the browser, so the first paint is always
  // the full form and it collapses to compact after hydration. Rendering the
  // compact form on the server would mismatch.
  const [cookieIdentity, setCookieIdentity] = useState<LeadIdentity | null>(null)
  useEffect(() => { setCookieIdentity(getLeadIdentity()) }, [])

  // Delhi has no student login: the identity cookie from an earlier submission is all there is.
  const identity: LeadIdentity | null = cookieIdentity
  const compact = !!identity

  // With a number already on file the phone input disappears too — until the
  // visitor taps "Change" because it is wrong.
  const [editPhone, setEditPhone] = useState(false)
  const phoneOnFile = compact && hasKnownPhone(identity) && !editPhone

  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({
    name: "", phone: "", email: "", stream: "", course: "", interestedCollege: collegeName ?? "",
  })
  const [agreed, setAgreed] = useState(false)

  // Pull the known name/phone/email in once the identity resolves. Only fills
  // blanks so anything the visitor has already typed is never overwritten.
  useEffect(() => {
    if (!identity) return
    setForm(f => ({
      ...f,
      name:  f.name  || identity.name  || "",
      phone: f.phone || identity.phone || "",
      email: f.email || identity.email || "",
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity?.name, identity?.phone, identity?.email])

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!isModal) return
    if (modalOpen) document.body.style.overflow = "hidden"
    else document.body.style.overflow = ""
    return () => { document.body.style.overflow = "" }
  }, [isModal, modalOpen])

  // If collegeName prop changes (e.g. parent re-renders with a new college), sync the field
  useEffect(() => {
    if (collegeName && !form.interestedCollege) {
      setForm(f => ({ ...f, interestedCollege: collegeName }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collegeName])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) return
    // Compact mode skips the checkbox — consent was given on the first
    // submission (or at registration) and is carried by the identity.
    if (!compact && !agreed) { alert("Please agree to the Terms & Conditions"); return }
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ""))) {
      alert("Please enter a valid 10-digit Indian mobile number"); return
    }
    setSubmitting(true)
    try {
      const collegeForBackend = collegeName || form.interestedCollege.trim() || undefined
      const sp = new URLSearchParams(window.location.search)
      const source: LeadSource = (VALID_SOURCES as readonly string[]).includes(sourceTag ?? "")
        ? (sourceTag as LeadSource)
        : (collegeSlug ? "college_page" : isModal ? "popup_form" : "inline_form")
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.replace(/\s/g, ""),
          email: form.email.trim() || undefined,
          stream: form.stream || identity?.stream || undefined,
          course_interest: form.course || undefined,
          college_interest: collegeForBackend,
          college_slug: collegeSlug || undefined,
          source,
          page_url: window.location.href,
          message: collegeForBackend
            ? `Interested in ${collegeForBackend}`
            : `Lead from ${sourceTag ?? "site"}`,
          utm_source: sp.get("utm_source") || undefined,
          utm_medium: sp.get("utm_medium") || undefined,
          utm_campaign: sp.get("utm_campaign") || undefined,
          utm_content: sp.get("utm_content") || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) throw new Error(data.message || "Submission failed")
      // Remember them so every later form on the site renders compact.
      saveLeadIdentity({
        name: form.name.trim(),
        phone: form.phone.replace(/\s/g, ""),
        email: form.email.trim() || undefined,
        stream: form.stream || identity?.stream || undefined,
      })
      setDone(true)
      onSuccess?.()
      if (isModal) setTimeout(() => modalOnClose(), 1500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again."
      alert(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (isModal && !modalOpen) return null

  const headerTitle = title || (collegeName ? `Get details about ${collegeName}` : "Get Free Counselling")
  const headerSubtitle = compact
    ? `Welcome back${identity?.name ? `, ${identity.name.split(" ")[0]}` : ""}! ${phoneOnFile ? "Just pick your course — we have the rest." : "Just confirm your number and course."}`
    : (subtitle || "Share your details and our admission expert will guide you for FREE. Takes 30 seconds.")

  // On a college page the dropdown offers that college's own courses; anywhere
  // else there is nothing college-specific to list, so fall back to streams.
  const courseOptions = courses?.length ? courses : STREAMS
  const courseIsStream = !courses?.length

  const card = (
    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative">
      {isModal && !done && (
        <button onClick={modalOnClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors">
          <X size={16} />
        </button>
      )}

      {done ? (
        <div className="p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4 animate-bounce-once">
            <Check size={32} className="text-green-600" />
          </div>
          <h2 className="text-xl font-extrabold text-gray-900 mb-1">Thank You! 🎉</h2>
          <p className="text-sm text-gray-600">Our counsellor will reach out to you shortly.</p>
        </div>
      ) : (
        <>
          {/* Header — gradient */}
          <div className="bg-gradient-to-br from-[#0A1628] via-[#0D1F3C] to-[#1E3A5F] px-5 sm:px-6 py-5 sm:py-6 text-white relative">
            <div className="absolute right-3 top-3 opacity-10"><Sparkles size={80} /></div>
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase bg-orange-500 text-white px-2.5 py-1 rounded-full mb-3">
                <GraduationCap size={11} /> Get Free Counselling
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold leading-tight mb-1">{headerTitle}</h2>
              <p className="text-xs sm:text-sm text-blue-200/80">{headerSubtitle}</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="p-5 sm:p-6 space-y-3">
            {compact ? (
              <div className="grid grid-cols-1 gap-3">
                {collegeName && <CollegeRow collegeName={collegeName} />}
                {phoneOnFile ? (
                  <KnownPhoneRow phone={form.phone} onChange={() => setEditPhone(true)} />
                ) : (
                  <Field icon={Phone} id={`${uid}-phone`} label="WhatsApp number"
                    placeholder="WhatsApp Number *" value={form.phone}
                    onChange={v => setForm({ ...form, phone: v.replace(/\D/g, "").slice(0, 10) })}
                    type="tel" required inputMode="tel" autoFocus />
                )}
                <SelectField icon={GraduationCap} id={`${uid}-course`}
                  label={courseIsStream ? "Stream" : "Course"}
                  value={courseIsStream ? form.stream : form.course}
                  onChange={v => setForm(f => courseIsStream ? { ...f, stream: v } : { ...f, course: v })}
                  placeholder={courseIsStream ? "Select Stream" : "Select Course"}
                  options={courseOptions} />
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-3">
              <Field icon={User} id={`${uid}-name`} label="Full name"
                placeholder="Your Full Name *" value={form.name}
                onChange={v => setForm({ ...form, name: v })} required autoFocus />
              <Field icon={Phone} id={`${uid}-phone`} label="WhatsApp number"
                placeholder="WhatsApp Number *" value={form.phone}
                onChange={v => setForm({ ...form, phone: v.replace(/\D/g, "").slice(0, 10) })}
                type="tel" required inputMode="tel" />
              <Field icon={Mail} id={`${uid}-email`} label="Email address"
                placeholder="Email (optional)" value={form.email}
                onChange={v => setForm({ ...form, email: v })} type="email" />
              <SelectField icon={GraduationCap} id={`${uid}-stream`} label="Stream"
                value={form.stream}
                onChange={v => setForm({ ...form, stream: v })}
                placeholder="Select Stream"
                options={STREAMS} />
              <Field icon={BookOpen} id={`${uid}-college`} label="Interested college"
                placeholder="Interested College"
                value={form.interestedCollege}
                onChange={v => setForm({ ...form, interestedCollege: v })}
                disabled={!!collegeName} />
            </div>
            )}

            {/* Terms & Conditions — a checkbox the first time, fine print after */}
            {compact ? (
              <p className="text-[11px] text-gray-500 leading-snug px-1 pt-1">
                By submitting you agree to our{" "}
                <a href="/terms" target="_blank" rel="noreferrer" className="text-orange-600 font-semibold hover:underline">Terms</a>
                {" "}&amp;{" "}
                <a href="/privacy" target="_blank" rel="noreferrer" className="text-orange-600 font-semibold hover:underline">Privacy Policy</a>.
              </p>
            ) : (
            <label className="flex items-start gap-2 cursor-pointer select-none px-1 pt-1">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="w-4 h-4 accent-orange-500 mt-0.5 shrink-0 cursor-pointer"
              />
              <span className="text-[11px] text-gray-600 leading-snug">
                I agree to the{" "}
                <a href="/terms" target="_blank" rel="noreferrer" className="text-orange-600 font-semibold hover:underline">Terms &amp; Conditions</a>
                {" "}and{" "}
                <a href="/privacy" target="_blank" rel="noreferrer" className="text-orange-600 font-semibold hover:underline">Privacy Policy</a>.
                I consent to be contacted by CollegeDelhi via call, SMS, email & WhatsApp.
              </span>
            </label>
            )}

            <button type="submit" disabled={submitting || !form.name.trim() || !form.phone.trim() || (!compact && !agreed)}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-3 rounded-xl text-sm shadow-lg shadow-orange-200/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1">
              {submitting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
                : <>{submitLabel || "Submit Enquiry →"}</>}
            </button>

            <p className="text-[10px] text-center text-gray-400 leading-relaxed">
              100% Free · Your info is safe with us · We&apos;ll never spam
            </p>
          </form>
        </>
      )}

      <style jsx>{`
        @keyframes bounce-once { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.15) } }
        .animate-bounce-once { animation: bounce-once 0.6s ease-out }
      `}</style>
    </div>
  )

  if (!isModal) {
    return (
      <div className="w-full max-w-md mx-auto">{card}</div>
    )
  }

  return (
    <div
      role="dialog" aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      style={{ background: "rgba(0, 0, 0, 0.65)", backdropFilter: "blur(4px)" }}
    >
      {card}
      <style jsx>{`
        @keyframes fade-in { from { opacity: 0 } to { opacity: 1 } }
        .animate-fade-in { animation: fade-in 0.25s ease-out }
      `}</style>
    </div>
  )
}

/**
 * The visible design has no label text — the placeholder carries the field
 * name. A placeholder is not an accessible name, so each control gets a
 * visually-hidden <label> tied to it by id. `label` is the accessible name
 * without the "*" and "(optional)" decoration the placeholder needs.
 */
function Field({ icon: Icon, id, label, value, onChange, type = "text", required, placeholder, autoFocus, inputMode, disabled }: {
  icon: React.ComponentType<{ className?: string; size?: number }>
  id: string; label: string
  value: string; onChange: (v: string) => void
  type?: string; required?: boolean; placeholder: string
  autoFocus?: boolean; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  disabled?: boolean
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        id={id} name={id}
        type={type} value={value} onChange={e => onChange(e.target.value)}
        required={required} placeholder={placeholder}
        autoFocus={autoFocus} inputMode={inputMode} disabled={disabled}
        className="w-full border border-gray-200 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all disabled:bg-gray-50 disabled:text-gray-500"
      />
    </div>
  )
}

function SelectField({ icon: Icon, id, label, value, onChange, placeholder, options }: {
  icon: React.ComponentType<{ className?: string; size?: number }>
  id: string; label: string
  value: string; onChange: (v: string) => void
  placeholder: string; options: string[]
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <select
        id={id} name={id}
        value={value} onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-xl pl-10 pr-9 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all appearance-none bg-white text-gray-700"
      >
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}
