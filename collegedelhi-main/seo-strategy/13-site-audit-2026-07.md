# 13 — Full Site SEO Audit (2026-07-08)

**Method:** programmatic crawl of all 194 sitemap URLs on the local build (title/meta/H1/canonical/JSON-LD/word-count per page), GSC live data via Windsor MCP (June 2026), live production checks (robots.txt, redirects, sitemap). Volumes/difficulty labels are *Directional* unless GSC-confirmed.

## Executive summary

The site's technical and on-page foundation is **strong**: after this session's fixes, all 194 sitemap URLs return 200, every page has a unique title, meta description, exactly one H1, a canonical, JSON-LD schema, and 350+ words. robots.txt on production explicitly allows Google + all AI crawlers (GPTBot, ClaudeBot, PerplexityBot — GEO-ready), and host/https redirects resolve cleanly to `www`. The constraint is not technical SEO — it is **age (1 month in the index), authority (few backlinks), and CTR** (page-1 impressions, near-zero clicks). Top 3 priorities: (1) deploy these fixes to production, (2) win clicks on the ~15 queries already ranking 4–12, (3) build depth/authority per the strategy roadmap (docs 05, 10, 12).

## Fixed during this audit

| Issue | Severity | Status |
|---|---|---|
| 5 sitemap URLs 404 (stale compare-pair slugs in `sitemap.ts` + `compare/[pair]` TOP_PAIRS) | CRITICAL | ✅ fixed, 13/13 pairs 200 |
| 2 money-page titles over 65 chars (government-colleges, hostel page) | MEDIUM | ✅ trimmed |
| (Previous session: FMS fee wrong in 45+ files, Pune contamination, IPU misclassification, 36 broken FMS profile links) | CRITICAL | ✅ fixed |

## Remaining on-page issues

| Page group | Issue | Severity | Fix |
|---|---|---|---|
| ~26 pages: college profiles (`/colleges/dtu-delhi` 84ch), courses (`/courses/mbbs` 87ch), blogs, compare pairs | Titles exceed ~65 chars → SERP truncation | MEDIUM | Template-level: shorten title patterns in `colleges/[slug]`, `courses/[slug]`, `compare/[pair]` generateMetadata (use short_name, drop redundant suffixes) |
| ~60 pages | Stale "2025" mentions (mostly legitimate exam-cycle refs: "CAT 2025") | LOW | Review at 2027-cycle refresh; keep genuine dates |
| A few pages | Meta desc <70 chars (e.g. low-fee-colleges-delhi) or >165 | LOW | Batch-polish descriptions with numbers/CTA |
| Sitewide | `sitemap.ts` uses one fixed `lastModified` for all pages | MEDIUM | Wire real per-page dates (backend `updated_at`); split into segmented sitemap index (per doc 06) |
| Homepage | Claims "50K+ Student Reviews" (site has no review system yet) | HIGH (trust) | Change to a truthful stat — false claims undercut E-E-A-T everywhere else |
| Homepage carousel | Lists IIM Ahmedabad (not a Delhi college) | LOW | Remove or replace with a Delhi entity |
| Sitewide | College links vs backend slugs (beyond FMS) | HIGH | Pending background task `task_8b16b2c1` |

## Technical SEO checklist

| Check | Status | Details |
|---|---|---|
| HTTPS + host canonicalization | ✅ Pass | http/apex → 308 → `https://www.` (matches GSC property + canonicals) |
| robots.txt | ✅ Pass | Google/Bing/AI bots allowed; /api/, /admin/ disallowed |
| XML sitemap | ✅ Pass (after fix) | 194 URLs, 0 errors in GSC, fetched daily; deploy needed to update prod |
| Canonicals, hreflang | ✅ Pass | en-IN + x-default on every page |
| Titles/descriptions/H1 | ✅ Pass | 100% coverage, 0 duplicates |
| Structured data | ✅ Pass | JSON-LD on every page (FAQ, Breadcrumb, ItemList, College) |
| Thin content | ✅ Pass | 0 pages under 350 words |
| Broken internal links | ⚠️ Warning | FMS fixed; full slug audit pending (task chip) |
| lastmod accuracy | ⚠️ Warning | Single hardcoded date sitewide |
| Core Web Vitals (field) | ⏳ No data | CrUX needs more traffic; Lighthouse budgets per doc 06 |
| Indexation | ⏳ Early | ~1 month of GSC history; watch Coverage weekly |

