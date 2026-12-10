/**
 * collegeMatch.ts — the single matching layer every finder tool uses.
 *
 * Why this exists: the college records are authored by hand in the admin panel,
 * so the "categorical" fields are free text. `stream` alone has 50+ distinct
 * values ("Engineering", "Engineering & Technology", "Multi-Disciplinary
 * (Engineering, Management, Design…)"), `type` has 20, and NAAC grades arrive as
 * "A++ (Parent University)" or "Not Accredited". The tools used to compare these
 * with `===`, so almost every search fell through to "No exact match — here are
 * top colleges instead".
 *
 * Everything here reads the college's REAL data (including the rich sections:
 * courses_fees, cutoffs, placement_stats, hostel_info) and answers one question
 * per filter. Results are memoised per college object.
 */
import type { College, CollegeDetails } from "@/types"

// ── text helpers ──────────────────────────────────────────────────────────────

/** Lowercase, punctuation → single spaces. "B.Tech/CSE" → "b tech cse" */
export function norm(s: unknown): string {
  return String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

/** Exam keys compared without spaces/punctuation: "MHT-CET" === "MHT CET". */
export function normExam(s: unknown): string {
  return String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "")
}

/** Parses the first number out of a cutoff string ("95.5 %ile" → 95.5). */
export function parseScore(v?: string | number | null): number | null {
  if (v == null) return null
  if (typeof v === "number") return Number.isFinite(v) ? v : null
  const m = String(v).match(/[\d.]+/)
  if (!m) return null
  const n = parseFloat(m[0])
  return Number.isFinite(n) ? n : null
}

// ── streams ───────────────────────────────────────────────────────────────────

/** The stream choices offered in every tool dropdown. */
export const STREAM_OPTIONS = [
  "All", "Engineering", "MBA", "Management", "Medical", "Pharmacy", "Nursing",
  "Law", "Architecture", "Design", "Commerce", "Arts", "Science",
  "Computer Applications", "Hotel Management", "Agriculture",
]

/**
 * Keywords that put a college in a stream. Matched against its stream text,
 * specializations and programme names — so a "Multi-Disciplinary" university
 * that runs B.Tech and MBA lands in both Engineering and MBA, as it should.
 */
const STREAM_KEYWORDS: Record<string, string[]> = {
  Engineering: ["engineering", "b tech", "btech", "m tech", "mtech", "polytechnic", "computer science", "mechanical", "electronics", "robotics", "aeronautical", "aerospace"],
  MBA: ["mba", "pgdm", "pgp"],
  Management: ["management", "mba", "pgdm", "bba", "bms", "business administration"],
  Medical: ["medical", "medicine", "mbbs", "bds", "dental", "ayurved", "bams", "homeopathy", "bhms", "unani", "physiotherapy", "bpth", "optometry"],
  Pharmacy: ["pharmacy", "pharmaceutical", "pharmaceutics", "b pharm", "d pharm", "m pharm", "bpharm"],
  Nursing: ["nursing", "gnm", "anm"],
  Law: ["law", "llb", "ll b", "llm", "ll m", "legal"],
  Architecture: ["architecture", "b arch", "m arch"],
  Design: ["design", "fashion", "interior design", "b des", "m des", "animation", "visual arts", "fine arts"],
  Commerce: ["commerce", "b com", "m com", "bcom", "accounting"],
  Arts: ["arts", "humanities", "liberal arts", "b a", "m a", "journalism", "mass communication", "psychology", "sociology"],
  Science: ["science", "b sc", "m sc", "bsc", "msc", "physics", "chemistry", "biotechnology", "microbiology", "mathematics", "statistics"],
  "Computer Applications": ["bca", "mca", "computer applications", "information technology"],
  "Hotel Management": ["hotel management", "hospitality", "bhmct", "culinary", "catering"],
  Agriculture: ["agriculture", "agricultural", "horticulture", "agribusiness"],
}

/**
 * Keywords are matched on WORD boundaries, not as loose substrings — otherwise
 * "systems" reads as the medical "ms" and "sabha" as the arts "ba", which put
 * engineering colleges in the Medical and Arts buckets.
 */
const STREAM_RE: Record<string, RegExp> = Object.fromEntries(
  Object.entries(STREAM_KEYWORDS).map(([k, words]) => [k, new RegExp(`\\b(?:${words.join("|")})\\b`)])
)

const streamCache = new WeakMap<object, Set<string>>()

/**
 * Every stream a college genuinely belongs to, read from its stream text plus
 * the programmes it actually offers.
 */
