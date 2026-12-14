import ExperienceVideoSection from "./ExperienceVideoSection"
import type { ExperienceVideo, ExperienceCopy } from "./ExperienceVideoSection"
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { youtubeId } from "@/lib/youtube"

export const revalidate = 300

// Shown until a "video" section is published in Admin → Site sections.
const DEFAULT_VIDEOS: ExperienceVideo[] = [
  {
    _id: "default-cat-2026",
    title: "CAT 2026 Easy ya Tough? Stay Calm, Stay Happy",
    source: "youtube",
    youtubeId: "I9YcdJmrBcY",
    thumbnailUrl: "https://img.youtube.com/vi/I9YcdJmrBcY/maxresdefault.jpg",
  },
]

interface Block {
  _id: string
  title?: string
  subtitle?: string
  body?: string
  imageUrl?: string
  linkUrl?: string
  extra?: { youtubeId?: string; pills?: unknown }
}

async function blocks(type: string): Promise<Block[]> {
  try {
    const res = await backendFetch(`${BACKEND_URL}/blocks?type=${type}`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    const data = await res.json()
    return data.success ? data.data || [] : []
  } catch {
    return []
  }
}

function toVideo(b: Block): ExperienceVideo[] {
  const base = { _id: b._id, title: b.title, subtitle: b.subtitle, thumbnailUrl: b.imageUrl || undefined }
  const id = youtubeId(b.linkUrl) || youtubeId(b.extra?.youtubeId)
  if (id) return [{ ...base, source: "youtube", youtubeId: id }]
  const url = b.linkUrl?.trim() ?? ""
  return /^(https:\/\/|\/uploads\/).+\.(mp4|webm)$/i.test(url) ? [{ ...base, source: "upload", videoUrl: url }] : []
}

/**
 * Server wrapper: videos come from "video" blocks and the text from the first
 * "video-section" block. Anything left empty keeps the built-in default.
 */
export default async function ExperienceVideos() {
  const [videoBlocks, [section]] = await Promise.all([blocks("video"), blocks("video-section")])
  const videos = videoBlocks.flatMap(toVideo)
  const pills = Array.isArray(section?.extra?.pills)
    ? section.extra.pills.filter((p): p is string => typeof p === "string" && !!p.trim())
    : []
  const copy: ExperienceCopy = {
    eyebrow: section?.subtitle || undefined,
    heading: section?.title || undefined,
    text: section?.body || undefined,
    pills: pills.length ? pills : undefined,
  }

  return <ExperienceVideoSection videos={videos.length ? videos : DEFAULT_VIDEOS} copy={copy} />
}
