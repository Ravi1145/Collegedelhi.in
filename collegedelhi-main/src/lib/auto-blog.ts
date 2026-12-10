/**
 * lib/auto-blog.ts
 *
 * Auto-blogger: picks the next unwritten topic from src/data/auto-blog-topics.ts,
 * grounds it in college data from the backend, asks Claude for a structured post,
 * and saves it to the backend blog API (as a draft unless AUTO_BLOG_PUBLISH=true).
 * Driven by the cron route at /api/auto-blog.
 */
import Anthropic from "@anthropic-ai/sdk"
import { anthropic } from "@/lib/anthropic"
import { getAllBlogs, getAllColleges } from "@/lib/db"
import { AUTO_BLOG_TOPICS, type AutoBlogTopic } from "@/data/auto-blog-topics"

const BACKEND_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"
const MODEL = "claude-opus-5-5"

export interface GeneratedPost {
  title: string
  slug: string
  excerpt: string
  meta_title: string
  meta_desc: string
  category: string
  tags: string[]
  seo_keywords: string[]
  read_time: string
  content: string
}

const POST_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "excerpt", "meta_title", "meta_desc", "tags", "seo_keywords", "read_time", "content"],
  properties: {
    title:        { type: "string", description: "H1 title, 50-70 characters, includes the target keyword and the year where relevant" },
    excerpt:      { type: "string", description: "1-2 sentence summary for blog cards, under 220 characters" },
    meta_title:   { type: "string", description: "SEO title under 60 characters, no brand name (the site appends it)" },
    meta_desc:    { type: "string", description: "Meta description, 140-158 characters, leads with a concrete fact, ends with a call to action" },
    tags:         { type: "array", items: { type: "string" }, description: "4-6 short topical tags" },
    seo_keywords: { type: "array", items: { type: "string" }, description: "6-10 keyword variations a student would search" },
    read_time:    { type: "string", description: "Estimated reading time, e.g. '8 min read'" },
    content:      { type: "string", description: "Article body as HTML (see system prompt for allowed tags)" },
  },
} as const

const SYSTEM_PROMPT = `You are the senior editor of CollegeDelhi, a college discovery site for students and parents choosing colleges in Delhi NCR.

Write one original, genuinely useful article for the topic you are given. Readers are Class 12 students and their parents; write in clear Indian English, practical and specific, without hype or filler.

Accuracy rules (most important):
- Use fees, cut-offs, rankings, packages and dates ONLY when they appear in the COLLEGE DATA block. Never invent or estimate numbers.
- If a figure the reader would want is not in the data, say it varies by year and tell them to check the official website or admission brochure.
- Do not claim things about this site that you cannot know (review counts, student numbers, partnerships).
- Admission rules change every year; phrase process details as "typically" or "as of the last cycle" unless they are fixed by law.

Format rules:
- "content" is HTML using only: h2, h3, p, ul, ol, li, strong, em, a, table, thead, tbody, tr, th, td, div.
- No h1 (the page renders the title). No inline styles, scripts, images, or markdown.
- Wrap every table in <div class="table-wrap">...</div>.
- 1,500-2,200 words. Open with a direct 2-3 sentence answer to the search query, then the detail.
- Include at least one comparison table and end with an "FAQs" h2 containing 4-6 h3 questions, each answered in a short paragraph.
- Link internally with relative URLs only: the INTERNAL LINKS given, and /colleges/<slug> for colleges in the data. Use 4-8 internal links with descriptive anchor text. No external links.`

/** Next topic to write: the highest-priority unpublished topics, rotating daily within that tier. */
export async function pickNextTopic(now = new Date(), forcedSlug?: string): Promise<AutoBlogTopic | null> {
  if (forcedSlug) return AUTO_BLOG_TOPICS.find((t) => t.slug === forcedSlug) ?? null

  const { blogs } = await getAllBlogs({ limit: 500 })
  const published = new Set(blogs.map((b) => b.slug))
  const remaining = AUTO_BLOG_TOPICS.filter((t) => !published.has(t.slug))
  if (remaining.length === 0) return null

  const topTier = Math.min(...remaining.map((t) => t.priority ?? 2))
  const candidates = remaining.filter((t) => (t.priority ?? 2) === topTier)

  // Rotating by day means an unpublished draft isn't regenerated the next day.
  const day = Math.floor(now.getTime() / 86_400_000)
  return candidates[day % candidates.length]
}

