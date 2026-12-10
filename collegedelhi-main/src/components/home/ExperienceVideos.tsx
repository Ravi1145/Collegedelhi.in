import ExperienceVideoSection from "./ExperienceVideoSection"
import type { ExperienceVideo } from "./ExperienceVideoSection"
import { BACKEND_URL } from "@/lib/backend"

export const revalidate = 300

const BACKEND_API = (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
  ? process.env.NEXT_PUBLIC_API_URL
  : BACKEND_URL
).replace(/\/+$/, "")

// Shown until the Delhi backend serves an admin-managed playlist at /experience-videos.
// Add more clips here (YouTube IDs) to extend the carousel.
const DEFAULT_VIDEOS: ExperienceVideo[] = [
  {
    _id: "default-cat-2026",
    title: "CAT 2026 Easy ya Tough? Stay Calm, Stay Happy",
    source: "youtube",
    youtubeId: "I9YcdJmrBcY",
    thumbnailUrl: "https://img.youtube.com/vi/I9YcdJmrBcY/maxresdefault.jpg",
  },
]

/**
 * Server wrapper: uses the backend playlist when it has playable items,
 * otherwise the built-in default so the section never renders an empty frame.
 */
export default async function ExperienceVideos() {
  let videos: ExperienceVideo[] = []
  try {
    const res = await fetch(`${BACKEND_API}/experience-videos`, { next: { revalidate: 300 } })
    if (res.ok) {
      const data = await res.json()
      const raw: ExperienceVideo[] = data.success ? data.data || [] : []
      videos = raw.filter((v) => (v.source === "youtube" ? !!v.youtubeId : !!v.videoUrl))
    }
  } catch { /* fall through to the default playlist */ }

  return <ExperienceVideoSection videos={videos.length ? videos : DEFAULT_VIDEOS} />
}
