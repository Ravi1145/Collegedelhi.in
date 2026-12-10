# 14 — SEO Audit + Domain Migration (2026-10-27)

**Scope:** full-site audit with focus on the move from `www.collegedelhi.com` to the new `.in` domain.
**Method:** live HTTP/DNS checks (27 Oct 2026), static scan of all 159 `page.tsx` routes (title, description, H1 source, canonical, JSON-LD, word count), review of `robots.ts`, `sitemap.ts`, `lib/seo.ts`, `layout.tsx`. Keyword/competitor data is carried over from docs 12 + 13 (GSC June 2026) and `competitor-profiles/` (June 2026). No SEO tool (Ahrefs/Semrush) was connected, so volumes and difficulty are directional.

> **Domain spelling must be confirmed.** The new domain was given as `collegedehi.in` (no "l"). Neither `collegedehi.in` nor `collegedelhi.in` resolves in public DNS today (NXDOMAIN via 8.8.8.8). `collegedehi.in` is also a likely typo of the brand name, so users who type "collegedelhi" won't reach it. Lock the exact spelling before any code changes.

## Status update — re-audit (2026-10-27, after code migration)

New domain confirmed: **www.collegedelhi.in**. Code changes are done and the build passes. The live environment is unchanged.

| Item | Before | Now |
|---|---|---|
| Old-domain URLs in `src/` | 178 in 98 files | **0**. All URLs come from `SITE_URL` (`src/lib/site.ts`) |
| Old → new 301 (path + query preserved) | None | **Done in code** (`next.config.ts`). Tested locally: `.com`, `www.com` and apex `.in` → 301 → `https://www.collegedelhi.in/...` |
| Sitemap / robots / canonical / og:url | `.com` | `https://www.collegedelhi.in` (verified in the build output) |
| Brand text, `llms.txt`, Organization name | `.com` | `.in` |
| Support/noreply/admin emails | `@collegedelhi.com` | **Kept on `.com` on purpose.** No mail on `.in` yet |
| `www.collegedelhi.com` live | 404 DEPLOYMENT_NOT_FOUND | **Still 404.** Needs a deployment |
| `collegedelhi.in` DNS | NXDOMAIN | **Still NXDOMAIN.** Needs domain + DNS in Vercel |
| Double-brand titles | Open | **Fixed** on 11 routes: `city/[city]/[stream]`, `exams/[slug]`, `ask`, `nirf-insights`, `predictor`, `roi-calculator`, `editorial-policy`, `privacy`, `terms`, `disclaimer`, 404 page |
| `fms-vs-iift` duplicate of `fms-delhi-vs-iift-delhi` | Open | **Fixed**: 301 → `/fms-delhi-vs-iift-delhi`, removed from the sitemap, footer links repointed |
| Titles > 60 chars / descriptions > 160 chars | 8 / 8 | 8 / 8 |

**What's left:** this is now an ops job. (1) Add `collegedelhi.in` + `www` to Vercel and set DNS; (2) keep both `.com` hosts attached to the same project; (3) set `NEXT_PUBLIC_BASE_URL=https://www.collegedelhi.in` and deploy; (4) GSC Change of Address + Bing Site Move. After that, the open on-page items are about 30 minutes of work.

## Executive summary

On-page SEO is still **strong**. Every route sets its metadata through `lib/seo.ts`. Canonicals, hreflang, robots directives and JSON-LD are centralised, and the H1 comes from the shared `SEOLandingPage` / `SEOPageTemplate` components. The audit found **two critical, site-wide problems**, and both are about infrastructure, not content:

1. **Production is down.** `https://www.collegedelhi.com` and the apex domain both return `404 DEPLOYMENT_NOT_FOUND` from Vercel. Googlebot is getting 404s on every URL, so the page-1 rankings from doc 12 will start dropping out of the index within days to weeks.
2. **The new domain isn't live, and the code still points at the old one.** The `.in` domain has no DNS. The old domain is hard-coded **178 times across 98 source files** plus `public/llms.txt`. These include the fallbacks in `metadataBase`, canonicals, sitemap, robots, IndexNow, JSON-LD `@id`/`url`, OG image URLs, share links and the support email addresses.

**Overall: critical issues.** Fix these first, in this order: (1) restore a deployment so the old URLs return 200 again, (2) launch the new domain with page-to-page 301s from the old one, (3) move every domain reference into one env-driven constant. Content work comes after that.

## Domain migration plan (do in order)

