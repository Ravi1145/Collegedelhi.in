import type { Roadmap, RoadmapClass, RoadmapTrack } from "./types"


import class10CommerceFoundation from "./class-10-commerce-foundation.json"
import class10GeneralOlympiad from "./class-10-general-olympiad.json"
import class10JeeFoundation from "./class-10-jee-foundation.json"
import class10NeetFoundation from "./class-10-neet-foundation.json"
import class11Arts from "./class-11-arts.json"
import class11CommerceMaths from "./class-11-commerce-maths.json"
import class11CommerceNoMaths from "./class-11-commerce-no-maths.json"
import class11Pcb from "./class-11-pcb.json"
import class11Pcm from "./class-11-pcm.json"
import class11Pcmb from "./class-11-pcmb.json"
import class12Arts from "./class-12-arts.json"
import class12CommerceMaths from "./class-12-commerce-maths.json"
import class12CommerceNoMaths from "./class-12-commerce-no-maths.json"
import class12Pcb from "./class-12-pcb.json"
import class12Pcm from "./class-12-pcm.json"
import class12Pcmb from "./class-12-pcmb.json"
import class9CommerceFoundation from "./class-9-commerce-foundation.json"
import class9GeneralOlympiad from "./class-9-general-olympiad.json"
import class9JeeFoundation from "./class-9-jee-foundation.json"
import class9NeetFoundation from "./class-9-neet-foundation.json"

export type { Roadmap, RoadmapClass, RoadmapTrack } from "./types"

/**
 * Published roadmaps. Adding one is a two-line change: drop a JSON file in this
 * folder and add it here. Nothing else in the app needs to know.
 */
export const ROADMAPS: Roadmap[] = [
  class10CommerceFoundation as Roadmap,
  class10GeneralOlympiad as Roadmap,
  class10JeeFoundation as Roadmap,
  class10NeetFoundation as Roadmap,
  class11Arts as Roadmap,
  class11CommerceMaths as Roadmap,
  class11CommerceNoMaths as Roadmap,
  class11Pcb as Roadmap,
  class11Pcm as Roadmap,
  class11Pcmb as Roadmap,
  class12Arts as Roadmap,
  class12CommerceMaths as Roadmap,
  class12CommerceNoMaths as Roadmap,
  class12Pcb as Roadmap,
  class12Pcm as Roadmap,
  class12Pcmb as Roadmap,
  class9CommerceFoundation as Roadmap,
  class9GeneralOlympiad as Roadmap,
  class9JeeFoundation as Roadmap,
  class9NeetFoundation as Roadmap,
]

/**
 * The full 20-cell matrix. Classes 9–10 have no streams — the differentiator
 * there is a goal track — so the selector must not offer PCM to a Class 9
 * student. Entries without a published roadmap render as "coming soon" rather
 * than disappearing, which keeps the matrix honest about what exists.
 */
export const TRACKS_BY_CLASS: Record<RoadmapClass, RoadmapTrack[]> = {
  9:  ["JEE Foundation", "NEET Foundation", "Commerce / CA Foundation", "General + Olympiad"],
  10: ["JEE Foundation", "NEET Foundation", "Commerce / CA Foundation", "General + Olympiad"],
  11: ["PCM", "PCB", "PCMB", "Commerce (with Maths)", "Commerce (without Maths)", "Arts / Humanities"],
  12: ["PCM", "PCB", "PCMB", "Commerce (with Maths)", "Commerce (without Maths)", "Arts / Humanities"],
}

export const CLASSES: RoadmapClass[] = [9, 10, 11, 12]

export const CLASS_BLURB: Record<RoadmapClass, string> = {
  9:  "No streams yet — build the foundation and pick a goal track early.",
  10: "Board year, plus the single biggest decision: which stream after Class 10.",
  11: "Stream chosen. This is where the entrance-exam syllabus actually begins.",
  12: "Boards and entrance exams in the same window. Execution year.",
}

export function getRoadmap(slug: string): Roadmap | undefined {
  return ROADMAPS.find(r => r.slug === slug)
}

export function getRoadmapsForClass(cls: RoadmapClass): Roadmap[] {
  return ROADMAPS.filter(r => r.class === cls)
}

/** Every exam name across published roadmaps — drives the exam-focus filter. */
export function allExamFocus(): string[] {
  return [...new Set(ROADMAPS.flatMap(r => r.examFocus))].sort()
}

export function allDifficulties(): string[] {
  return [...new Set(ROADMAPS.map(r => r.difficulty))]
}

/**
 * A matrix cell — published or not. The listing renders both so a visitor can
 * see the whole map rather than only the finished corner of it.
 */
export interface MatrixCell {
  cls: RoadmapClass
  track: RoadmapTrack
  roadmap?: Roadmap
}

export function matrixForClass(cls: RoadmapClass): MatrixCell[] {
  return TRACKS_BY_CLASS[cls].map(track => ({
    cls,
    track,
    roadmap: ROADMAPS.find(r => r.class === cls && r.track === track),
  }))
}
