import { redirectOrNotFound } from "@/lib/redirect"

// Any URL with no page of its own: apply Admin > Redirects, otherwise 404.
export const dynamic = "force-dynamic"

export default async function Missing({ params }: { params: Promise<{ missing: string[] }> }) {
  const { missing } = await params
  return redirectOrNotFound("/" + missing.join("/"))
}
