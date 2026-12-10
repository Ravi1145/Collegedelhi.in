"use client"

import { useState } from "react"
import { MessageCircleQuestion, Send, CheckCircle2, Loader2 } from "lucide-react"

/**
 * "Ask a Question" — per-college question form. Posts to /api/enquiry so the
 * question lands in the admin leads pipeline (source-tagged) and triggers the
 * usual WhatsApp/email follow-up.
 */
export default function AskQuestion({ collegeName, collegeSlug }: { collegeName: string; collegeSlug: string }) {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [question, setQuestion] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[6-9]\d{9}$/.test(phone) || name.trim().length < 2 || question.trim().length < 5) {
      setState("error"); return
    }
    setState("sending")
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          college_name: collegeName,
          college_slug: collegeSlug,
          message: question.trim(),
          preferred_contact: "whatsapp",
        }),
      })
      const d = await res.json()
      setState(d?.success ? "done" : "error")
    } catch {
      setState("error")
    }
  }

  if (state === "done") {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
        <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
        <p className="font-semibold text-gray-800">Question submitted!</p>
        <p className="text-sm text-gray-500 mt-1">Our team will get back to you about {collegeName} shortly.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <MessageCircleQuestion className="w-4 h-4 text-orange-500" />
        Have a question about {collegeName}? Ask our experts.
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
          className="px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-orange-400" />
        <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile" inputMode="numeric"
          className="px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-orange-400" />
      </div>
      <textarea value={question} onChange={e => setQuestion(e.target.value)} rows={3} placeholder={`e.g. What is the cutoff for CSE at ${collegeName}?`}
        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-orange-400" />
      {state === "error" && <p className="text-xs text-red-500">Please enter your name, a valid 10-digit mobile, and your question.</p>}
      <button type="submit" disabled={state === "sending"}
        className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
        {state === "sending" ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : <><Send className="w-4 h-4" /> Submit Question</>}
      </button>
    </form>
  )
}
