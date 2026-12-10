# 18 — Full site audit (2026-11-26)

Method: production build of the current code, served locally and crawled page by page (all 249 sitemap URLs: status, title, meta description, H1, canonical, JSON-LD, Open Graph, alt text, visible word count). SERP landscape from live searches on 26 Nov 2026. No Ahrefs/Semrush connected, so keyword difficulty and volume are directional.

## Executive summary

The on-page foundation is strong: all 249 sitemap URLs return 200 with no redirects, and every page has exactly one H1, a self-referencing canonical, structured data, Open Graph tags, alt text and unique title and description (average 1,402 visible words, none thin). **The site is still not live** (`collegedelhi.in` has no DNS; `collegedelhi.com` has an expired certificate), so none of this can rank yet. Top three priorities: (1) deploy and point the domain, (2) fix title length (143 of 249 titles are over 60 characters because of a brand suffix), (3) verify fee and placement figures against official notices, because the portals show materially different numbers. Overall: **strong foundation, one critical blocker (not deployed), two high-impact fixes.**

## Keyword opportunity table

Competition for head terms is Collegedunia, Shiksha, Careers360, CollegeDekho and MBAUniverse plus college-owned blogs (Amity, BMU, Manav Rachna). A new domain should aim at the long tail first.

| Keyword | Est. difficulty | Opportunity | Current ranking | Intent | Content type |
|---|---|---|---|---|---|
| mba colleges in delhi under 5 lakhs | Easy | High | Not indexed yet | Commercial | `/low-fees-mba-colleges-delhi` |
| cheapest mba college in delhi | Easy | High | Not indexed yet | Commercial | Same page |
| mba admission in delhi 2027 | Moderate | High | None | Transactional | Blog (queued, priority 1) |
| pgdm admission in delhi 2027 | Moderate | High | None | Transactional | Blog (queued) |
| mba colleges in delhi low cat percentile | Easy | High | None | Transactional | Blog (queued) |
| mat accepting mba colleges in delhi | Easy | High | None | Commercial | Blog (queued) |
| aicte approved pgdm colleges in delhi | Easy | High | None | Commercial | Blog (queued) |
| cat 2026 result what next | Easy | High | None | Informational | Blog (queued); CAT is 29 Nov |
| direct admission mba colleges in delhi | Moderate | High | Page exists | Transactional | `/direct-admission-mba-colleges-delhi` |
| mba in delhi without cat | Moderate | High | Page exists | Transactional | `/mba-admission-delhi-without-cat` |
| fms delhi fees and placement | Moderate | Medium | Page exists | Commercial | `/fms-delhi` |
| fms vs iift / imi vs fore / mdi vs imi | Easy | Medium | Pages exist | Commercial | Existing comparison pages |
| bba colleges in delhi cuet | Moderate | Medium | Page exists | Commercial | `/bba-colleges-delhi` |
| bca colleges in delhi | Moderate | Medium | Page exists | Commercial | `/bca-colleges-delhi` |
| colleges in delhi without cuet | Easy | Medium | None | Commercial | Blog (queued) |
| du vs ipu | Easy | Medium | None | Commercial | Blog (queued) |
| pgdm vs mba | Moderate | Medium | Page exists | Commercial | `/pgdm-vs-mba-delhi` |
| education loan for mba in delhi | Easy | Medium | None | Informational | Blog (queued) |
| best mba colleges in delhi | Hard | Medium (defend) | Page exists | Commercial | `/mba-colleges-delhi` |
| top colleges in delhi | Hard | Low now | Page exists | Commercial | `/best-colleges-in-delhi` |

## On-page issues (from the crawl)

| Page(s) | Issue | Severity | Fix |
|---|---|---|---|
| 143 pages | Title over 60 characters (214 pages carry " \| CollegeDelhi"; only 50 would exceed 60 without it; 34 titles are over 80) | High | Remove the root title template suffix (as College Pune did); the site name is already in Organization schema |
| 89 pages | Meta description over 160 characters (e.g. `/roi-calculator` 216, `/predictor` 227, `/nirf-insights` 222) | Medium | Trim to 150–158 |
| 13 pages | Description under 110 (`/ai-finder` 80, `/counselling` 77, `/about` 74, `/low-fee-colleges-delhi` 66) | Low | Expand with a fact and a call to action |
| `/privacy`, `/disclaimer` | Titles of 29 and 25 characters | Low | Add descriptive words |
| Headings sitewide | City written as "DELHI" in capitals in several section headings (leftover of the Pune-to-Delhi replace) | Medium | Replace with "Delhi" |
| Most MBA pages | "Last updated June 2026", titles say 2026 | Medium | Update after the fee check; move to 2027 |
| Footer | About 220 internal links per page on average | Low | Acceptable; trim repeated anchors over time |

Clean: 0 missing titles, 0 missing descriptions, 0 pages with H1 count other than 1, 0 missing canonicals, 0 pages without JSON-LD, 0 images without alt, 0 duplicate titles, 0 duplicate descriptions, 0 noindex, 0 thin pages.

## Content gap recommendations

