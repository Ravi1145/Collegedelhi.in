import { revalidatePath, revalidateTag } from "next/cache"
import { CMS_TAG } from "@/lib/backend"

/** Content changed: show it on the next visit instead of after the cache expires. */
export function refreshSite() {
  revalidateTag(CMS_TAG, { expire: 0 })
  revalidatePath("/", "layout")
}
