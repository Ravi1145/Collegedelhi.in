import { getApi } from "@/server/instance"
import { refreshSite } from "@/lib/revalidate"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

async function handle(request: Request) {
  try {
    const app = await getApi()
    const response = await app.handle(request)
    if (request.method !== "GET" && request.method !== "HEAD" && response.ok && new URL(request.url).pathname.startsWith("/api/v1/admin/")) refreshSite()
    return response
  } catch (e) {
    console.error("[api] unavailable:", e instanceof Error ? e.message : e)
    return Response.json({ success: false, message: "Service unavailable" }, { status: 503 })
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as HEAD }
