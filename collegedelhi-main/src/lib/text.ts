// Shared wording helpers for titles, meta descriptions and money.

/** Admission cycle students are searching for: from 1 August it is next year. */
export function admissionYear(now = new Date()): number {
  return now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear()
}

// "2026" in our templates means "this admission cycle". Real names and ranges (CAT 2026, NIRF 2026, 2026-28) stay.
export const forAdmissionYear = (text: string) =>
  text.replace(/(?<!CAT |NIRF |-|–|\/)\b2026\b(?!\s*[-–]\s*\d)/g, String(admissionYear()))

/** Cut at a word boundary, without leaving a dangling separator. */
export function clip(text: string, max: number): string {
  const s = text.replace(/\s+/g, " ").trim()
  if (s.length <= max) return s
  const cut = s.slice(0, max + 1)
  const at = cut.lastIndexOf(" ")
  return (at > 0 ? cut.slice(0, at) : s.slice(0, max)).replace(/[\s|—–\-,:;&(./+]+$/, "")
}

/** Titles drop whole trailing " | part" segments first, then words. */
export function clipTitle(title: string, max = 60): string {
  let t = title.replace(/\s+/g, " ").trim()
  while (t.length > max && t.lastIndexOf(" | ") > 20) t = t.slice(0, t.lastIndexOf(" | "))
  return clip(t, max)
}

/** Rupees to "₹9.5 LPA". */
export const lpa = (rupees: number) => `₹${(rupees / 100000).toFixed(1).replace(/\.0$/, "")} LPA`
