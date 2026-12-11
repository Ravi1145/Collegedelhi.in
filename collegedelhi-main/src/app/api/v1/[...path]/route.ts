import { getApi } from "@/server/instance"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

async function handle(request: Request) {
  try {
    const app = await getApi()
    return await app.handle(request)
  } catch (e) {
    console.error("[api] unavailable:", e instanceof Error ? e.message : e)
    return Response.json({ success: false, message: "Service unavailable" }, { status: 503 })
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as HEAD }