| Topic / keyword | Why it matters | Format | Priority | Effort |
|---|---|---|---|---|
| Per-college Apply / Brochure buttons on MBA and PGDM listing rows | Collegedunia and Shiksha put these on every row; this is the main lead-conversion gap | Component change | High | Moderate |
| "Updated on" date plus named reviewer on every hub | Competitors show a date that is days old; ours says June | Template change | High | Quick win |
| Percentile-band FAQs ("CAT 60–75 / 85–90 / 90+") | Matches People Also Ask patterns on Collegedunia | FAQ block on MBA hub | High | Quick win |
| Facts table at the top of each hub (count of colleges, fee range, package range, exams) | Competitors lead with one | Component | Medium | Moderate |
| Exam calendar block (CAT 29 Nov 2026, MAT, XAT, CMAT) | Time-sensitive; drives return visits | Block on hub and exams pages | High | Quick win |
| 27 queued MBA/PGDM blog topics | 38 of the 100 lead keywords have no page | Auto-blog, human reviewed | High | Ongoing |
| Online MBA / online degrees hub | Collegedunia/Shiksha cover it; the College Pune project already has the template | New section (needs backend data) | Medium | Substantial |
| Fee-band and exam-accepted filters on listings | Portals filter by fee bands and exam | Filter UI | Medium | Substantial |

## Technical SEO checklist

| Check | Status | Details |
|---|---|---|
| Site reachable on the real domain | **Fail** | `collegedelhi.in` no DNS; `.com` expired certificate; no Vercel project |
| Sitemap | Pass (Warning on dates) | 249 URLs, all 200, none redirect; one fixed `lastmod` for every URL |
| robots.txt | Pass | Allows search and AI crawlers; `host` and `sitemap` point to `.in` |
| Canonicals | Pass | 249 of 249 self-referencing, correct domain |
| Structured data | Pass | JSON-LD on 249 of 249 (FAQ, Breadcrumb, ItemList, College/Course); ratings only with real reviews |
| Titles | **Fail** | 143 over 60 characters |
| Meta descriptions | Warning | 89 over 160, 13 under 110 |
| Open Graph / social | Pass | 249 of 249 |
| Image alt text | Pass | No images without alt |
| HTTPS / headers | Pass (config) | HSTS from the host; X-Frame-Options, nosniff, referrer and permissions policies set; HTTPS itself untestable until deployed |
| Same-origin API (CORS) | Pass | Browser calls now go through `/api/backend` |
| Broken internal links | Pass | 0 non-200 URLs in the sitemap |
| Core Web Vitals | Not measured | No field data until live; local server median 57 ms, p90 174 ms, max 1.0 s; run Lighthouse after deploy |
| Mobile | Warning | Responsive layout; not measured on devices |
| Indexation | Not measurable | Site not live |
| Figures accuracy | **Warning** | Consistent across pages but fees not verified against official notices |

## Competitor comparison

| Dimension | CollegeDelhi | Collegedunia | Shiksha | Winner |
|---|---|---|---|---|
| MBA colleges covered (Delhi NCR) | ~35 MBA/PGDM pages, 29 backend colleges | 562 | 566 | Competitors |
| Content depth per hub | 1,656 words avg on 59 MBA pages | Long, table-led, ~18 FAQs | Listing plus FAQs | Tie |
| Head-to-head comparison pages | About 20 (MBA and others) | Compare tool | Compare tool | CollegeDelhi |
| Freshness signal | "Last updated June 2026" | Updated Nov 18, 2026, named author | Updated Aug 24, 2026 | Collegedunia |
| Lead capture | One shared form | Apply Now / Brochure on every row | Brochure on every row | Competitors |
| Backlinks / domain authority | None measured (new domain) | Very strong | Very strong | Competitors |
| Publishing frequency | Auto-blog built, not running | Daily | Daily | Competitors |
| Technical hygiene (crawl) | 0 critical on-page errors | Not tested | Not tested | CollegeDelhi (site not live) |
| SERP features | FAQ schema on every page | Rich results | Rich results | Competitors |
| Delhi-specific depth | High | Diluted (national) | Diluted (national) | CollegeDelhi |

## Prioritized action plan

**Quick wins (this week)**

| Action | Impact | Effort | Depends on |
|---|---|---|---|
| Deploy to Vercel and point `collegedelhi.in` | Critical | 1–2 h | Your Vercel/DNS access |
| Remove the " \| CollegeDelhi" title suffix (one line in `layout.tsx`) | High | 15 min | None |
| Trim 89 long and fix 13 short meta descriptions | Medium | 2 h | None |
| Fix "DELHI" capitalisation in headings | Medium | 30 min | None |
| Add an exam-date block (CAT 29 Nov 2026) to the MBA hub and `/cat-colleges-delhi` | High | 1 h | Confirm date on iimcat.ac.in |
| Add updated date + reviewer to MBA hubs | High | 1 h | After fee check |
| Submit sitemap in Search Console; IndexNow ping | High | 30 min | Deployed |

**Strategic investments (this quarter)**

| Action | Impact | Effort | Depends on |
|---|---|---|---|
| Verify every fee and package against the college's own notice; define "tuition" vs "total" and label it | High | Multi-day | None |
| Per-college Apply / Brochure buttons on listing rows | High | Half day | None |
| Publish the 8 priority MBA/PGDM blogs (human reviewed) | High | Ongoing | API key, backend endpoint |
| Port the College Pune UI (in progress) | Medium | Multi-day | None |
| Online degrees section | Medium | Multi-day | Backend data |
| Backlinks: college and exam directories, education forums, local press | High | Ongoing | Live site |
| Move titles and data from 2026 to 2027 | Medium | Multi-day | Fee check |

Evidence: a SERP check on 26 Nov 2026 shows Collegedunia, Shiksha, Careers360, CollegeDekho, MBAUniverse and college-owned blogs ranking for "MBA colleges in Delhi NCR", "PGDM colleges in Delhi" and "BBA colleges in Delhi". Aggregator fee figures disagree with each other (for example FMS Delhi ₹2.32L, ₹2.43L and ₹2.61L; FORE ₹23.2L on Careers360 against ₹16.5L on our pages), which is why the fee verification above matters.
