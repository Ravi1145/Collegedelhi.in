/**
 * Roadmap palette — the site's own navy, not the Online vertical's royal blue.
 * #0A1628 and #1E3A5F are what the rest of CollegeDelhi already uses, so the
 * roadmap section reads as part of the site rather than a bolted-on module.
 */
export const RM = {
  navy:      "#0A1628",   // hero ground, strongest headings
  navyMid:   "#1E3A5F",   // accents, chips, chart bars
  navySoft:  "#EEF2F7",   // tinted panels
  navyLine:  "#D8E0EA",   // borders on tinted panels
  navyText:  "#8FA6C4",   // muted text on navy ground

  orange:    "#F97316",   // CTAs, milestones, highlights
  orangeDark:"#EA580C",
  orangeSoft:"#FFF7ED",
  orangeLine:"#FED7AA",

  green:     "#16A34A",   // salary bars, positive rules
  greenSoft: "#E9F7EF",
  red:       "#B42318",   // don'ts
  redSoft:   "#FDE8E8",

  black:     "#111111",
  grey:      "#64748B",
  line:      "#E5E7EB",
  cream:     "#F8FAFC",
  white:     "#FFFFFF",
} as const

/** Ordered chart series colours — navy first, then supporting tones. */
export const CHART_SERIES = ["#1E3A5F", "#F97316", "#16A34A", "#64748B", "#9A3412", "#0A1628"] as const

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const