| # | Step | Why it matters for SEO |
|---|---|---|
| 1 | Re-link a Vercel deployment to `collegedelhi.com` + `www` **now**, even before the move | Stops the de-indexing. A 404 is far worse than an old domain that still works |
| 2 | Register / confirm the `.in` domain, add it to the Vercel project, and set DNS (A/CNAME) | NXDOMAIN today |
| 3 | Pick one canonical host (`www.` or apex) for the new domain and 308/301 the other to it | Avoids duplicate hosts. The old site used `www` |
| 4 | Create `src/lib/site.ts` exporting `SITE_URL` from `NEXT_PUBLIC_BASE_URL`, and replace all 178 hard-coded `https://www.collegedelhi.com` strings with it | One switch for the whole site. `ShareBar.tsx` and `law-colleges-delhi` currently ignore the env var entirely |
| 5 | Set `NEXT_PUBLIC_BASE_URL=https://<new-domain>` in Vercel Production | Drives canonicals, sitemap, robots `host`, OG and IndexNow `keyLocation` |
| 6 | Keep `collegedelhi.com` in Vercel with a **path-preserving 301** (`/:path*` → `https://<new>/:path*`) for at least 12 months | Passes link equity URL by URL. Never redirect everything to the homepage |
| 7 | Update `public/llms.txt`, `.env.local.example`, Organization `sameAs`, and the `support@`/`noreply@`/`admin@collegedelhi.com` addresses (or keep mail on the old domain on purpose) | Entity consistency for Google and the AI engines |
| 8 | GSC: verify the new domain as a Domain property, submit the new sitemap, then run **Change of Address** from the old property | The official migration signal. It needs step 6 working first |
| 9 | Bing Webmaster: Site Move tool; ping IndexNow with the new URLs | Bing/Copilot/DuckDuckGo |
| 10 | Update backlinks you control (social profiles, directories, Google Business Profile) | Fewer redirect hops |
| 11 | Monitor weekly for 8 weeks: GSC Coverage on both properties, 404s, impressions on the 15 tracked queries (doc 12) | A short dip is normal, and recovery usually takes 4–12 weeks |

## Keyword opportunity table

Carried over from GSC (✔ = GSC-confirmed, June 2026). The positions were earned on `collegedelhi.com`. **They only carry over to the new domain if the 301s are in place.**

| Keyword | Est. Difficulty | Opportunity | Current Ranking | Intent | Recommended Content Type |
|---|---|---|---|---|---|
| cheapest mba college in delhi ✔ | Easy | High | 9–10.5 | Commercial | Fee-band listing (`/low-fees-mba-colleges-delhi`) |
| mba colleges in delhi under 5 lakhs ✔ | Easy | High | 9.6 | Transactional | Same page. Number-led title |
| hindu college delhi admissions ✔ | Moderate | High | 4.6 | Navigational | College profile + admission dates table |
| igdtuw vs nsut ✔ | Easy | High | 5.3 | Commercial | Compare page |
| igdtuw vs dtu ✔ | Easy | High | 10.3 | Commercial | Compare page |
| {college} nirf ranking 2026 ✔ | Easy | High | 9.2–12 | Informational | NIRF answer block on profiles + `/nirf-insights` |
| colleges in delhi with hostel ✔ | Easy | High | 10.3 | Transactional | Listing with hostel-fee table |
| ipu colleges list ✔ | Moderate | High | 23 | Navigational | `/ipu-colleges-delhi` |
| engineering colleges cutoff 2026 ✔ | Moderate | Medium | 7.7 | Informational | Cutoff hub + predictor |
| fore vs lbsim ✔ | Easy | Medium | 8 | Commercial | Compare page |
| du cutoff 2027 / cuet cutoff 2027 | Moderate | High | — | Informational | Cutoff hub. Publish before the May 2027 cycle |
| ipu cet 2027 counselling | Moderate | High | — | Informational | Exam page + calendar |
| delhi college admission calendar 2027 | Easy | High | — | Informational | Roll `-2026` calendar/deadline pages forward to 2027 |
| mba colleges in noida | Moderate | High | — | Commercial | Existing page. Add depth + inlinks |
| mba colleges in gurgaon | Moderate | High | — | Commercial | Existing page (currently thin) |
| bcom hons colleges delhi ✔ | Moderate | Medium | 50 | Commercial | Re-targeted listing |
| colleges in delhi without cuet | Easy | Medium | — | Commercial | New listing (gap) |
| btech colleges in delhi without jee | Easy | Medium | — | Commercial | Existing page. Deepen |
| best mba colleges in delhi | Hard | Medium (defend) | — | Commercial | Flagship listing. Refresh quarterly |
| top colleges in delhi | Hard | Medium | — | Commercial | `/best-colleges-in-delhi` |
| du vs ipu | Easy | Medium | — | Commercial | New compare page (gap) |
| how to get admission in du without cuet | Easy | Medium | — | Informational (PAA) | FAQ / blog |

## On-page issues

