# 09 — Internal Linking Framework

Goal: every page reachable ≤3 clicks; link equity flows from content → listings → college profiles (money); automated from the entity graph so it scales with programmatic tiers.

## The link graph (generated from DB relations, not hand-curated)

```
College profile links to:
  ↑ city hub, university page, course hubs (per program)
  → 4–6 similar colleges (same city+course, adjacent fee band — computed)
  → 3–4 comparisons it appears in (highest-traffic pairs first)
  → exam pages for accepted exams, scholarships listed
  → tools pre-filled (predictor?college=dtu, roi-calculator?college=dtu)
  → 2–3 relevant guides (tagged by college/course)

Listing page links to:
  ↑ course hub, city hub
  → every listed college profile (the core equity flow)
  → sibling facets (chips), sibling cities (same course), sibling courses (same city)
  → 1–2 pillar guides + relevant tool

Guide/blog links to:
  → 1 primary money page (the "job" of the article — required field in CMS)
  → 2–4 college profiles/listings mentioned, related guides
Exam page → accepting-college listings (per city), predictor, counselling guides
Q&A page → the college/course/exam entities it concerns
```

## Rules

1. **Contextual > modular:** links inside sentences/tables outrank footer blocks. The ranked table on listings is the main equity channel — real `<a href>` in SSR HTML, never JS-router-only navigation (Next `<Link>` renders `<a>` — fine).
2. Descriptive anchors, varied naturally from entity names: "DTU B.Tech cutoff", "MBA colleges in Noida under ₹5 lakh" — never "click here", never sitewide-identical exact-match anchors.
3. Related-links modules capped at 12 links; computed by (same city + same course + fee proximity + data completeness), cached nightly.
4. **Orphan guard:** nightly job — every indexable page must have ≥3 internal inlinks; new programmatic pages auto-added to parent hub + 2 sibling pages on publish.
5. Priority pages get more inlinks deliberately: the 50 money keywords' pages should each accumulate 50+ internal inlinks (tracked in the seo_pages table).
6. Breadcrumbs everywhere (crawl path + schema).
7. Homepage links: top 10 cities, top 12 courses, 6 tools, 4 latest reports — refreshed seasonally (counselling season: exam hubs get homepage slots).
8. No-links-to-noindex: gated (thin) facet pages get chips only from their direct parent, `rel` untouched (noindex,follow lets equity pass through).

## Implementation

- `lib/related.ts`: similarity scorer over DB entities → feeds all "Related" components.
- Link-audit script in CI (`scripts/`): crawl build output for orphans, broken internal links, redirect-chain links; fail on regressions.
- Quarterly: GSC internal-links report vs priority list — rebalance footer/hub modules toward pages ranking 4–10.
