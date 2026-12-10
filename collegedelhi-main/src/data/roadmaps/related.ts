import type { RoadmapTrack } from "./types"

/**
 * Sidebar cross-links, keyed by track rather than duplicated into every JSON.
 * Course slugs must be real /courses/<slug> pages (see the backend course list).
 * A wrong slug is a 404, so add carefully.
 */

export interface RelatedLink {
  label: string
  href: string
  note?: string
}

const C = (slug: string, label: string, note?: string): RelatedLink => ({
  label, href: `/courses/${slug}`, note,
})

// Real Delhi course pages: btech, mbbs, bba, bca, llb, bcom, mba.
export const RELATED_COURSES: Record<RoadmapTrack, RelatedLink[]> = {
  "PCM": [
    C("btech", "B.Tech", "4 years, via JEE Main / JEE Advanced"),
    C("bca", "BCA", "3 years, computing route"),
    C("mba", "MBA", "After graduation, via CAT"),
  ],
  "PCB": [
    C("mbbs", "MBBS", "5.5 years, via NEET UG"),
    C("btech", "B.Tech (Biotechnology)", "Engineering route with biology"),
  ],
  "PCMB": [
    C("mbbs", "MBBS", "via NEET UG"),
    C("btech", "B.Tech", "via JEE Main"),
    C("bca", "BCA", "3 years"),
  ],
  "Commerce (with Maths)": [
    C("bcom", "B.Com", "3 years, via CUET UG for DU"),
    C("bba", "BBA", "3 years"),
    C("mba", "MBA", "After graduation, via CAT"),
    C("bca", "BCA", "3 years, Maths helps"),
  ],
  "Commerce (without Maths)": [
    C("bcom", "B.Com", "3 years, via CUET UG for DU"),
    C("bba", "BBA", "3 years"),
  ],
  "Arts / Humanities": [
    C("llb", "LLB", "Law route, via CLAT or AILET for the 5-year course"),
    C("bba", "BBA", "Management route"),
  ],
  "JEE Foundation": [
    C("btech", "B.Tech", "The eventual target"),
    C("bca", "BCA", "If computing appeals"),
  ],
  "NEET Foundation": [
    C("mbbs", "MBBS", "The eventual target"),
    C("btech", "B.Tech (Biotechnology)", "Engineering alternative with biology"),
  ],
  "Commerce / CA Foundation": [
    C("bcom", "B.Com", "The usual base degree for CA"),
    C("bba", "BBA", "Management route"),
    C("mba", "MBA", "Later, after graduation"),
  ],
  "General + Olympiad": [
    C("btech", "B.Tech", "If Science pulls"),
    C("bcom", "B.Com", "If Commerce pulls"),
    C("llb", "LLB", "Open from every stream"),
  ],
}

/**
 * Guide and listing pages worth reading alongside a roadmap. These are existing
 * site routes, not blog posts, so they cannot 404 when a post is unpublished.
 */
export const RELATED_READS: Record<RoadmapTrack, RelatedLink[]> = {
  "PCM": [
    { label: "All engineering colleges in Delhi", href: "/colleges?stream=Engineering" },
    { label: "Admission predictor", href: "/admission-predictor", note: "Colleges by your percentile" },
    { label: "Best placement colleges", href: "/best-placement-colleges" },
    { label: "Fees calculator", href: "/delhi-college-fees-calculator" },
  ],
  "PCB": [
    { label: "Medical colleges in Delhi", href: "/colleges?stream=Medical" },
    { label: "Admission predictor", href: "/admission-predictor" },
    { label: "Government vs private colleges", href: "/government-private-colleges" },
    { label: "Fees calculator", href: "/delhi-college-fees-calculator" },
  ],
  "PCMB": [
    { label: "Engineering colleges in Delhi", href: "/colleges?stream=Engineering" },
    { label: "Medical colleges in Delhi", href: "/colleges?stream=Medical" },
    { label: "Compare colleges", href: "/compare" },
  ],
  "Commerce (with Maths)": [
    { label: "MBA & management colleges", href: "/colleges?stream=MBA" },
    { label: "Arts & Science colleges", href: "/colleges?stream=Arts+%26+Science" },
    { label: "ROI calculator", href: "/roi-calculator" },
    { label: "Compare colleges", href: "/compare" },
  ],
  "Commerce (without Maths)": [
    { label: "Arts & Science colleges", href: "/colleges?stream=Arts+%26+Science" },
    { label: "MBA & management colleges", href: "/colleges?stream=MBA" },
    { label: "Fees calculator", href: "/delhi-college-fees-calculator" },
  ],
  "Arts / Humanities": [
    { label: "Law colleges in Delhi", href: "/colleges?stream=Law" },
    { label: "Design colleges in Delhi", href: "/colleges?stream=Design" },
    { label: "Arts & Science colleges", href: "/colleges?stream=Arts+%26+Science" },
    { label: "Compare colleges", href: "/compare" },
  ],
  "JEE Foundation": [
    { label: "Engineering colleges in Delhi", href: "/colleges?stream=Engineering" },
    { label: "Top ranked colleges", href: "/top-ranked-colleges" },
    { label: "College finder", href: "/college-finder" },
  ],
  "NEET Foundation": [
    { label: "Medical colleges in Delhi", href: "/colleges?stream=Medical" },
    { label: "Government vs private colleges", href: "/government-private-colleges" },
    { label: "College finder", href: "/college-finder" },
  ],
  "Commerce / CA Foundation": [
    { label: "Arts & Science colleges", href: "/colleges?stream=Arts+%26+Science" },
    { label: "MBA & management colleges", href: "/colleges?stream=MBA" },
    { label: "ROI calculator", href: "/roi-calculator" },
  ],
  "General + Olympiad": [
    { label: "All colleges in Delhi", href: "/colleges" },
    { label: "AI college finder", href: "/ai-finder", note: "Answer a few questions" },
    { label: "Course finder", href: "/course-finder" },
    { label: "Free counselling", href: "/counselling" },
  ],
}
