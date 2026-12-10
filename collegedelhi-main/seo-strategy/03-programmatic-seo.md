# 03 — Programmatic SEO Strategy (100K+ pages, safely)

## The formula matrix

Pages are generated from entity intersections. With the DB in place, the theoretical space:

| Dimension | Count (approx) |
|---|---|
| Cities/localities (NCR) | 20 cities + 40 Delhi localities = 60 |
| Courses | 35 |
| Specializations | ~180 |
| Colleges | ~800 in NCR |
| Exams | 20 |
| Fee bands | 5 (under 1L / 2L / 5L / 10L / above) |
| Facets | ~15 (hostel, girls, govt/private, without-entrance, placement, distance-ed, NAAC A+, …) |

Theoretical combinations exceed 1M. **Publish nothing automatically.** Every page passes the gate:

```
INDEXABLE only if: result_count >= 3
              AND avg(data_completeness of listed colleges) >= 60
              AND unique intro exists (human or reviewed-AI, >= 120 words, entity-specific facts)
```

This is the difference between "programmatic SEO" and what Google's March-2024 scaled-content-abuse policy de-indexes sites for. Collegedunia survives because pages carry real data; GetMyUni-style thin variants keep losing. Be on the right side.

## Rollout tiers

**Tier 1 (M1–M3, ~1,200 pages) — course × city + college subpages**
- `{course}-colleges-{city}`: 35 × 20 = 700 candidates → ~350 will pass the gate.
- College profile subpages for top 100 colleges × 8 tabs = 800.
- These already partially exist as flat routes — migrate onto the template, don't duplicate.

**Tier 2 (M3–M6, ~8,000 pages)**
- Facet layer: `{course}-colleges-{city}/{facet}` — fee bands, `accepting-{exam}`, `with-hostel`, `for-girls`, `government`, `private`, `without-{exam}` (e.g. engineering-without-jee — high-intent, weak competition).
- Specialization × city: `/courses/mba/finance` + `mba-in-finance-{city}` (exists for Delhi — extend to Noida/Gurugram/Ghaziabad only where colleges actually offer it).
- Rankings: `top-10-{course}-colleges-{city}` (35×20, gated), `best-{course}-colleges-{locality}` for the 15 localities with real college density (existing colleges-rohini-delhi pattern).

**Tier 3 (M6–M12, ~40,000 pages)**
- Comparisons: `/compare/{a}-vs-{b}` — generate only for pairs sharing a course + city or both in top-50 NIRF. ~15K meaningful pairs. Auto-generate the data tables; index only pairs with ≥70% field coverage.
- Cutoff archive: `/cutoffs/{college}/{year}` for 5 years × 300 colleges with data.
- Q&A pages from moderated UGC + counselling FAQs (each Q = 1 indexable page once it has an approved expert answer).
- College × course detail: `/colleges/{slug}/mba` for multi-course colleges (fees/cutoff/placement per program).

**Tier 4 (M12+, path to 100K+)**
- Locality PG/hostel pages: `pg-near-{college}` — massive unserved intent, zero national-portal coverage, monetizable.
- Year archives, scholarship detail pages, exam × college (`{exam}-cutoff-for-{college}`), news/guide long tail.

## Template anti-doorway requirements (every programmatic page)

1. **Unique data above the fold:** count, fee range, top-3 by placement — computed, not boilerplate.
2. **Unique intro paragraph** referencing ≥3 entity-specific facts (auto-drafted from DB via Anthropic SDK you already have, human-reviewed for Tier-1 pages, spot-checked below).
3. Comparison table of listed colleges (sortable, SSR HTML).
4. 4–6 FAQs answered from DB facts (with FAQPage schema where eligible).
5. Internal links: parent hub, sibling facets, top college profiles, relevant tool.
6. "Last updated" + data-source citations.
7. Title/H1/meta patterns with variance:
   - Title: `{count} Best {Course} Colleges in {City} 2026 — Fees, Cutoff, Placements`
   - Meta: pull real numbers: `Compare {count} {course} colleges in {city}. Fees ₹{min}–₹{max}, avg package up to ₹{max_avg} LPA. Cutoffs, seats & admission dates.`

## Keeping crawl budget sane

- Sitemap only lists `is_indexable = true` pages, segmented by type (06).
- Non-passing facet URLs return the page (for users) with `noindex,follow` + canonical to parent.
- Pagination: `?page=2` self-canonical (not canonical-to-page-1), with crawlable rel links in HTML.
- Nightly job flips indexability as data grows — pages "earn" their way into the index.
