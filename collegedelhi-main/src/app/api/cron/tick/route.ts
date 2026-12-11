import { tick } from "@/server/automation.js"
import { getApi } from "@/server/instance"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Called every minute by a Hostinger cron job: runs scheduled posts and automation follow-ups.
// Protected by CRON_SECRET (header "Authorization: Bearer <secret>").
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ success: false }, { status: 401 })
  await getApi()
  await tick()
  return Response.json({ success: true })
}
