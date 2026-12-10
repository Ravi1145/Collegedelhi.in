# 01 — Information Architecture, URL Structure, Navigation

## Design principles

1. **Entity-first, keyword-second.** Every URL maps to a real entity (college, course, city, exam) or a defensible entity intersection. Keyword-only pages with no entity behind them are what Google's scaled-content policy targets.
2. **Hybrid URL model.** Keep the existing flat money URLs (`/mba-colleges-delhi`) — they're already indexed and match search phrasing. New scale comes from dynamic patterns. Never run two URLs for the same intent: the facet engine must canonicalize.
3. **Max depth 3 clicks from homepage** to any money page; breadcrumbs on everything.

## Site hierarchy

```
Home
├── Colleges (hub)                     /colleges
│   └── College profile                /colleges/{college-slug}
│       ├── Courses & Fees             /colleges/{slug}/courses-fees
│       ├── Admission 2026             /colleges/{slug}/admission
│       ├── Cutoff                     /colleges/{slug}/cutoff
│       ├── Placements                 /colleges/{slug}/placements
│       ├── Reviews                    /colleges/{slug}/reviews
│       ├── Hostel & Campus            /colleges/{slug}/hostel
│       ├── Scholarships               /colleges/{slug}/scholarships
│       ├── Gallery                    /colleges/{slug}/gallery
│       └── Q&A                        /colleges/{slug}/qna
├── Universities (hub)                 /universities → /universities/{slug} (+ affiliated colleges list)
├── Courses (hub)                      /courses
│   ├── Course guide                   /courses/{course-slug}            (what is BTech, career, salary)
│   └── Specialization                 /courses/{course}/{specialization}  e.g. /courses/mba/finance
├── Cities (hub)                       /city/{city-slug}                 (education profile of the city)
├── Listings (the programmatic core — flat URLs, template-driven)
│   ├── {course}-colleges-{city}       /mba-colleges-noida
│   ├── + facet                        /mba-colleges-noida/under-5-lakh
│   │                                  /btech-colleges-delhi/accepting-jee-main
│   │                                  /bba-colleges-gurugram/with-hostel
│   └── type facet                     /private-engineering-colleges-delhi-ncr
├── Compare                            /compare (tool) + /compare/{a}-vs-{b} (landing pages)
├── Exams (hub)                        /exams → /exams/{exam-slug}
│   └── subpages: syllabus, dates, cutoff, counselling, accepting-colleges
├── Rankings                           /rankings/{list-slug}   e.g. /rankings/top-10-mba-colleges-delhi
├── Admissions                         /admission-2026/{city|course}     (seasonal, updated yearly at same URL)
├── Scholarships                       /scholarships → /scholarships/{slug}
├── Cutoffs archive                    /cutoffs → /cutoffs/{college}/{year}
├── Tools                              /predictor, /roi-calculator, /fees-calculator,
│                                      /placement-comparator, /ai-finder, /admission-predictor
├── Content                            /blog/{slug}, /news/{slug}, /career-guides/{slug}
├── Community                          /qa/{question-slug}, /reviews, /events
└── Trust pages                        /about, /editorial-policy, /data-methodology, /advertising-disclosure
```

## URL rules

- Lowercase, hyphens, no trailing slash, no parameters on indexable pages (filters that don't merit a page stay as `?param` + `noindex,follow` or canonical to parent).
- Year pages: keep **evergreen URL**, update content yearly (`/colleges/dtu/cutoff` shows all years, latest first; `?year=2024` canonicals to it). Exception: `/admission-2026/...` seasonal campaign pages — 301 to next year's page each cycle.
- One facet per URL path segment, max **one facet deep** in indexable URLs (`/mba-colleges-delhi/under-5-lakh` ✓; `/mba-colleges-delhi/under-5-lakh/with-hostel` = noindex, tool-only). Two-facet combos almost never have search demand and explode the index.
- Comparison URLs alphabetical by slug to prevent duplicates: `/compare/dtu-vs-nsut` (nsut-vs-dtu 301s to it).

## Navigation

**Header (mega-menu, server-rendered HTML links — crawlable):**
- Colleges → by city (10 links) / by course (10) / by type (Govt, Private, Deemed, Women's)
- Courses → UG / PG / Diploma columns with top 8 each
- Exams → CUET, JEE Main, CAT, IPU CET, CLAT, NEET, MAT, XAT
- Rankings, Compare, Tools, Latest (blog/news)
- Persistent search (Fuse.js already present) + "Get Free Counselling" CTA

**Footer (rotating link modules, ~100 links max, grouped):** Top colleges by city · Top courses in Delhi · Exams · Tools · Trust pages. Rotate the long-tail module quarterly by priority-keyword tranche.

**Breadcrumbs:** Home › Colleges › Delhi › DTU › Cutoff — with BreadcrumbList schema (07).

## Migration notes for existing routes

- Existing ~150 flat routes stay at their URLs but should render through the **shared listing template** (one component, data-driven) instead of 150 bespoke page.tsx files. Route groups or a catch-all with a slug→config map (`seoPages.ts` already hints at this) — that turns 150 maintenance points into 1.
- `dtu-vs-nsut`-style root comparisons: keep URLs, alias into `/compare/*` template internally; add canonical from any duplicates.
- `city/[city]` becomes the city hub; the flat `colleges-gurugram` style listing pages link up to it.
