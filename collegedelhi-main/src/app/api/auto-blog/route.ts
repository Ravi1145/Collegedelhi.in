/**
 * GET /api/auto-blog
 *
 * Writes one blog post per call from the topic queue (src/data/auto-blog-topics.ts).
 * Called daily by Vercel Cron (see vercel.json), or manually.
 *
 * Auth: header `Authorization: Bearer <CRON_SECRET>` (Vercel Cron sends this automatically)
 *       or `Authorization: Bearer <ADMIN_PASSWORD>` for manual runs.
 *
 * Query:
 *   ?dryRun=1        generate and return the post without saving or emailing
 *   ?topic=<slug>    write a specific topic instead of the next one in the queue
 *
 * Env:
 *   AUTO_BLOG_ENABLED=false   turns the cron into a no-op
 *   AUTO_BLOG_PUBLISH=true    publish immediately (default: save as draft for review)
 *   BLOG_API_TOKEN            bearer token for the backend blog API (required to save)
 *   BLOG_API_URL              override the backend endpoint (default: $NEXT_PUBLIC_API_URL/blogs)
 */
import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import Anthropic from "@anthropic-ai/sdk"
import { pickNextTopic, buildFactSheet, generatePost, savePost } from "@/lib/auto-blog"
import { pingIndexNow } from "@/lib/indexnow"
import { sendAutoBlogEmail } from "@/lib/mailer"
import { SITE_URL } from "@/lib/site"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 300

function isAuthorized(req: NextRequest): boolean {
  const auth = req.headers.get("authorization")
  if (!auth) return false
  const secrets = [process.env.CRON_SECRET, process.env.ADMIN_PASSWORD].filter(Boolean)
  return secrets.some((s) => auth === `Bearer ${s}`)
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (process.env.AUTO_BLOG_ENABLED === "false") {
    return NextResponse.json({ skipped: true, reason: "AUTO_BLOG_ENABLED=false" })
  }

  const { searchParams } = new URL(req.url)
  const dryRun = searchParams.get("dryRun") === "1"
  const forcedTopic = searchParams.get("topic") ?? undefined

  const topic = await pickNextTopic(new Date(), forcedTopic)
  if (!topic) {
    return forcedTopic
      ? NextResponse.json({ error: `Unknown topic: ${forcedTopic}` }, { status: 404 })
      : NextResponse.json({ skipped: true, reason: "Topic queue is empty, add topics to src/data/auto-blog-topics.ts" })
  }

  try {
    const facts = await buildFactSheet(topic)
    const post = await generatePost(topic, facts)

    if (dryRun) return NextResponse.json({ dryRun: true, topic: topic.slug, post })

    const status = process.env.AUTO_BLOG_PUBLISH === "true" ? "published" : "draft"
    const result = await savePost(post, status)
    const url = `${SITE_URL}/blog/${post.slug}`

    if (result.saved && status === "published") {
      revalidatePath("/blog")
      revalidatePath(`/blog/${post.slug}`)
      revalidatePath("/sitemap.xml")
      await pingIndexNow([url])
    }

    try {
      await sendAutoBlogEmail({ title: post.title, slug: post.slug, status, saved: result.saved, error: result.error, content: post.content })
    } catch (err) {
      console.error("[auto-blog] email failed:", err)
    }

    return NextResponse.json(
      { topic: topic.slug, title: post.title, status, url, ...result },
      { status: result.saved ? 200 : 502 }
    )
  } catch (err) {
    console.error("[auto-blog] generation failed:", err)
    const status = err instanceof Anthropic.RateLimitError ? 429 : 500
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ topic: topic.slug, error: message }, { status })
  }
}
