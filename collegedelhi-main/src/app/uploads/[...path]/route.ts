import fs from "node:fs"
import path from "node:path"
import { config } from "@/server/config.js"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" }

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params
  const root = path.resolve(config.uploadDir)
  const file = path.resolve(root, ...parts)
  const type = TYPES[path.extname(file).toLowerCase()]
  if (!type || !file.startsWith(root + path.sep) || parts.some((p) => p.startsWith("."))) return new Response("Not found", { status: 404 })
  try {
    const data = await fs.promises.readFile(file)
    return new Response(new Uint8Array(data), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff" } })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
