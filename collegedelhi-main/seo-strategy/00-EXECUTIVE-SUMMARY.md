# CollegeDelhi.com — Master SEO + GEO Strategy (Executive Summary)

**Goal:** #1 education portal for Delhi NCR within 12–24 months, outranking Collegedunia, Shiksha, Careers360, CollegeDekho, GetMyUni, Leverage Edu, CollegeSearch, UniversityKart, KollegeApply on Google, AI Overviews, ChatGPT, Gemini, Perplexity.

**Date:** 2026-07-07
**Data sources used:** local codebase audit (Next.js 16 / React 19 stack, existing routes, data layer, prior GEO/schema/sitemap reports). No live GSC/GA4/Ahrefs/Apify data was available — all volume/traffic figures in this package are labeled *Directional* until verified.

---

## The one strategic insight that matters most

The incumbents (Collegedunia, Shiksha, Careers360) win on **breadth across all of India**. None of them can win on **depth for Delhi NCR** — their Delhi pages are templated slices of a national database. CollegeDelhi.com's winnable position is:

> **The only site where every Delhi NCR college page is deeper, fresher, more local, and more citable than the same college's page on any national portal.**

That means: metro-station-level local data, 5-year cutoff/placement trends, ROI math, hostel/PG intel around each campus, and original datasets nobody else has. National portals structurally cannot match this without rebuilding their product for one region.

## Current state (confirmed from codebase)

| Asset | Status |
|---|---|
| Stack | Next.js 16, React 19, Tailwind 4, PWA — ideal for SSR/ISR SEO |
| Routes | ~150 hand-built keyword landing pages (course×city, comparisons, tools) |
| Dynamic routes | `colleges/[slug]`, `city/[city]`, `courses/[slug]` exist |
| Data layer | TS files: colleges, courses, cutoffs, exams, blog calendar, keyword clusters |
| Tools | Predictor, ROI calculator, fees calculator, placement comparator, AI finder |
| Technical | `robots.ts`, `sitemap.ts` present; prior schema/sitemap/GEO reports exist |
| AI | Anthropic SDK integrated (powers /ask, /ai-finder) |

**The bottleneck:** hardcoded route folders cap out at a few hundred pages. Scaling to 100K+ requires moving keyword pages onto **data-driven dynamic templates** backed by a real database (see 02-database-schema.md), with quality gates so scaled pages never trip Google's scaled-content-abuse policy.

## Priority matrix

**MUST FIX NOW (Weeks 1–4) — Impact 5**
1. Migrate flat keyword routes → programmatic `[course]-colleges-[city]` dynamic template with a facet engine (03-programmatic-seo.md). Keep existing URLs — 301 only if URLs change.
2. Move college/course/cutoff data from TS files → database + admin pipeline (02). Content freshness is the #1 ranking factor in this vertical.
3. Complete JSON-LD coverage per page type (07) + fix anything flagged in the existing SCHEMA-REPORT.md.
4. Publish the **facts layer** for GEO: per-college fact tables, `llms.txt`, citable stat blocks (08).

**HIGH IMPACT NEXT (Months 2–4)**
5. College page depth program: 30+ data fields per college, 5-yr cutoffs/placements, nearest-metro, hostel/PG map (05).
6. Internal linking engine — automated related-links from the entity graph (09).
7. Comparison page generator (thousands of X-vs-Y pages, gated on data completeness).
8. Original data assets for links: Delhi NCR Placement Report, ROI Index, Cutoff Archive (10).

**STRATEGIC BUILD (Months 4–12)**
9. Reviews + Q&A UGC system (moderated) — the moat Collegedunia has and you don't.
10. Exam hub (CUET/JEE/CAT/IPU-CET) with counselling-season live coverage.
11. Scale programmatic tiers 2–3 (fee-band, exam-accepting, facility facets) as data permits.
12. Digital PR cadence: one original dataset per quarter.

**MONITOR:** rankings on 50 money keywords weekly, GSC coverage weekly, CWV monthly, AI-citation share monthly (ask ChatGPT/Perplexity/Gemini the top 25 questions, log which site is cited).

## 12-month outcome model (Directional — verify with GSC after month 1)

| Milestone | Month | Basis |
|---|---|---|
| 1,000 indexable quality pages | M3 | programmatic tier 1 + college depth |
| 10,000 pages, 50K organic visits/mo | M6 | tiers 2–3 + comparisons |
| Top-3 on 30% of Delhi money keywords | M9 | depth + links + freshness |
| 100K+ pages, 500K visits/mo, AI-citation leader for "delhi college" queries | M12–18 | full facet matrix + UGC + PR authority |

**Risk called out honestly:** these are targets, not guarantees. The two failure modes to avoid are (a) publishing thin programmatic pages before data depth exists, and (b) neglecting E-E-A-T (author/editorial signals) in a YMYL-adjacent vertical.

## Package contents

| File | Covers (of the 21 requested outputs) |
|---|---|
| 01-information-architecture.md | IA, URL structure, navigation |
| 02-database-schema.md | Database schema |
| 03-programmatic-seo.md | Programmatic strategy, 100K page math |
| 04-keyword-topical-map.md | Topical map, keyword clusters |
| 05-content-templates-calendar.md | Content templates, 12-month calendar |
| 06-technical-seo-cwv.md | Technical checklist, CWV plan, GSC + GA4 checklists |
| 07-schema-jsonld.md | Schema implementation plan |
| 08-geo-ai-search.md | GEO/AI-search strategy |
| 09-internal-linking.md | Internal linking framework |
| 10-backlinks-digital-pr.md | Backlink roadmap |
| 11-roadmap-kpis-weekly-plan.md | 12-mo SEO roadmap, AI feature roadmap, KPI dashboard, weekly plan |
| 12-gsc-baseline-worklist.md | **LIVE GSC baseline (Jun 2026) + evidence-backed fastest-wins worklist** |
