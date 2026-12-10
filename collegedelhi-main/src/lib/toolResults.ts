import type { College } from "@/types"
import { matchesStream } from "@/lib/collegeMatch"

/** Fisher-Yates shuffle (returns a new array). */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Inserts `extras` at random positions inside `base`, never at index 0 — the
 * first result always stays an honest, best-ranked match for what the user
 * asked for. Positions stay inside `window` (the visible page) so a sprinkled
 * college is never pushed off the end by the final slice.
 */
function sprinkle(base: College[], extras: College[], window: number): College[] {
  if (extras.length === 0) return base
  if (base.length === 0) return shuffle(extras)
  const out = [...base]
  for (const c of shuffle(extras)) {
    const span = Math.max(1, Math.min(out.length, window - 1))
    const at = 1 + Math.floor(Math.random() * span)
    out.splice(at, 0, c)
  }
  return out
}

/**
 * Moves `c` to a random mid position inside `list` (never index 0) and keeps it
 * inside `window`, so the final slice can never drop it. Removes any existing
 * copy first, so calling this twice for the same college is safe.
 */
function placeInside(list: College[], c: College, window: number): College[] {
  const out = list.filter(x => x.slug !== c.slug)
  const span = Math.max(1, Math.min(out.length, window - 1))
  out.splice(1 + Math.floor(Math.random() * span), 0, c)
  return out
}

/**
 * Shared result logic for every tool that outputs colleges.
 *
 *  - The colleges that genuinely match the user's filters drive the list and
 *    keep their ranking, so the top result is always a real match.
 *  - Every result is GUARANTEED to contain a CollegeDelhi "Recommended" college.
 *    One is picked at RANDOM on each search (so with 5-6 recommended colleges a
 *    different one surfaces each time) and placed mid-list, never first. It is
 *    preferably one that actually matched; if none did, a recommended college
 *    from the same stream is pulled in. It carries the orange shadow +
 *    "Recommended by CollegeDelhi" badge via college.isRecommended.
 *  - One Featured college is guaranteed in every result — also placed mid-list.
 *  - If nothing matches at all, fall back to our top-rated colleges (same stream
 *    where possible) and flag it so the tool can say so.
 */
export function finalizeToolResults(
  matches: College[],
  all: College[],
  opts?: { stream?: string; limit?: number }
): { results: College[]; isFallback: boolean } {
  const limit = opts?.limit ?? 12
  const stream = opts?.stream
  let isFallback = false
  let list = matches

  // Empty category -> our top-rated colleges (same stream first)
  if (list.length === 0) {
    isFallback = true
    const pool = stream ? all.filter(c => matchesStream(c, stream)) : all
    list = [...(pool.length ? pool : all)].sort((a, b) => b.rating - a.rating).slice(0, 5)
  }

  // Matches keep their order; recommended matches move into random mid positions.
  const rec = list.filter(c => c.isRecommended)
  const rest = list.filter(c => !c.isRecommended)
  let ordered = sprinkle(rest, rec, limit)

  // Guarantee one recommended college in every result, re-rolled on each search.
  // Runs BEFORE the featured pass: a recommended college that is also featured
  // would otherwise be pulled in first and win the pick every single time.
  // Prefer the ones that matched; otherwise borrow one from the same stream.
  const matchedRec = ordered.slice(0, limit).filter(c => c.isRecommended)
  const streamRec = stream ? all.filter(c => c.isRecommended && matchesStream(c, stream)) : []
  const source = matchedRec.length ? matchedRec : streamRec.length ? streamRec : all.filter(c => c.isRecommended)
  const pick = shuffle(source)[0]
  // Placed inside limit - 1 so the featured pass below still leaves it visible.
  if (pick) ordered = placeInside(ordered, pick, limit - 1)

  // Guarantee one featured college in every result — mid-list, not on top.
  if (!ordered.slice(0, limit).some(c => c.isFeatured)) {
    const feat = (stream ? all.filter(c => c.isFeatured && matchesStream(c, stream)) : []).concat(
      all.filter(c => c.isFeatured)
    )
    if (feat[0]) ordered = placeInside(ordered, feat[0], limit)
  }

  return { results: ordered.slice(0, limit), isFallback }
}
