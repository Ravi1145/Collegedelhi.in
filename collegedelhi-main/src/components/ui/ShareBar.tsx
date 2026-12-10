"use client"

import { useState } from "react"
import { Share2, Check, Link as LinkIcon } from "lucide-react"
import { SITE_URL } from "@/lib/site"

interface ShareBarProps {
  /** Message shown in the shared text, e.g. "DTU JEE Main Cutoff 2026" */
  title: string
  /** Absolute or site-relative URL to share; defaults to the current page */
  url?: string
  className?: string
}

const BASE_URL = SITE_URL

/**
 * Compact share bar — WhatsApp first (primary share channel for admission
 * content in India), then native share / copy-link fallback.
 */
export default function ShareBar({ title, url, className = "" }: ShareBarProps) {
  const [copied, setCopied] = useState(false)

  const shareUrl = url
    ? url.startsWith("http") ? url : `${BASE_URL}${url}`
    : typeof window !== "undefined" ? window.location.href : BASE_URL

  const waText = encodeURIComponent(`${title}\n${shareUrl}`)

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl })
        return
      } catch { /* user cancelled — fall through to copy */ }
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-xs font-semibold text-gray-500">Share:</span>
      <a
        href={`https://wa.me/?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${title} on WhatsApp`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5A] px-3 py-1.5 rounded-full transition-colors"
      >
        {/* WhatsApp glyph */}
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
        </svg>
        WhatsApp
      </a>
      <button
        type="button"
        onClick={handleNativeShare}
        aria-label="Share or copy link"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full border border-gray-200 transition-colors"
      >
        {copied
          ? (<><Check className="w-3.5 h-3.5 text-green-600" /> Copied</>)
          : (<><Share2 className="w-3.5 h-3.5 sm:hidden" /><LinkIcon className="w-3.5 h-3.5 hidden sm:block" /> <span className="sm:hidden">Share</span><span className="hidden sm:inline">Copy link</span></>)}
      </button>
    </div>
  )
}
