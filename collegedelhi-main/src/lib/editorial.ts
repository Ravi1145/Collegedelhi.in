// Long-form editorial content kept in the repo (src/content/<kind>/<slug>.json) and deployed with the code.
// Every figure in these files must come from a source listed in the file (see .claude/skills/content-depth).
import { promises as fs } from "fs"
import path from "path"
import type { CollegeDetails } from "@/lib/db"
import type { Source } from "@/components/seo/ContentTrust"

export type GuideTable = { caption?: string; head: string[]; rows: string[][] }
export type GuideSection = {
  heading: string          // phrased the way a student asks it
  answer?: string          // 40–60 word direct answer, shown first
  paragraphs?: string[]
  bullets?: string[]
  steps?: string[]
  table?: GuideTable
}
export type Faq = { q: string; a: string }

export type Guide = {
  title?: string           // blog posts: the H1 and <title>
  description?: string     // blog posts: meta description
  category?: string
  author?: string
  publishedAt?: string
  lastChecked: string      // ISO date the facts were last checked against the sources
  summary?: string         // direct answer to the page's main question (first 60 words)
  about?: string           // college/exam overview; used when longer than the admin text
  sections: GuideSection[]
  faqs?: Faq[]
  sources: Source[]
  details?: Partial<CollegeDetails>   // college tab data, used only where the admin field is empty
  related?: { label: string; href: string }[]
  cycleYear?: number       // exams: the exam's own year (CAT 2026 admits for 2027); used when the admin has none
}

export type GuideKind = "colleges" | "exams" | "pages" | "blog"

const ROOT = path.join(process.cwd(), "src", "content")
const fileFor = (kind: GuideKind, slug: string) =>
  path.join(ROOT, kind, `${(kind === "pages" ? slug.replace(/^\/+|\/+$/g, "").replace(/\//g, "__") || "home" : slug).replace(/[^a-z0-9_-]/gi, "")}.json`)

export async function getGuide(kind: GuideKind, slug: string): Promise<Guide | null> {
  try {
    return JSON.parse(await fs.readFile(fileFor(kind, slug), "utf8")) as Guide
  } catch {
    return null
  }
}

export async function listGuides(kind: GuideKind): Promise<{ slug: string; guide: Guide }[]> {
  try {
    const files = (await fs.readdir(path.join(ROOT, kind))).filter((f) => f.endsWith(".json"))
    return Promise.all(files.map(async (f) => ({ slug: f.replace(/\.json$/, ""), guide: JSON.parse(await fs.readFile(path.join(ROOT, kind, f), "utf8")) as Guide })))
  } catch {
    return []
  }
}

/** Words of written content in a guide, for checking it meets the content-depth target. */
export function guideWords(g: Guide): number {
  const t = [g.summary, g.about, ...g.sections.flatMap((s) => [s.heading, s.answer, ...(s.paragraphs ?? []), ...(s.bullets ?? []), ...(s.steps ?? []), ...(s.table ? [s.table.caption, ...s.table.head, ...s.table.rows.flat()] : [])]), ...(g.faqs ?? []).flatMap((f) => [f.q, f.a])]
  return t.filter(Boolean).join(" ").replace(/\]\(\/[^)\s]*\)/g, "]").split(/\s+/).filter(Boolean).length
}

const empty = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0) || (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0)

/** Admin data wins; the guide fills only the tabs the admin left empty. */
export function fillDetails(admin: CollegeDetails | undefined, guide: Guide | null): CollegeDetails | undefined {
  if (!guide?.details) return admin
  const out: Record<string, unknown> = { ...(admin ?? {}) }
  for (const [k, v] of Object.entries(guide.details)) if (empty(out[k]) && !empty(v)) out[k] = v
  return out as CollegeDetails
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
/** Escaped text with [label](/path) turned into links. Only site-internal paths are linked. */
const rich = (s: string) => esc(s).replace(/\[([^\]]+)\]\((\/[A-Za-z0-9\-\/#?=_.]*)\)/g, (_m, label: string, href: string) => `<a href="${href}">${label}</a>`)
/** Plain text with link syntax removed (FAQ answers feed the FAQ schema). */
const plain = (s: string) => s.replace(/\[([^\]]+)\]\(\/[^)\s]*\)/g, "$1")

/** A guide as blog-body HTML (all text escaped). FAQs use h2 + h3/p so the blog page builds its FAQ schema from them. */
export function guideToHtml(g: Guide): string {
  const out: string[] = []
  if (g.summary) out.push(`<p><strong>${rich(g.summary)}</strong></p>`)
  for (const s of g.sections) {
    out.push(`<h2>${esc(s.heading)}</h2>`)
    if (s.answer) out.push(`<p>${rich(s.answer)}</p>`)
    for (const p of s.paragraphs ?? []) out.push(`<p>${rich(p)}</p>`)
    if (s.bullets) out.push(`<ul>${s.bullets.map((b) => `<li>${rich(b)}</li>`).join("")}</ul>`)
    if (s.steps) out.push(`<ol>${s.steps.map((b) => `<li>${rich(b)}</li>`).join("")}</ol>`)
    if (s.table) out.push(`<table>${s.table.caption ? `<caption>${esc(s.table.caption)}</caption>` : ""}<thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`)
  }
  if (g.faqs?.length) {
    out.push(`<h2>Frequently Asked Questions</h2>`)
    for (const f of g.faqs) out.push(`<h3>${esc(plain(f.q))}</h3><p>${esc(plain(f.a))}</p>`)
  }
  if (g.related?.length) out.push(`<h2>Related guides on CollegeDelhi</h2><ul>${g.related.filter((r) => r.href.startsWith("/")).map((r) => `<li><a href="${esc(r.href)}">${esc(r.label)}</a></li>`).join("")}</ul>`)
  if (g.sources.length) out.push(`<h2>Sources</h2><ul>${g.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a></li>`).join("")}</ul>`)
  return out.join("\n")
}
