"use client"
/**
 * The read-only rows a returning visitor sees instead of input fields.
 *
 * Once we know who someone is, the only thing a lead form still needs from
 * them is the course. The college is whatever page they are on and the phone
 * is already on file, so both are shown as confirmation rows — the phone with
 * a "Change" affordance, because a wrong number is the one mistake that makes
 * the lead worthless.
 */
import { BookOpen, Phone } from "lucide-react"

export function CollegeRow({ collegeName }: { collegeName: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-orange-50 border border-orange-100 px-3 py-2.5">
      <BookOpen className="w-4 h-4 text-orange-500 shrink-0" />
      <span className="text-xs text-gray-700">
        Enquiring about <span className="font-semibold text-gray-900">{collegeName}</span>
      </span>
    </div>
  )
}

export function KnownPhoneRow({ phone, onChange }: { phone: string; onChange: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 px-3 py-2.5">
      <Phone className="w-4 h-4 text-gray-400 shrink-0" />
      <span className="text-sm text-gray-700 flex-1">
        {phone.replace(/(\d{5})(\d{5})/, "$1 $2")}
      </span>
      <button type="button" onClick={onChange}
        className="text-xs font-semibold text-orange-600 hover:underline shrink-0">
        Change
      </button>
    </div>
  )
}