/** Plain-text fact sheet from the colleges API, so the model writes from real data. */
export async function buildFactSheet(topic: AutoBlogTopic): Promise<string> {
  const { colleges } = await getAllColleges({ status: "published", stream: topic.stream, limit: topic.stream ? 60 : 40 })
  if (colleges.length === 0) return "No college data available. Do not quote any figures."

  return colleges
    .map((c) => {
      const parts = [
        `${c.name}${c.short_name ? ` (${c.short_name})` : ""}`,
        `slug: ${c.slug}`,
        c.stream && `stream: ${c.stream}`,
        c.type && `type: ${c.type}`,
        c.city && `city: ${c.city}`,
        c.naac_grade && `NAAC ${c.naac_grade}`,
        c.nirf_rank && `NIRF #${c.nirf_rank}`,
        c.fees_min && c.fees_max && `fees ₹${c.fees_min.toLocaleString("en-IN")}–₹${c.fees_max.toLocaleString("en-IN")}/yr`,
        c.avg_placement && `avg package ₹${c.avg_placement.toLocaleString("en-IN")}`,
        c.highest_pkg && `highest package ₹${c.highest_pkg.toLocaleString("en-IN")}`,
        c.entrance_exams?.length && `exams: ${c.entrance_exams.join("/")}`,
        c.hostel !== undefined && `hostel: ${c.hostel ? "yes" : "no"}`,
      ]
      return "- " + parts.filter(Boolean).join(", ")
    })
    .join("\n")
}

/** Ask Claude for the post as schema-constrained JSON. */
export async function generatePost(topic: AutoBlogTopic, factSheet: string): Promise<GeneratedPost> {
  const userPrompt = `TOPIC
Target search query: ${topic.keyword}
Angle: ${topic.angle}
Category: ${topic.category}
Year context: today is ${new Date().toISOString().slice(0, 10)}; the next admission cycle is the one students are planning for.

INTERNAL LINKS (use the relevant ones)
${topic.internalLinks.join("\n")}

COLLEGE DATA (the only source for figures)
${factSheet}`

  const params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming = {
    model: MODEL,
    max_tokens: 32000,
    betas: ["server-side-fallback-2026-07-01"],
    output_config: { effort: "high", format: { type: "json_schema", schema: POST_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  }
  // Server-side refusal fallback: re-runs a declined request on a suitable model.
  // SDK 0.80 has no type for this field yet, so it is added to the request body directly.
  Object.assign(params, { fallbacks: "default" })

  const message = await anthropic.beta.messages.stream(params).finalMessage()

  if (message.stop_reason === "refusal") throw new Error("Claude declined to write this topic")
  if (message.stop_reason === "max_tokens") throw new Error("Post was cut off at max_tokens")

  const text = message.content.find((b) => b.type === "text")
  if (!text || text.type !== "text") throw new Error("No text in Claude response")

  const raw = JSON.parse(text.text) as Omit<GeneratedPost, "slug" | "category">
  return {
    ...raw,
    slug: topic.slug,
    category: topic.category,
    content: sanitizeHtml(raw.content),
  }
}

/** Defence in depth: the prompt restricts tags, but never trust generated HTML. */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|form|img|input|link|meta)\b[^>]*\/?>/gi, "")
    .replace(/<\/?h1\b[^>]*>/gi, "")
    .replace(/\s(on\w+|style)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*("|')\s*(javascript|data|vbscript):[^"']*\1/gi, 'href="#"')
    .trim()
}

export type SaveResult = { saved: boolean; httpStatus?: number; error?: string }

/** POST the post to the backend blog API. Needs BLOG_API_TOKEN; otherwise nothing is saved. */
export async function savePost(post: GeneratedPost, status: "draft" | "published"): Promise<SaveResult> {
  const token = process.env.BLOG_API_TOKEN
  if (!token) return { saved: false, error: "BLOG_API_TOKEN is not set" }

  const url = process.env.BLOG_API_URL || `${BACKEND_API}/blogs`
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title:        post.title,
        slug:         post.slug,
        excerpt:      post.excerpt,
        content:      post.content,
        category:     post.category,
        tags:         post.tags,
        readTime:     post.read_time,
        author:       "CollegeDelhi Editorial Team",
        status,
        aiGenerated:  true,
        meta_title:   post.meta_title,
        meta_desc:    post.meta_desc,
        seo_keywords: post.seo_keywords,
        ...(status === "published" ? { publishedAt: new Date().toISOString() } : {}),
      }),
    })
    if (res.ok) return { saved: true, httpStatus: res.status }
    return { saved: false, httpStatus: res.status, error: (await res.text()).slice(0, 500) }
  } catch (err) {
    return { saved: false, error: err instanceof Error ? err.message : String(err) }
  }
}
