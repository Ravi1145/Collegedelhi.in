// The site and its API are ONE app. Server code calls the API in-process through backendFetch(): no network hop,
// no separate server, no CORS. The URL constant below is only a label that backendFetch understands.
import { unstable_cache } from "next/cache"

export const BACKEND_URL = "http://cd.internal/api/v1"
/** Every cached API read carries this tag, so an admin save can refresh the site at once. */
export const CMS_TAG = "cms"

type Init = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }

const unavailable = () =>
  new Response(JSON.stringify({ success: false, message: "Service unavailable" }), { status: 503, headers: { "content-type": "application/json" } })

async function dispatch(url: string, init: Init): Promise<Response> {
  const { getApi } = await import("@/server/instance")
  const app = await getApi()
  return app.handle(new Request(url, { method: init.method, headers: init.headers, body: init.body as BodyInit | undefined }))
}

// A busy database can refuse one query under load: reads get a second and third try.
async function read(url: string, headers: Init["headers"]): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await dispatch(url, { headers })
      if (r.status < 500 || attempt === 3) return r
    } catch (e) {
      if (attempt === 3) throw e
    }
    await new Promise((done) => setTimeout(done, attempt * 250))
  }
}

/** Drop-in for fetch() against the API. GETs with next.revalidate are cached (and failures are never cached). */
export async function backendFetch(url: string, init: Init = {}): Promise<Response> {
  const method = (init.method || "GET").toUpperCase()
  const revalidate = init.next?.revalidate
  if (method !== "GET" || init.cache === "no-store" || !revalidate) {
    try { return await (method === "GET" ? read(url, init.headers) : dispatch(url, init)) } catch (e) { console.error("[backend]", e instanceof Error ? e.message : e); return unavailable() }
  }
  const cached = unstable_cache(async () => {
    const r = await read(url, init.headers)
    if (r.status >= 500) throw new Error(`api ${r.status}`)   // throwing keeps errors out of the cache
    return { status: r.status, body: await r.text() }
  }, ["backend", url], { revalidate, tags: [CMS_TAG, ...(init.next?.tags ?? [])] })
  try {
    const v = await cached()
    return new Response(v.body, { status: v.status, headers: { "content-type": "application/json" } })
  } catch { return unavailable() }
}

/**
 * One record by path. null means "it does not exist". An upstream failure THROWS, so a page answers 500
 * (and keeps its last good copy) instead of telling Google the record is gone.
 */
export async function fetchRecord<T = Record<string, unknown>>(path: string, revalidate = 300): Promise<T | null> {
  const res = await backendFetch(`${BACKEND_URL}${path}`, { next: { revalidate } })
  if (res.status >= 500) throw new Error(`Content service unavailable for ${path}`)
  if (!res.ok) return null
  const json = await res.json()
  return (json.data ?? null) as T | null
}