| Page | Issue | Severity | Recommended Fix |
|---|---|---|---|
| All 159 routes | Canonical, `og:url`, sitemap and JSON-LD all point to `www.collegedelhi.com` (env fallback + 178 literals) | Critical | Migration step 4–5 |
| `components/ui/ShareBar.tsx:14`, `law-colleges-delhi/page.tsx:83` | `BASE_URL` hard-coded with no env fallback, so these won't follow the env switch | High | Import the shared `SITE_URL` |
| `city/[city]/[stream]`, `exams/[slug]` | Title already ends in `\| CollegeDelhi` and the layout template appends it again → "… \| CollegeDelhi \| CollegeDelhi" (up to ~107 chars) | High | Drop the suffix from these titles, or use `title: { absolute: … }` |
| `colleges/[slug]` (77 + 15 chars), `cutoffs/[exam]/[college]` (80), `compare/[pair]` (63) | Templated titles truncated in SERPs, across hundreds of URLs | Medium | Use `short_name` and drop "Admission 2026 \|" filler. Target ≤ 60 incl. brand |
| `fms-vs-iift` vs `fms-delhi-vs-iift-delhi` | Duplicate title "FMS Delhi vs IIFT Delhi 2026", so the two pages compete for the same query | High | 301 one to the other (keep the URL with more impressions) |
| `iit-delhi`, `dtu-delhi`, `low-fees-mba-colleges-delhi` | Titles 61–70 chars before the brand suffix | Medium | Trim |
| `colleges/[slug]`, `cutoffs/…/[college]`, `colleges-delhi-ncr`, `best-colleges-in-delhi`, `colleges-in-delhi-with-hostel`, `government-colleges-delhi`, `low-fees-mba`, `mba-in-operations` | Meta descriptions 162–196 chars | Low | Cut to 150–158 chars, put the number up front |
| 31 pages | Meta descriptions under 120 chars, so space for a CTA goes unused | Low | Add fee/placement numbers + "Compare now" |
| ~45 listing pages (e.g. `courses`, `qa`, `science-colleges-delhi`, `mtech-colleges-delhi`, `mba-colleges-gurgaon`, `pgdm-vs-mba-delhi`) | Little hand-written copy in the source. Depth depends on the shared template and API data | Medium | Check rendered word count after deploy. Add 150–300 words of unique intro + FAQ to pages under 400 words |
| `delhi-admission-deadline-tracker-2026`, `delhi-college-admission-calendar-2026` | Year in the URL, so the page goes stale in Jan 2027 | Medium | Move to a year-free URL (`/delhi-college-admission-calendar`) with a 301, and keep the year in the title only |
| Sitewide | `keywords` meta arrays (20–30 terms per page) | Low | Google ignores them. Harmless, but not worth maintaining |

## Content gap recommendations