export function collegeStreams(c: College): Set<string> {
  const hit = streamCache.get(c)
  if (hit) return hit

  const programs = (c.details?.courses_fees ?? []).map(p => p.program)
  const hay = norm([c.stream, ...(c.specializations ?? []), ...(c.courses ?? []), ...programs].join(" "))

  const set = new Set<string>()
  for (const [stream, re] of Object.entries(STREAM_RE)) {
    if (re.test(hay)) set.add(stream)
  }
  // Never leave a college unreachable: fall back to its raw stream text.
  if (set.size === 0 && c.stream) set.add(String(c.stream))

  streamCache.set(c, set)
  return set
}

/** True when the college belongs to the selected stream ("All" always passes). */
export function matchesStream(c: College, stream: string): boolean {
  if (!stream || stream === "All") return true
  return collegeStreams(c).has(stream)
}

/**
 * Maps a college's free-text stream onto one of STREAM_OPTIONS, so tools
 * embedded on a college page ({defaultStream: college.stream}) start on a value
 * their dropdown actually contains. Falls back to "All".
 */
export function canonicalStream(raw: string | undefined): string {
  if (!raw) return "All"
  if (STREAM_OPTIONS.includes(raw)) return raw
  const hay = norm(raw)
  for (const opt of STREAM_OPTIONS) {
    if (opt === "All") continue
    if (STREAM_RE[opt]?.test(hay)) return opt
  }
  return "All"
}

// ── ownership type ────────────────────────────────────────────────────────────

export const TYPE_OPTIONS = ["Government", "Private", "Deemed", "Autonomous"]

/**
 * "Private (Grant-in-Aid Autonomous College)" is both Private and Autonomous;
 * "Government (Autonomous)" is both Government and Autonomous. Returns every
 * type that applies rather than forcing one bucket.
 */
export function collegeTypes(c: College): Set<string> {
  const t = norm(c.type)
  const set = new Set<string>()
  if (/\b(government|govt|public|state run|aided)\b/.test(t)) set.add("Government")
  if (t.includes("deemed")) set.add("Deemed")
  if (t.includes("autonomous")) set.add("Autonomous")
  if (t.includes("private") || t.includes("self financed") || t.includes("unaided")) set.add("Private")
  // Anything unlabelled in this dataset is a private institute.
  if (set.size === 0 || (set.size === 1 && set.has("Autonomous"))) set.add("Private")
  return set
}

export function matchesType(c: College, type: string): boolean {
  if (!type || type === "All") return true
  return collegeTypes(c).has(type)
}

// ── NAAC ──────────────────────────────────────────────────────────────────────

export const NAAC_GRADES = ["A++", "A+", "A", "B++", "B+", "B", "C"]
const NAAC_RANK: Record<string, number> = { "A++": 7, "A+": 6, A: 5, "B++": 4, "B+": 3, B: 2, C: 1 }

/**
 * Grade out of messy text: "A++ (Parent University)" → "A++", "A++ equivalent"
 * → "A++". "Not Accredited" / "Not Available" / "N/A" / a bare "Accredited"
 * yield null — the trailing (?![A-Za-z]) is what stops "Accredited" being read
 * as grade A, and the `not` guard stops "N/A" doing the same.
 */
export function collegeNaac(c: College): string | null {
  const raw = String(c.naac ?? "").trim()
  if (!raw) return null
  if (/^(n\s*\/\s*a|na|nil|none|-)$/i.test(raw)) return null
  if (/\bnot\b/i.test(raw)) return null
  const m = raw.match(/\b([ABC])(\+{1,2})?(?![A-Za-z])/)
  return m ? m[1].toUpperCase() + (m[2] ?? "") : null
}

export function naacRank(grade: string | null): number {
  return grade ? (NAAC_RANK[grade] ?? 0) : 0
}

/** True when the college is accredited at or above the chosen minimum grade. */
export function matchesNaac(c: College, minGrade: string): boolean {
  if (!minGrade || minGrade === "Any") return true
  return naacRank(collegeNaac(c)) >= (NAAC_RANK[minGrade] ?? 0)
}

// ── courses ───────────────────────────────────────────────────────────────────

const courseHayCache = new WeakMap<object, string>()

/**
 * Everything a course search should look at. `courses` is empty on nearly every
 * record — the real programme list lives in courses_fees and specializations.
 */
