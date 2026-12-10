/**
 * Same-origin proxy for the Express backend, used by client components.
 *
 * Browsers call /api/backend/<path> on our own domain instead of calling the backend directly.
 * The backend's CORS allow-list only names one origin, so direct browser calls fail from any
 * other domain (including collegedelhi.in). Server-to-server calls have no CORS.
 *
 *   GET  /api/backend/colleges|courses|exams|qna/...   (query string is forwarded)
 *   POST /api/backend/qna                               (student questions)
 */
import { NextRequest, NextResponse } from "next/server"
import { onlyNcr } from "@/lib/ncr"
import { BACKEND_URL } from "@/lib/backend"

export const runtime = "nodejs"

const BACKEND = (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
  ? process.env.NEXT_PUBLIC_API_URL
  : BACKEND_URL
).replace(/\/+$/, "")

const GET_ALLOWED = new Set(["colleges", "courses", "exams", "qna", "blogs"])
const POST_ALLOWED = new Set(["qna"])
const MAX_BODY_BYTES = 20_000

type Ctx = { params: Promise<{ path: string[] }> }

function target(path: string[], search: string): string | null {
  if (path.some((p) => p === ".." || p === "." || p.includes("%") || p.includes("\\"))) return null
  return `${BACKEND}/${path.map(encodeURIComponent).join("/")}${search}`
}

export async function GET(req: NextRequest, { params }: Ctx) {
  const { path } = await params
  if (!path?.length || !GET_ALLOWED.has(path[0])) {
    return NextResponse.json({ success: false, error: "Not found" }, { status: 404 })
  }
  const url = target(path, req.nextUrl.search)
  if (!url) return NextResponse.json({ success: false, error: "Bad path" }, { status: 400 })

  try {
    const res = await fetch(url, { next: { revalidate: 300 } })
    let body = await res.text()
    if (res.ok && path[0] === "colleges") {
      try {
        const json = JSON.parse(body)
        if (Array.isArray(json.data)) { json.data = onlyNcr(json.data); body = JSON.stringify(json) }
      } catch { /* pass the body through untouched */ }
    }
    return new NextResponse(body, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") ?? "application/json",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: "Backend unavailable" }, { status: 502 })
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const { path } = await params
  if (!path?.length || !POST_ALLOWED.has(path[0])) {
    return NextResponse.json({ success: false, error: "Not found" }, { status: 404 })
  }
  const url = target(path, req.nextUrl.search)
  if (!url) return NextResponse.json({ success: false, error: "Bad path" }, { status: 400 })

  const raw = await req.text()
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ success: false, error: "Request too large" }, { status: 413 })
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": req.headers.get("content-type") ?? "application/json" },
      body: raw,
      cache: "no-store",
    })
    const body = await res.text()
    return new NextResponse(body, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
    })
  } catch {
    return NextResponse.json({ success: false, error: "Backend unavailable" }, { status: 502 })
  }
}
