# 17 — Overnight audit and fixes (2026-11-19)

Scope: organic-only plan (your choice). Local work only: nothing was deployed, no DNS or account changes.

## Verification

- Typecheck: clean. Full production build: **passes, 334/334 pages** (needed 2 build workers on this Windows machine; with the default 11, random `mkdir ENOENT` file-write errors abort the build. Vercel builds on Linux and should not hit this).
- Smoke test of the built site: home, MBA hub, FMS, PGDM, `/api/backend`, `robots.txt` and `sitemap.xml` all return 200; canonical URLs use `https://www.collegedelhi.in`.
- Not tested: real lead submission, chat, email, auto-blog (they need the backend, SMTP and API keys).

## Bottom line

The site can't generate leads yet because **it isn't deployed anywhere**: `collegedelhi.in` has no DNS record, `collegedelhi.com` has an expired certificate, and the connected Vercel account has no CollegeDelhi project. Everything below makes the code safe to put live. Going live is the next step and needs you (see the morning checklist).

Honest outlook: a brand-new domain will not reach 100 leads a day from search in days. Expect a trickle in the first weeks while Google indexes and trusts the site. The fastest free lever is social and community traffic to the lead form; see section 6.

## 1. What the big portals do (read live today, Nov 19 2026)

Collegedunia MBA Delhi NCR page and Shiksha MBA Delhi/NCR page:

| Pattern | Collegedunia / Shiksha | CollegeDelhi today |
|---|---|---|
| Author + "Updated on" date on every page | Yes (Updated Nov 18, 2026) | "Last updated June 2026": looks stale |
| Per-row lead CTAs in listings | "Apply Now", "Download Brochure", "Add to Compare" on every college row | One shared form; no per-college Apply/Brochure on MBA hub rows |
| Highlights table with counts | "562 MBA colleges (486 private, 60 govt)", fee and package ranges | Prose Quick Answer only |
| Exam calendar in the page | CAT 29 Nov 2026, MAT Dec, XAT 3 Jan 2027, CMAT 7 Feb 2027 | Old "CAT 2025" wording until today's FAQ fix |
| Filters (fees band, specialisation, exam accepted, rating) | Yes | Basic |
| FAQs (~18 per hub page, incl. "Can I get MDI at 94 percentile?") | Yes | 8 on the MBA hub |
| Ranking table with official NIRF 2025 ranks | Yes | Wrong ranks until today (see section 3) |
| "Compare X vs Y vs Z" blocks per college | Yes | Strong: ~20 vs pages (our advantage) |

Biggest transferable ideas, in order: (1) Apply/Brochure CTA on every college row, (2) update date plus named reviewer on each page, (3) a facts table at the top of each hub, (4) percentile-band FAQs ("CAT 60–75 / 85–90 / 90+"), (5) fee-band and exam filters.

## 2. Bugs fixed (verified in the browser or by typecheck)

| Bug | Impact | Fix |
|---|---|---|
| Header logo/search hidden behind the lead bar on every page | No visible logo or Free Counselling button | Bar and header now stack (`--leadbar-h`) |
| Lead bar countdown stuck at "0d 0h 0m" (deadline was 31 Jul 2026) | Dead fake-urgency timer | Removed; honest copy |
| Lead bar said "Check WhatsApp" and showed success even if the save failed | Lost leads with a false confirmation | Checks the response; shows an error on failure |
| Browser called the backend directly; backend CORS allows only `www.collegedelhi.com` | After the move to `.in`: empty menus, search, Q&A, alumni and ask-a-question submissions failing silently | Same-origin proxy `/api/backend/*` (allow-listed paths only) |
| Duplicate React keys on 6+ pages (repeated footer and homepage links) | Console errors, possible missing links | Deduped |
| Developer placeholders on college pages ("...via AI Studio") | Looks unfinished | Neutral, user-facing text |
| Garbled characters (UTF-8 saved as Windows-1252), 1,963 spots | `â­`, `â€”` in UI text | Repaired; zero remain |
| Star ratings with no reviews behind them (cards, hero tile, schema) | Misleading; Google review-policy risk | Shown only when real reviews exist |
| "50K+ reviews", "4.9/5 · 2,400+ reviews", "5 lakh students", named testimonials | Unverifiable claims | Replaced with true statements; testimonials section replaced |

## 3. Accuracy: what is and isn't verified

