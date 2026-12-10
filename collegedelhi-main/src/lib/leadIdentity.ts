/**
 * leadIdentity — remembers a visitor who has already filled one lead form.
 *
 * The first popup a visitor submits asks for the full field set. After that we
 * drop a cookie with what they told us, so every later form on the site can
 * skip straight to the only two things that change per college: phone number
 * and course. The college itself is taken from the page the form sits on.
 *
 * A cookie (not localStorage) so the same identity is visible to any future
 * server-side rendering / middleware work, and so it expires on its own.
 */

export const LEAD_COOKIE = "cd_lead"

/** 180 days — long enough to cover a full admission season. */
const MAX_AGE = 60 * 60 * 24 * 180

export interface LeadIdentity {
  name: string
  phone?: string
  email?: string
  stream?: string
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? match[1] : null
}

/** Returns the remembered visitor, or null if this browser has never submitted. */
export function getLeadIdentity(): LeadIdentity | null {
  const raw = readCookie(LEAD_COOKIE)
  if (!raw) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<LeadIdentity>
    if (!parsed || typeof parsed.name !== "string" || !parsed.name.trim()) return null
    return {
      name: parsed.name,
      phone: typeof parsed.phone === "string" ? parsed.phone : undefined,
      email: typeof parsed.email === "string" ? parsed.email : undefined,
      stream: typeof parsed.stream === "string" ? parsed.stream : undefined,
    }
  } catch {
    return null
  }
}

/** Called after a successful submission so the next form can render compact. */
export function saveLeadIdentity(identity: LeadIdentity) {
  if (typeof document === "undefined") return
  if (!identity.name?.trim()) return
  const value = encodeURIComponent(JSON.stringify({
    name: identity.name.trim(),
    phone: identity.phone || undefined,
    email: identity.email || undefined,
    stream: identity.stream || undefined,
  }))
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${LEAD_COOKIE}=${value}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
}

export const PHONE_RE = /^[6-9]\d{9}$/

/**
 * True once we hold a usable number for this visitor. When it is, the forms
 * stop asking for the phone at all — the only thing left to choose is the
 * course, because the college comes from the page.
 */
export function hasKnownPhone(identity: LeadIdentity | null): boolean {
  return !!identity?.phone && PHONE_RE.test(identity.phone)
}

export function clearLeadIdentity() {
  if (typeof document === "undefined") return
  document.cookie = `${LEAD_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`
}