export function courseHaystack(c: College): string {
  const hit = courseHayCache.get(c)
  if (hit !== undefined) return hit
  const cf = c.details?.courses_fees ?? []
  const hay = norm([
    ...(c.courses ?? []),
    ...(c.specializations ?? []),
    ...cf.map(p => p.program),
    ...cf.map(p => p.level ?? p.course_level ?? ""),
    c.stream,
  ].join(" "))
  courseHayCache.set(c, hay)
  return hay
}

/** Free-text course match — every word the user typed must appear. */
export function matchesCourse(c: College, query: string): boolean {
  const words = norm(query).split(" ").filter(Boolean)
  if (words.length === 0) return true
  const hay = courseHaystack(c)
  return words.every(w => hay.includes(w))
}

// ── location ──────────────────────────────────────────────────────────────────

/** The area a college sits in ("Kothrud, Pune, Maharashtra" → "Kothrud"). */
export function collegeArea(c: College): string {
  for (const raw of [c.location]) { // location = clean city line; address is free text
    for (const part of String(raw ?? "").split(",")) {
      const p = part.trim()
      // Skip house numbers, the city itself and the state.
      if (!p || /^\d/.test(p) || /^(delhi|new delhi|noida|gurgaon|gurugram|ghaziabad|faridabad|india)$/i.test(p)) continue
      if (NOT_AN_AREA.test(p)) continue
      return p
    }
  }
  return "Delhi"
}

/** Some records put the institute's own name in `location` — not an area. */
const NOT_AN_AREA = /\b(university|college|institute|school|academy|vidyalaya|vidyapeeth|group|society|trust|campus of)\b/i

/**
 * The location dropdown is built from the data, not hardcoded — so every option
 * offered has colleges behind it. The old hardcoded list offered areas no
 * college was tagged with, which was one reason the filter always came up empty.
 */
export function locationOptions(all: College[], max = 40): string[] {
  const counts = new Map<string, number>()
  for (const c of all) {
    const a = collegeArea(c)
    if (!a || a.length < 3 || NOT_AN_AREA.test(a)) continue
    counts.set(a, (counts.get(a) ?? 0) + 1)
  }
  const top = [...counts.entries()]
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .slice(0, max)
    .map(([area]) => area)
    .sort((x, y) => x.localeCompare(y))
  return ["Any", ...top]
}

export function matchesLocation(c: College, location: string): boolean {
  if (!location || location === "Any") return true
  const needle = norm(location)
  const hay = norm([c.location, c.address, collegeArea(c), ...(c.tags ?? [])].join(" "))
  return hay.includes(needle)
}

// ── fees ──────────────────────────────────────────────────────────────────────

/**
 * Cheapest annual fee. fees_min is 0/absent on ~30 records, so fall back to the
 * per-year fees published in courses_fees before giving up.
 */
export function collegeFeesMin(c: College): number {
  if (c.feesRange?.min) return c.feesRange.min
  const perYear = (c.details?.courses_fees ?? [])
    .map(p => p.fees_per_year || (p.total_fees ? p.total_fees / 4 : 0))
    .filter(n => n > 0)
  return perYear.length ? Math.min(...perYear) : 0
}

/** A budget of 0/unknown must not exclude the college — only real fees do. */
export function matchesBudget(c: College, budget: number, max: number): boolean {
  if (budget >= max) return true
  const min = collegeFeesMin(c)
  return min === 0 || min <= budget
}

// ── placements ────────────────────────────────────────────────────────────────

/** Average package, falling back to the per-programme placement_stats. */
export function collegeAvgPlacement(c: College): number {
  if (c.avgPlacement) return c.avgPlacement
  const stats = c.details?.placement_stats ?? []
  const vals = stats.map(s => s.avg_package).filter(n => Number(n) > 0)
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
}

export function collegeHighestPlacement(c: College): number {
  if (c.highestPlacement) return c.highestPlacement
  const stats = c.details?.placement_stats ?? []
  const vals = stats.map(s => s.highest_package).filter(n => Number(n) > 0)
  return vals.length ? Math.max(...vals) : 0
}

// ── hostel ────────────────────────────────────────────────────────────────────

/** `hostel` is unset on nearly every record; hostel_info.available is the truth. */
export function collegeHasHostel(c: College): boolean {
  if (c.hostel) return true
  return c.details?.hostel_info?.available === true
}

export function collegeHostelFees(c: College): number {
  return c.details?.hostel_info?.fees_per_year ?? 0
}

// ── scholarships ──────────────────────────────────────────────────────────────

export function collegeHasScholarship(c: College): boolean {
  return (c.details?.scholarships?.length ?? 0) > 0
}

