"use client"

import { useEffect, useState } from "react"
import type { College } from "@/types"

// Module-level cache so every tool on a page shares ONE /api/colleges request.
// Only a SUCCESSFUL, non-empty response is cached — a transient backend failure
// used to be cached as [], which left every tool on the page permanently
// showing "No colleges found" with no way to retry.
let cache: College[] | null = null
let inflight: Promise<College[]> | null = null

function load(): Promise<College[]> {
  if (cache) return Promise.resolve(cache)
  if (inflight) return inflight
  inflight = fetch("/api/colleges")
    .then(r => (r.ok ? r.json() : { colleges: [] }))
    .then(d => {
      const list = (d.colleges ?? []) as College[]
      if (list.length) cache = list
      return list
    })
    .catch(() => [] as College[])
    .finally(() => { inflight = null })
  return inflight
}

/** Shared, cached college list for all tools. */
export function useAllColleges() {
  const [colleges, setColleges] = useState<College[]>(cache ?? [])
  const [loading, setLoading] = useState(!cache)

  useEffect(() => {
    let alive = true
    if (cache) { setColleges(cache); setLoading(false); return }
    load().then(c => { if (alive) { setColleges(c); setLoading(false) } })
    return () => { alive = false }
  }, [])

  return { colleges, loading }
}
