// Accepts a YouTube link (watch, youtu.be, shorts, embed, live) or a bare 11-character ID.
export function youtubeId(value: unknown): string {
  const s = String(value ?? "").trim()
  if (/^[\w-]{11}$/.test(s)) return s
  return s.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/)?.[1] ?? ""
}