Checked against the official NIRF 2025 Management table (nirfindia.org): MDI Gurgaon #9 (was right), IIFT #17, IMT Ghaziabad #30, IMI Delhi #40, FORE #59, BIMTECH #61. Fixed across ~60 spots. **FMS Delhi and LBSIM do not appear in the NIRF management top 100**, so every "FMS NIRF #4 / #5 / #13" claim was removed.

CAT 2026 date (29 Nov 2026): five independent sources agree; the conducting IIM is reported inconsistently, so no IIM is named. Confirm on iimcat.ac.in.

**Fees are consistent now, but not confirmed against official notices.** The portals disagree with each other and with us:

| College | CollegeDelhi | Collegedunia (total course fees) | Shiksha (tuition) |
|---|---|---|---|
| FMS Delhi | ₹2.43L | ₹2.61L | n/a |
| MDI Gurgaon | ₹22.5L | ₹32.54L | ₹19.23L |
| IMI Delhi | ₹22L | ₹30.57L | n/a |
| IIFT Delhi | ₹18.5L | ₹22.53L | n/a |
| LBSIM | ₹12.5L | ₹22.92L | n/a |

Likely cause: tuition-only vs all-in cost. **Decide a definition ("total fees including hostel/other" or "tuition only"), label it on every page, and verify each figure against the college's own fee notice.** Until then treat all fee figures as unconfirmed.

## 4. Still open (highest impact first)

1. **Deploy.** Nothing here helps until the site is live.
2. **Backend CORS** only allows the old domain. The proxy removes the dependency for the site, but add `https://www.collegedelhi.in` to the backend allow-list anyway.
3. **Fee verification** (section 3).
4. **Engineering pages** still carry Pune data under Delhi names: an "NSUT" placement row (₹9.8 LPA, 94%), "Sharda University" rows, MIT College of Engineering / Cummins / D.Y. Patil, "SET" / "E&TC" / "CAP" terminology, garbled names ("Amity University Delhi Delhi"). Not touched; MBA was the priority.
5. **Year labels:** titles say 2026 and "Last updated June 2026". Move to 2027 after the fee check; add real update dates.
6. **Repeated disclaimer** on ~15 MBA pages: "SNAP is only for Symbiosis Pune... FMS has no connection to Symbiosis". Not wrong, but odd and repetitive. Trim to one short note.
7. **Per-college Apply/Brochure CTAs** on listing rows (biggest lead-conversion gap versus the portals).
8. **Auto-blog** is built but needs `ANTHROPIC_API_KEY`, `BLOG_API_TOKEN`, `CRON_SECRET` and a backend `POST /blogs` endpoint; posts save as drafts for review.
9. Remaining stale "CAT 2025" wording on ~30 pages.

## 5. Morning checklist (things only you can do)

1. Create the Vercel project from this folder (`collegedelhi-main`), framework Next.js, build command `next build --webpack`.
2. Environment variables: `NEXT_PUBLIC_BASE_URL=https://www.collegedelhi.in`, `NEXT_PUBLIC_API_URL=https://college-delhi-backend.vercel.app/api`, `ADMIN_PASSWORD`, plus `ANTHROPIC_API_KEY`, SMTP settings and `CRON_SECRET` if you want chat, lead emails and auto-blog.
3. Add `collegedelhi.in` and `www.collegedelhi.in` to the project; set DNS as Vercel shows. Keep `collegedelhi.com` attached only if its certificate and DNS are fixed.
4. Search Console: verify the new domain, submit `/sitemap.xml`.
5. Test one real lead end to end (lead bar, then check it reaches your backend and email).

## 6. Organic plan for the first 14 days (honest version)

- **Days 1–2:** deploy; submit sitemap; IndexNow ping; Google Business Profile for the counselling service.
- **Days 3–7:** verify fees and add update dates on the ~20 MBA/PGDM money pages; add Apply/Brochure CTAs; publish the 8 priority auto-blog topics (admission 2027, PGDM admission, low CAT percentile, deadlines, MAT colleges, CAT result next steps, management quota, AICTE-approved PGDM) after human review.
- **Around 29 Nov (CAT day) and in December/January (results):** post on Instagram/YouTube Shorts, Telegram/WhatsApp CAT groups and Quora with the predictor and the shortlist form. This is the one free source that can produce leads before search does.
- **Weeks 3+:** track Search Console queries; rewrite titles for pages stuck at positions 5–15; build the "X vs Y" cluster further.
