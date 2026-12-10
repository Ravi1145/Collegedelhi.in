# 05 — Content Templates & 12-Month Publishing Calendar

## Template A: College profile (the flagship — must beat Collegedunia's version)

Section order (overview page; heavy sections split to subpage tabs, each its own URL):

1. **Header:** name, logos, NAAC/NIRF badges, city+locality, type, est. year, ★ rating (aggregate of approved reviews), CTA (brochure/counselling).
2. **Fact box (GEO-critical, first 200 words):** 8–10 rows — approvals, courses count, fee range, avg/highest package (latest year, cited), campus size, hostel Y/N, nearest metro + distance. This block is what AI engines quote.
3. Highlights table (year-specific: "DTU Highlights 2026").
4. Courses & fees table (per program: seats, fee, exam, duration) → links to course tab.
5. Admission process + important dates (from exams table — auto-fresh).
6. Cutoff summary: latest year headline + 5-year trend chart (recharts is already in the stack) → cutoff tab.
7. Placements: 5-yr avg/highest/median chart, top recruiters logos, per-branch table → placements tab.
8. **Local intel (the moat):** nearest metro with walking time, airport/railway distance, mapped PGs/hostels with rent bands, coaching centers, food spots. National portals have none of this.
9. Scholarships table. 10. Infrastructure & hostel (fees, mess, rules). 11. Reviews (verified badge, pros/cons aggregated). 12. Pros & Cons (editorial, sourced). 13. ROI analysis (fee vs 3-yr avg package → payback years — link ROI calculator). 14. FAQs (8–12, from question bank). 15. Related: similar colleges, comparisons ("DTU vs NSUT"), city hub, course hubs.
16. **Byline block:** author + reviewer with credentials, "Data verified: {date}", source list (official placement report links, JoSAA/IPU counselling PDFs).

## Template B: Listing page (`{course}-colleges-{city}`)
1. H1 + computed summary sentence (count, fee range, top college by placement).
2. Key stats strip: # colleges, fee range, exams accepted, avg package range.
3. **Ranked table** (rank, college, fees, cutoff snapshot, avg package, rating) — sortable, SSR.
4. Per-college cards (top 10) with 2-line editorial note each.
5. Methodology note (how ranking is computed — trust + citability).
6. Facet links (under-5-lakh, with-hostel, accepting-X) as HTML chips.
7. How-to-choose decision framework (course-specific, ~200 words). 8. FAQs. 9. Related links block.

## Template C: Comparison (`/compare/{a}-vs-{b}`)
Verdict summary first ("Choose X if… Choose Y if…") → side-by-side table (25+ rows: fees, cutoffs, placements 3-yr, hostel, metro, NIRF, reviews) → per-dimension analysis (placements, fees/ROI, campus, cutoff difficulty) → who should pick which (persona-based) → FAQs → both colleges' profile links + 4 sibling comparisons.

## Template D: Exam hub (`/exams/{slug}`)
Dates table (live-updated), pattern, syllabus accordion, accepting-colleges list (from program_exams → links to listing facets), cutoff trends, counselling process, predictor CTA, FAQs, news feed.

## Editorial/E-E-A-T standards (all templates)
- Named author + named reviewer (education counsellor/alumnus) with credential lines and author pages.
- Every number carries a source; official sources only for fees/cutoffs/placements.
- "Last updated" honest (content-change based, not cosmetic).
- AI-assisted drafting (Anthropic SDK) is allowed for intros/FAQ phrasing **from DB facts only**; human review required before indexing; publish an AI-usage note in /editorial-policy.

## 12-month publishing calendar

Cadence: **8 data pages : 4 guides : 2 news/wk minimum** (news daily in counselling season).

| Month | Programmatic focus | Editorial focus (guides/blog) | Seasonal campaign |
|---|---|---|---|
| M1 Jul | Migrate flat routes to template; top-50 college profiles deep | How-to-choose guides ×4 (BTech/MBA/BBA/BCom Delhi) | IPU/JoSAA counselling live coverage, cutoff updates daily |
| M2 Aug | Next 100 college profiles; fee-band facets | Spot-round & lateral entry guides; "colleges still accepting applications" (huge Aug intent) | Late-admission tracker |
| M3 Sep | Exam-facet pages (accepting-CAT/CUET/JEE) | CAT prep×Delhi MBA content cluster; scholarship deadline roundup | CAT registration push |
| M4 Oct | Comparison generator v1 (top 500 pairs) | Placement-season explainers; "day in the life" college features (UGC) | XAT/CMAT registrations |
| M5 Nov | Cutoff archive pages (5-yr) | CAT day content; answer-key analyses; percentile→college guides | CAT exam week — publish within hours |
| M6 Dec | Specialization×city pages | Year-in-review: **Delhi NCR Placement Report 2026 (PR asset)** | CLAT; next-cycle research content |
| M7 Jan | Locality pages (Rohini, Dwarka, North Campus…) | CAT result day tools + "call predictor" content; JEE S1 coverage | MBA admission campaigns |
| M8 Feb | PG/hostel-near-college pages v1 (top 50 campuses) | CUET application guides; board-exam-adjacent content | CUET applications |
| M9 Mar | Q&A platform launch; seed 500 expert answers | **Delhi College ROI Index (PR asset #2)**; girls-safety & hostel guides | JEE S2 |
| M10 Apr | Comparisons tier 2; scholarship detail pages | Board results reaction content; stream-selection guides | Results season — peak traffic |
| M11 May | Refresh ALL listing pages with 2027 data | CUET/JEE prep-to-college pipelines; "predicted cutoffs 2027" | Admission season opens |
| M12 Jun | Full audit; prune/merge underperformers | **Cutoff Trends Report (PR asset #3)**; counselling guides refresh | JoSAA/IPU/CUET counselling live |

Evergreen refresh rule: every money page re-verified within 30 days before its seasonal peak; `verified_at` updated only on real verification.
