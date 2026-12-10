# 12 — GSC Baseline & Fastest-Wins Worklist (LIVE DATA)

**Source:** Google Search Console via Windsor.ai MCP, property `https://www.collegedelhi.com/`, pulled 2026-07-07. Status: **Confirmed** (upgrades the *Directional* labels in docs 00/04/11).

## Baseline

| Metric | Value | Reading |
|---|---|---|
| Data window | June 2026 only | Site is ~1 month old in search — everything ahead is greenfield |
| Clicks / Impressions (Jun) | 10 / 1,280 | Pre-traffic phase; impressions are the signal to watch |
| Avg position | 17.2 | Google is already testing pages on pages 1–2 |
| Sitemap | 194 URLs, 0 errors, fetched daily (last: today) | Technical pipeline healthy |

## What the data validates (strategy confirmations)

1. **College profiles rank fast:** `/colleges/hindu-college-university-of-delhi` sits at **pos 4.6** for "hindu college delhi admissions" (52 impr) within weeks. → The Tier-1 college-profile depth program is the right first bet.
2. **Comparisons work:** `/compare/igdtuw-delhi-vs-nsut-delhi` at **pos 7.5** (152 impr); queries "igdtuw vs nsut" pos 5.3, "nsut or igdtuw which is better" pos 9.7, "fore vs lbsim" pos 8. → Green light for the comparison generator.
3. **Fee-intent pages get impressions immediately:** `/low-fees-mba-colleges-delhi` is the top page (187 impr, 4 clicks); "cheapest mba" pos 9.3, "mba colleges in delhi under 5 lakhs" pos 9.6. → Fee-band facet tier is validated.
4. **"NIRF ranking 2026" queries** (igdtuw pos 9.2, nsut pos 11.8) → the `/nirf-insights` asset has legs; add per-college NIRF answer blocks.
5. **Hostel intent:** `/colleges-in-delhi-with-hostel` pos 10.3 (114 impr), "delhi college hostel" pos 9.8. → Facility facets validated.

## The problem found

**CTR ≈ 0 on page-1 rankings.** ~15 queries sit at positions 4–12 with zero clicks. Part is site newness (no brand recognition), but titles/snippets are not earning the click.

**Mis-targeted page:** `/courses/bcom-hons-delhi` earns impressions for *national generic* queries ("b com honours degree" pos 86, "bcom hons course" pos 79, 117 impr total) it can never win and doesn't want. The page reads as a generic course explainer instead of a Delhi listing.

## Fastest-wins worklist (do in this order)

| # | Action | Target | Evidence |
|---|---|---|---|
| 1 | Rewrite title/meta with concrete numbers on: low-fees-mba, colleges-with-hostel, government-colleges, igdtuw-vs-nsut, hindu-college profile. Pattern: `MBA in Delhi Under ₹5 Lakh: 18 Colleges, Fees & Placements (2026)` | CTR 0→2%+ on ~600 impr/mo | 15 page-1 queries, 0 clicks |
| 2 | Deepen `/low-fees-mba-colleges-delhi`: full fee table w/ sources, under-3L/under-5L sections, ROI links, FAQs ("cheapest mba college in delhi" pos 10.5 → top 3) | #1 traffic page today | 187 impr, 6 query variants |
| 3 | Fix `/courses/bcom-hons-delhi`: retitle "BCom (Hons) Colleges in Delhi — Cutoffs, Fees 2026", lead with Delhi college table (SRCC/Hindu/LSR cutoffs), cut generic national copy | Delhi-intent queries only | pos 50–93 on wrong queries |
| 4 | Clone the Hindu College profile depth to SRCC, LSR, Miranda, Hansraj, St. Stephen's + all DU North Campus | Replicate the one proven ranking | Hindu pos 4.6 in <1 month |
| 5 | Build the IGDTUW cluster: igdtuw-vs-dtu, igdtuw profile depth, igdtuw-nirf answer block ("igdtuw vs dtu vs nsut" pos 10.3, "nirf ranking of igdtuw" pos 12) | Own the women-in-engineering niche — zero competitor focus | 5 igdtuw queries surfacing |
| 6 | Add NIRF-2026 answer blocks (40-word citable stat + table) to nsut, igdtuw, dtu profiles + nirf-insights | "{college} nirf ranking 2026" family | pos 9–12 currently |
| 7 | Internal links: every new DU/engineering profile links to the 5 pages in row 1 | Push pos 8–12 → top 5 | per 09-internal-linking.md |
| 8 | `/ipu-colleges-delhi` at pos 23 ("ipu colleges" pos 70): needs the full affiliated-college table + counselling dates to be competitive in the July IPU season — do before counselling peaks | Seasonal, time-critical | 105 impr already |

## Monitoring cadence (update 11's plan)
- Weekly: re-pull this query set via MCP; track the 15 fastest-win queries' positions + CTR.
- Monthly: impressions growth by page template (profile vs listing vs compare) → decides which tier gets build capacity.
- Flag: any new query family with ≥20 impr and no dedicated page → candidate for next programmatic batch.