| Topic | Why it matters | Format | Priority | Effort |
|---|---|---|---|---|
| 2027 admission cycle refresh (DU/CUET, IPU CET, JEE, CAT 2026 results → 2027 admissions) | Seasonal demand peaks Jan–Jul. Competitors publish early | Update cutoff hub, exams, calendar pages | High | Substantial |
| "Without CUET / without JEE / without CAT" cluster | Low difficulty, high commercial intent. `engineering-admission-delhi-without-jee` and `mba-admission-delhi-without-cat` exist, but there is no CUET page | Listing page | High | Moderate |
| DU vs IPU, DTU vs NSUT vs IGDTUW hub | Compare pages already rank 5–10 | Comparison hub + new pairs | High | Moderate |
| College-level "admission 2027" pages for the top 20 brands (Hindu, SRCC, St. Stephen's, LSR, Miranda) | Navigational queries rank fast (Hindu = 4.6) | Profile sections + FAQ schema | High | Substantial |
| Hostel & PG cost guide by area (North Campus, South Campus, Dwarka) | "with hostel" already at 10.3. Supports outstation students | Guide + table | Medium | Moderate |
| Scholarships by category (SC/ST/EWS, girls, merit) | `/scholarships` is thin | Pillar + sub-pages | Medium | Moderate |
| Original data: "Delhi College Fees Index 2027" | Backlink magnet (doc 10) | Data study + downloadable table | Medium | Substantial |

## Technical SEO checklist

| Check | Status | Details |
|---|---|---|
| Site reachable | **Fail** | `www.` and apex return Vercel `404 DEPLOYMENT_NOT_FOUND` (27 Oct 2026) |
| New domain DNS | **Fail** | `collegedehi.in` and `collegedelhi.in`: NXDOMAIN |
| Domain references | Pass (code) | Fixed: 0 old-domain URLs. All via `SITE_URL` |
| Old → new 301 map | Pass (code) / Warning (live) | Host-based 301s in `next.config.ts`. Only work once the `.com` hosts are attached to the deployed project |
| HTTPS / HSTS | Pass | HSTS 2 years on Vercel |
| robots.txt | Pass | Search + AI crawlers allowed, `/api/` `/admin/` blocked, CCBot blocked. `host` + `sitemap` follow the env var |
| XML sitemap | Warning | Generated dynamically (150 static entries + DB). Single hard-coded `lastModified` (June 2026) for all URLs. Not segmented |
| Canonicals / hreflang | Pass (logic) | Centralised in `lib/seo.ts` with `en-IN` + `x-default`. Will be correct once `NEXT_PUBLIC_BASE_URL` is set |
| Structured data | Pass | FAQ, Breadcrumb, Course, College, ItemList via `lib/seo.ts` on 146/159 routes. Client-only tools (`nirf-insights`, `predictor`, `roi-calculator`) get metadata from their `layout.tsx` |
| Titles / H1 | Warning | One H1 per page via shared templates. Double-brand titles on 2 templates (see on-page) |
| Duplicate content | Warning | `fms-vs-iift` / `fms-delhi-vs-iift-delhi` |
| Mobile / viewport | Pass | Tailwind responsive, PWA manifest, `display: swap` fonts |
| Images | Pass | `next/image` with WebP/AVIF. No `<img>` without `alt` found |
| Page speed / CWV | Warning | Not measurable while the site is down. Global `AIChatWidget`, `LeadWidgets`, `LeadBar` and framer-motion on every page risk INP/LCP. Lazy-load the widgets |
| Backend API | Pass | `college-delhi-backend.vercel.app` responds 200 |
| IndexNow | Warning | Key file present. `keyLocation` follows `BASE_URL`, so re-ping after the migration |

## Competitor comparison summary

From `competitor-profiles/` (June 2026). Directional only.

| Dimension | CollegeDelhi | Collegedunia | Shiksha | Winner |
|---|---|---|---|---|
| Keyword count | ~15 page-1 queries, ~1.3K impr/mo | Millions, national | Millions, national | Competitors |
| Content depth | Delhi-only, ~160 templates + DB profiles | Deep profiles, reviews, Q&A | Deep profiles, Q&A, articles | Competitors |
| Publishing frequency | Bursty | Daily news | Daily | Competitors |
| Backlink signals | Very few, young domain (and now migrating) | Very strong | Very strong | Competitors |
| Technical score | Strong code, but **site offline** | Heavy pages, ad-laden | Heavy pages | Competitors right now. CollegeDelhi once restored |
| SERP features | FAQ schema everywhere, AI-crawler ready (llms.txt) | PAA, sitelinks, AI Overview citations | PAA, AI Overview citations | Competitors |
| Delhi-specific focus | Total | Diluted | Diluted | **CollegeDelhi**. This is where it can win |

## Prioritized action plan

### Quick wins (this week)

| Action | Impact | Effort | Depends on |
|---|---|---|---|
| Restore a Vercel production deployment on `collegedelhi.com` | High | < 1 h | Vercel access |
| Confirm the exact new domain spelling, register it, add DNS | High | 1 h | Decision |
| Add `src/lib/site.ts` and replace all 178 domain literals with `SITE_URL` | High | 1–2 h | Spelling decided |
| Set `NEXT_PUBLIC_BASE_URL` in Vercel Production | High | 5 min | Above |
| Path-preserving 301 from the old domain (host-based redirect in `next.config.ts` or a Vercel domain redirect) | High | 30 min | New domain live |
| GSC Change of Address + new sitemap submission; Bing Site Move | High | 30 min | 301s working |
| Fix double-brand titles (`city/[city]/[stream]`, `exams/[slug]`) | Medium | 15 min | — |
| 301 `fms-vs-iift` → `fms-delhi-vs-iift-delhi` (or the reverse) | Medium | 10 min | — |
| Update `llms.txt`, Organization `sameAs`, contact emails | Medium | 30 min | Spelling decided |

### Strategic investments (this quarter)

| Action | Impact | Effort | Depends on |
|---|---|---|---|
| 2027 admission-cycle refresh + year-free URLs for calendar/deadline pages | High | Multi-day | Migration done |
| Shorten templated titles (profiles, cutoffs, compare) to ≤ 60 chars | Medium | Half day | — |
| "Without CUET/JEE/CAT" and "DU vs IPU" cluster | High | Multi-day | — |
| Real per-URL `lastModified` from backend `updated_at`; segmented sitemap index | Medium | Half day | Backend field |
| Lazy-load chat/lead widgets; Lighthouse/CrUX baseline on the new domain | Medium | Half day | Site live |
| Link building: tell existing linkers about the new domain, then a data-study PR campaign (doc 10) | High | Ongoing | Migration done |
| Expand thin listing pages (< 400 rendered words) with unique intros + FAQs | Medium | Multi-day | Rendered crawl |
