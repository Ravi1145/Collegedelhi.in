// The site and its API are ONE app. Server code calls the API in-process through backendFetch(): no network hop,
// no separate server, no CORS. The URL constant below is only a label that backendFetch understands.
import { unstable_cache } from "next/cache"

export const BACKEND_URL = "http://cd.internal/api/v1"

type Init = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }

const unavailable = () =>
  new Response(JSON.stringify({ success: false, message: "Service unavailable" }), { status: 503, headers: { "content-type": "application/json" } })

async function dispatch(url: string, init: Init): Promise<Response> {
  const { getApi } = await import("@/server/instance")
  const app = await getApi()
  return app.handle(new Request(url, { method: init.method, headers: init.headers, body: init.body as BodyInit | undefined }))
}

/** Drop-in for fetch() against the API. GETs with next.revalidate are cached (and failures are never cached). */
export async function backendFetch(url: string, init: Init = {}): Promise<Response> {
  const method = (init.method || "GET").toUpperCase()
  const revalidate = init.next?.revalidate
  if (method !== "GET" || init.cache === "no-store" || !revalidate) {
    try { return await dispatch(url, init) } catch (e) { console.error("[backend]", e instanceof Error ? e.message : e); return unavailable() }
  }
  const cached = unstable_cache(async () => {
    const r = await dispatch(url, { headers: init.headers })
    if (r.status >= 500) throw new Error(`api ${r.status}`)   // throwing keeps errors out of the cache
    return { status: r.status, body: await r.text() }
  }, ["backend", url], { revalidate, tags: init.next?.tags })
  try {
    const v = await cached()
    return new Response(v.body, { status: v.status, headers: { "content-type": "application/json" } })
  } catch { return unavailable() }
}