export function matchesScholarship(c: College, only: boolean): boolean {
  return !only || collegeHasScholarship(c)
}

// ── entrance exams ────────────────────────────────────────────────────────────

const examCache = new WeakMap<object, Set<string>>()

/**
 * Every exam key linked to a college — from entrance_exams, its published
 * cutoffs and the selection criteria on each programme, all punctuation-free so
 * "MHT-CET" and "MHT CET" are the same key.
 */
export function collegeExams(c: College): Set<string> {
  const hit = examCache.get(c)
  if (hit) return hit
  const set = new Set<string>()
  const add = (v?: string) => {
    for (const part of String(v ?? "").split(/[\/,|+&]| or /i)) {
      const k = normExam(part)
      if (k) set.add(k)
    }
  }
  ;(c.entranceExams ?? []).forEach(add)
  ;(c.details?.cutoffs ?? []).forEach(co => add(co.exam))
  ;(c.details?.courses_fees ?? []).forEach(p => { add(p.selection); add(p.exam) })
  examCache.set(c, set)
  return set
}

/** Tolerant exam match — "MHT-CET" finds "MHT CET" and "MHTCET (PCM)". */
export function matchesExam(c: College, exam: string): boolean {
  if (!exam || exam === "Any") return true
  const want = normExam(exam)
  if (!want) return true
  for (const have of collegeExams(c)) {
    if (have === want || have.includes(want) || want.includes(have)) return true
  }
  return false
}

/** The exam list offered in dropdowns, built from what colleges actually accept. */
export function examOptions(all: College[]): string[] {
  const counts = new Map<string, number>()
  for (const c of all) {
    for (const raw of c.entranceExams ?? []) {
      const label = String(raw).trim()
      if (label && label.length <= 20) counts.set(label, (counts.get(label) ?? 0) + 1)
    }
  }
  const popular = [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([label]) => label)
  return ["Any", ...popular]
}

// ── cutoffs ───────────────────────────────────────────────────────────────────

type CutoffEntry = NonNullable<CollegeDetails["cutoffs"]>[number]

function cutoffField(category: string): "general" | "obc" | "sc" | "st" | "ews" {
  const c = category.toUpperCase()
  if (c === "OBC") return "obc"
  if (c === "SC") return "sc"
  if (c === "ST") return "st"
  if (c === "EWS") return "ews"
  return "general"
}

/**
 * Checks the student's score against a college's published cutoffs — the same
 * numbers shown on its details page. `hasData` is false when the college has no
 * cutoff for that exam, so callers can tell "you missed it" from "unknown".
 */
export function checkCutoff(
  c: College,
  exam: string,
  course: string,
  category: string,
  score: number
): { hasData: boolean; matched: boolean; margin: number } {
  const none = { hasData: false, matched: false, margin: -Infinity }
  const cutoffs = c.details?.cutoffs ?? []
  if (cutoffs.length === 0) return none

  const want = !exam || exam === "Any" ? "" : normExam(exam)
  const relevant = want
    ? cutoffs.filter((co: CutoffEntry) => {
        const have = normExam(co.exam)
        return have === want || have.includes(want) || want.includes(have)
      })
    : cutoffs
  if (relevant.length === 0) return none

  const words = norm(course).split(" ").filter(Boolean)
  const scoped = words.length
    ? relevant.filter((co: CutoffEntry) => {
        const p = norm(co.program)
        return words.every(w => p.includes(w))
      })
    : relevant
  const pool = scoped.length ? scoped : relevant

  const field = cutoffField(category)
  // Reserved-category columns are often blank — fall back to the general cutoff
  // rather than dropping the college out of the results entirely.
  const scores = pool
    .map((co: CutoffEntry) => parseScore(co[field] ?? co.general))
    .filter((n): n is number => n !== null)
  if (scores.length === 0) return none

  const easiest = Math.min(...scores)
  return { hasData: true, matched: score >= easiest, margin: score - easiest }
}

// ── NIRF ──────────────────────────────────────────────────────────────────────

/** NIRF rank from the column, or from the college's own rankings table. */
export function collegeNirf(c: College): number | null {
  if (c.nirfRank != null) return c.nirfRank
  const nirf = (c.details?.rankings ?? []).filter(r => /nirf/i.test(r.agency ?? ""))
  const ranks = nirf.map(r => r.rank ?? parseScore(r.grade)).filter((n): n is number => n != null && n > 0)
  return ranks.length ? Math.min(...ranks) : null
}
