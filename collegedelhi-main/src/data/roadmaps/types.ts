/**
 * Roadmap content model.
 *
 * One roadmap = one (class, track) pair. Classes 9–10 have no streams, so the
 * differentiator there is a goal *track* (JEE Foundation, NEET Foundation …);
 * classes 11–12 use the real board streams. Both live in the same shape so the
 * listing, the filters and the detail page never branch on class.
 *
 * Content is data, not markup — a writer edits the JSON, nobody touches a
 * component. Keep `lastUpdated` honest: exam dates and salary bands go stale
 * every admission cycle and the page shows this date to the reader.
 */

export type RoadmapClass = 9 | 10 | 11 | 12

/** Classes 9–10: goal tracks. Classes 11–12: board streams. */
export type RoadmapTrack =
  // 9–10
  | "JEE Foundation"
  | "NEET Foundation"
  | "Commerce / CA Foundation"
  | "General + Olympiad"
  // 11–12
  | "PCM"
  | "PCB"
  | "PCMB"
  | "Commerce (with Maths)"
  | "Commerce (without Maths)"
  | "Arts / Humanities"

export type Difficulty = "Moderate" | "High" | "Very High"

export interface TimelineBlock {
  /** "Apr–Jun" — the four quarters of an Indian academic year. */
  period: string
  /** What the school syllabus demands in this window. */
  school: string
  /** Competitive-exam prep that should run in parallel. */
  prep: string
  /** The one checkpoint that says you are on track. */
  milestone: string
}

export interface ExamTarget {
  name: string
  /** When the exam happens, in plain words. */
  when: string
  /**
   * The same window as month numbers (1–12), for the calendar strip. Kept
   * explicit rather than parsed out of `when` — "two sessions, January and
   * April" is not something a regex should be guessing at.
   */
  months: number[]
  eligibility: string
  /** Why this exam matters for this particular track. */
  why: string
  /** Internal link to the exam page, when we have one. */
  href?: string
}

export interface CareerPath {
  role: string
  /** Entry-level band. Ranges, never point figures — they age badly. */
  salary: string
  path: string
}

export interface SubjectGroup {
  core: string[]
  optional: string[]
  /** Board-specific caveats (SSC vs CBSE vs ICSE). */
  boardNote: string
}

/**
 * How the study week should actually be split. Percentages, summing to 100 —
 * this is guidance from counsellors, not an official board weightage, and the
 * page says so.
 */
export interface StudySplit {
  subject: string
  percent: number
}

export interface FaqItem {
  question: string
  answer: string
}

export interface Roadmap {
  slug: string
  class: RoadmapClass
  track: RoadmapTrack
  title: string
  /** One-line hook used on the card and in the meta description. */
  tagline: string
  forWhom: string
  duration: string
  difficulty: Difficulty
  /** Drives the "exam focus" filter on the listing. */
  examFocus: string[]
  subjects: SubjectGroup
  /** Suggested study-time split, rendered as a donut. Must sum to 100. */
  studyMix: StudySplit[]
  timeline: TimelineBlock[]
  exams: ExamTarget[]
  careers: CareerPath[]
  /** Delhi NCR colleges this track feeds into — our actual differentiator. */
  delhiColleges: { name: string; href: string; note: string }[]
  dos: string[]
  donts: string[]
  mistakes: string[]
  faqs: FaqItem[]
  /** ISO date. Shown on the page — stale dates cost trust. */
  lastUpdated: string
}
