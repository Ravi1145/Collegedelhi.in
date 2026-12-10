# 06 — Technical SEO, Core Web Vitals, GSC & GA4 Checklists

Stack-specific: Next.js 16 App Router, React 19, Tailwind 4, `@ducanh2912/next-pwa`.

## Rendering & indexing

- [ ] All indexable pages **SSG/ISR** (`export const revalidate = 3600` for data pages; on-demand `revalidateTag()` when DB rows change). No client-only rendering of body content — verify with `curl | grep` for key facts.
- [ ] `generateMetadata()` on every route: unique title (≤60ch), description (≤155ch), canonical via `alternates.canonical`, OG + Twitter cards (auto-generated OG images per college via `next/og`).
- [ ] `generateStaticParams()` for top-1000 pages at build; rest ISR on-demand — keeps build fast at 100K scale.
- [ ] 404s return real 404 status (not soft-200); removed colleges → 410 or 301 to city hub.
- [ ] Redirect hygiene in `next.config.ts`: single-hop 301s, enforce host/https/no-trailing-slash at edge.
- [ ] PWA: ensure service worker does NOT cache stale HTML for crawlers (network-first for documents).
- [ ] Check `.env`/staging deployments are noindexed; production `robots.ts` allows GPTBot, Google-Extended, PerplexityBot, ClaudeBot, CCBot (GEO — deliberate choice, document it).

## Sitemaps (extend existing `sitemap.ts` to an index)

```
/sitemap.xml (index) →
  sitemap-colleges.xml       (profiles + subpages, lastmod = updated_at)
  sitemap-listings.xml       (is_indexable=true seo_pages only)
  sitemap-comparisons.xml
  sitemap-exams-admissions.xml
  sitemap-articles.xml       (blog/guides)
  sitemap-news.xml           (Google News format, last 48h, ping on publish)
  sitemap-images.xml         (campus galleries)
```
- [ ] `lastmod` truthful (from DB `updated_at`). Nightly regeneration with indexability gate. Max 10K URLs/file.

## Crawl control

- [ ] robots.txt: disallow `/api/`, `/compare?*` (tool state), search results pages, predictor result permutations.
- [ ] Faceted URLs beyond the one-facet rule: `noindex,follow` meta, canonical to parent.
- [ ] Pagination: self-canonical pages, `<a href>` links (not JS-only), reasonable page size (20/page).
- [ ] Internal search (`/colleges?q=`): noindex.
- [ ] Log-file / Crawl-stats review monthly in GSC (watch for facet explosions).

## Core Web Vitals plan (targets: LCP <2.0s, INP <200ms, CLS <0.05)

**LCP:** hero/college cover via `next/image` with `priority` + AVIF/WebP; explicit width/height everywhere; `fetchpriority=high` on LCP element; preconnect to image CDN; ISR HTML from edge cache (Vercel/Cloudflare) → TTFB <200ms.
**INP:** recharts and framer-motion are the risks — load charts with `next/dynamic` below the fold; prefer CSS transitions over framer-motion on listing pages; keep Fuse.js index in a web worker or lazy-load on search focus; audit third-party scripts (load analytics via `next/script` `strategy="afterInteractive"`, no chat widgets on money pages).
**CLS:** fixed dimensions for ad slots/images/rating widgets; font loading via `next/font` (self-hosted, `display: swap` with size-adjust); skeletons match final layout.
**Process:** Lighthouse CI in the deploy pipeline with budgets (LCP 2s, JS <300KB/route); monthly CrUX field-data review in GSC CWV report — field data is what ranks, lab data is for debugging.

## Google Search Console checklist

- [ ] Verify domain property (DNS) + submit sitemap index.
- [ ] Wk1: pull "positions 4–20" query report → fastest-wins worklist (04).
- [ ] Weekly: Coverage report — watch "Crawled, not indexed" (thin-page early warning) and "Duplicate without user-selected canonical".
- [ ] Set up regex saved filters: brand vs non-brand, per-course cluster, per-city cluster.
- [ ] Monthly: CWV report, sitemap read status, manual-actions check, security check.
- [ ] Use URL Inspection API for programmatic index-status monitoring of tier launches (sample 100 URLs/tier/week).

## GA4 setup checklist

- [ ] GA4 via `next/script` afterInteractive (or server-side via Measurement Protocol for speed).
- [ ] Key events: `lead_submit` (counselling form), `brochure_download`, `compare_used`, `predictor_used`, `calculator_used`, `review_submitted`, `qna_asked`, `outbound_official_site`.
- [ ] Mark `lead_submit` as conversion; wire to CRM with UTM + landing page + college/course dimensions.
- [ ] Custom dimensions: `page_template`, `college_slug`, `course`, `city`, `data_completeness_band`.
- [ ] Audiences: admission-season researchers (viewed ≥3 college pages), tool users, per-course intent pools (remarketing-ready).
- [ ] Link GSC ↔ GA4 ↔ Ads; BigQuery export on (free) for template-level performance analysis (revenue per template drives roadmap).
- [ ] Consent mode v2 + privacy policy alignment.

## Accessibility (ranking-adjacent + INP-adjacent)
Semantic headings (one H1), landmark regions, focus states, table headers with scope, alt text = entity-descriptive ("DTU main building, Rohini campus"), color contrast AA. Audit with axe on templates, not per page.