## Keyword opportunities (GSC-confirmed where marked ✔)

| Keyword | Difficulty | Opportunity | Current pos | Intent | Action / page |
|---|---|---|---|---|---|
| cheapest mba college in delhi ✔ | Low | **High** | 9–10.5 | Commercial | low-fees-mba page (rebuilt — now the best answer online: FMS govt table) |
| mba colleges in delhi under 5 lakhs ✔ | Low | **High** | 9.6 | Trans | same |
| hindu college delhi admissions ✔ | Med | **High** | 4.6 | Nav/Trans | Hindu profile — add admission dates table, FAQ |
| igdtuw vs nsut / vs dtu ✔ | Low | **High** | 5.3–10.3 | Commercial | compare pages + IGDTUW cluster (unowned niche) |
| {college} nirf ranking 2026 ✔ | Low | **High** | 9.2–12 | Info | NIRF answer blocks on profiles + /nirf-insights |
| colleges in delhi with hostel ✔ | Low | **High** | 10.3 | Trans | title fixed; add hostel-fee table depth |
| ipu colleges list ✔ | Med | **High** | 23→ | Nav | rebuilt page; time-critical for July counselling |
| engineering colleges cutoff 2026 ✔ | Med | Med | 7.7 | Info | cutoff hub + predictor |
| fore vs lbsim ✔ | Low | Med | 8 | Commercial | existing page — deepen table |
| bcom hons colleges delhi (re-target) ✔ | Med | Med | 50→ | Commercial | re-targeted to Delhi intent this session |
| best mba colleges in delhi | High | Med (defend) | — | Commercial | flagship listing; refresh quarterly |
| mba colleges in noida / gurugram / ghaziabad | Med | High | — | Commercial | existing pages; add depth + inlinks |
| btech without jee delhi | Low | High | — | Trans | existing page; season peak Jun–Aug |
| pg near dtu / hostels near {college} | Very Low | High (moat) | — | Local | new page type (strategy tier 4) |
| jamia mba fees / jamia vs du | Low | Med | — | Info | jamia-mba page + new compare |

## Content gaps (top of doc-04 backlog, unchanged priorities)

1. **IGDTUW women-in-engineering cluster** — 5 GSC queries surfacing, zero competitor focus. Quick win.
2. **DU North Campus college profiles** (SRCC, LSR, Miranda, Hansraj, Stephen's) — clone Hindu College depth. Moderate.
3. **IPU counselling 2026 live hub** — seasonal, this month. Quick win → high traffic.
4. **Cutoff archive pages** (5-year, per college) — substantial; the citation moat.
5. **PG/hostel near campus pages** — substantial; unowned intent + monetizable.

## Competitor snapshot (Directional — no paid tool connected)

| Dimension | CollegeDelhi | Collegedunia/Shiksha (leaders) | Verdict |
|---|---|---|---|
| Delhi-specific depth per page | Growing; local data planned | Templated national slices | **Winnable** |
| Technical/on-page hygiene | Clean (this audit) | Mixed, legacy bloat | Even/ahead |
| Domain authority & backlinks | ~new domain | 10+ yrs, 10K+ ref domains | Far behind — see doc 10 PR plan |
| Reviews/UGC | None yet | Millions | Behind — roadmap M9 |
| AI-crawler openness | All allowed, clean facts | Partial | Ahead |

## Prioritized action plan

**Quick wins (this week)**
1. **Deploy to production** — every fix in this session is local until deployed. Impact: high, effort: minutes.
2. Fix homepage "50K+ Student Reviews" false stat + IIM-A carousel entry. Impact: trust, effort: 30 min.
3. Run the pending slug-audit task (chip `task_8b16b2c1`). Impact: high, effort: ~1 hr agent run.
4. Shorten title templates in `colleges/[slug]`, `courses/[slug]`, `compare/[pair]`. Impact: CTR, effort: 1–2 hrs.
5. Resubmit sitemap in GSC after deploy; request indexing on the 8 rebuilt money pages.

**Strategic (this quarter)** — per docs 05/10/11/12: DU profile depth program → IGDTUW cluster → IPU counselling hub (do in July!) → real `lastModified` + segmented sitemaps → Q1 PR dataset (Delhi NCR Placement Report) → reviews system design.
