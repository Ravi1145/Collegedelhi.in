# CollegeDelhi vs the national portals: comparison page plan (2026-11-03)

Competitive-intent pages that position CollegeDelhi against Shiksha, Collegedunia, Careers360 and CollegeDekho for students choosing a college **in Delhi NCR**.

> **Blockers: fix before publishing any of these pages.** A comparison page sends readers to check our claims, so every claim must survive that check.
> 1. **Remove the false homepage stats.** `HeroSection.tsx`, `StatsCounter.tsx` and `FAQSection.tsx` claim "50K+ Student Reviews" and a "4.5 Avg Rating". The backend holds **8 reviews** and **29 colleges** (checked 2026-11-03). Replace them with true numbers (e.g. "130+ Delhi guides", "Free counselling"). Fake review counts can breach consumer-protection rules on misleading claims, and comparing against a portal with lakhs of real reviews would expose them immediately.
> 2. **Finish the engineering clean-up.** Engineering pages still carry Pune / Symbiosis data under Delhi college names (see the previous session's notes). "We're the accurate Delhi source" is our whole pitch. It can't be made while those pages exist.
> 3. **Remove `image-static.collegedunia.com` / `images.collegedunia.com`** from `images.remotePatterns` in `next.config.ts`. Nothing in `src` uses them today, but allowing a competitor's image host on a site that compares itself to that competitor invites a hotlinking dispute.

---

## 1. Keyword strategy

Brand-vs-brand searches for "CollegeDelhi vs Shiksha" have effectively **zero volume**, because the brand is new. Target the searches people actually run when choosing between portals, plus the "which site should I trust for Delhi" questions.

| Keyword | Intent | Est. demand | Difficulty | Page |
|---|---|---|---|---|
| best website for college admission in delhi | Commercial | Medium | Low | **Roundup** (page A) |
| best college search website india 2026 | Commercial | High | Hard | Roundup (secondary) |
| shiksha vs collegedunia | Comparison | Medium | Low–Med | **Head-to-head** (page B) |
| collegedunia vs careers360 | Comparison | Medium | Low–Med | Page B (section) |
| shiksha vs careers360 | Comparison | Low–Med | Low | Page B (section) |
| is shiksha reliable / is collegedunia reliable | Informational | Medium | Low | Page B FAQ |
| are collegedunia reviews genuine | Informational | Medium | Low | Page B FAQ |
| shiksha alternatives / collegedunia alternatives | Comparison | Low | Low | Page A (H2 + FAQ) |
| free college counselling delhi | Transactional | Medium | Medium | Page A CTA, `/counselling` |
| delhi college predictor free | Transactional | Medium | Medium | `/predictor` (link from both) |
| collegedunia delhi colleges / shiksha delhi colleges | Navigational-ish | Low–Med | Low | Page A (Delhi-specific angle) |

**Long-tail opportunities:** "best site to compare delhi colleges fees", "where to check DU cutoff 2027", "IPU college reviews site", "which website is best for MBA college selection delhi".

**Gap vs existing portal content:** the big portals compare themselves to nobody, and the third-party roundups found online are national and generic. Nobody answers "which site is best **for a Delhi NCR decision**". That's the angle.

---

## 2. Page A: Roundup (publish first)

- **URL:** `/best-college-search-websites-delhi`
- **Title (≤60):** `5 Best College Search Websites for Delhi Admission (2026)` (57)
- **Meta (≤158):** `Shiksha, Collegedunia, Careers360, CollegeDekho and CollegeDelhi compared for Delhi NCR admissions: coverage, reviews, predictors, counselling. Nov 2026.` (153)
- **H1:** `Best College Search Websites for Delhi Admissions in 2026`
- **Target length:** 1,800–2,200 words
- **Schema:** `ItemList` + `BreadcrumbList` + `FAQPage` (see `comparison-schema.json`)

### Outline and copy direction

1. **Above the fold (120 words).** One-paragraph answer: "For national research and lakhs of student reviews, start with Shiksha or Collegedunia. For a Delhi NCR decision, with exact Delhi fees, cut-offs and a free counsellor who knows DU, IPU and NCR B-schools, use CollegeDelhi alongside them." Then the **affiliation disclosure** (below) and the primary CTA: `Get a free Delhi college shortlist →` (`/counselling`).
2. **Disclosure box (always visible):** "CollegeDelhi publishes this page and is one of the sites compared. We've tried to be fair: competitor figures are their own published numbers, linked and dated, and we list where each site beats us."
3. **How we compared (150 words).** Criteria: Delhi NCR coverage depth, data sourcing and dating, review volume and verification, free tools (predictor, compare, fee calculator), counselling (free or paid, and who pays the counsellor), ads and lead-selling model. Checked on [date].
4. **Comparison table** (feature matrix below).
5. **One section per site (250–300 words each)**, in this order: Shiksha → Collegedunia → Careers360 → CollegeDekho → CollegeDelhi. Each gets: what it is (1–2 lines, ownership), **best for**, **strengths**, **limitations for Delhi students**, and its own published figures with links. Keep the CTA out of competitor sections.
6. **"When CollegeDelhi is not the right site" (100 words).** Studying outside Delhi NCR, wanting lakhs of student reviews, or researching study abroad means a national portal is better. Saying so builds trust and conversions.
7. **CTA block after the table and at the end:** free counselling, predictor, compare tool.
8. **FAQ (6 Qs).** Which site is most reliable for Delhi colleges? Are reviews on these sites verified? Do these sites sell my phone number to colleges? Is counselling on these sites free? Shiksha vs Collegedunia, which is better? Can I trust cut-off data on college websites vs portals?
9. **Last updated + author byline** (`ReviewedByline` component) and **sources list** (every external figure linked).

### Feature matrix (fill and verify on publish day; "as of" date required)

| | CollegeDelhi | Shiksha | Collegedunia | Careers360 | CollegeDekho |
|---|:-:|:-:|:-:|:-:|:-:|
| Coverage | Delhi NCR only | All India | All India + study abroad | All India | All India |
| Colleges listed | 29 profiles + 130+ Delhi guides | 15,000–60,000+ (sources vary)¹ | ~25,000 (third-party figure)² | Verify | Verify |
| Student reviews | Few (new) | 4 lakh+ "verified" (self-reported)¹ | 1 lakh+ (third-party; verification unclear)² | Verify | Verify |
| College predictor | Delhi exams (JEE Main, CAT, NEET…) | 180 exams (self-reported)¹ | Yes (100+ exams per June profile) | Yes (some paid) | Verify |
| Compare colleges | ✅ | ✅ | ✅ | ✅ | ✅ |
| Fee / ROI calculator | ✅ both | Verify | Verify | Verify | Verify |
| Delhi-specific cut-off and fee pages | ✅ (per-college, dated) | Partial (national templates) | Partial (national templates) | Partial | Partial |
| Counselling | Free | Verify | Offered (model: verify) | Paid tiers exist | Verify |
| Revenue model | Lead-gen + counselling (disclose) | Lead-gen / ads (Info Edge) | Lead-gen / college ads | Ads + paid products | Lead-gen |

¹ shiksha.com/about. ² Third-party profiles (see sources). Mark every "Verify" cell from the site itself on publish day, or write **"Not publicly available"**. Never guess.

---

## 3. Page B: Head-to-head (publish second)

- **URL:** `/shiksha-vs-collegedunia`
- **Title:** `Shiksha vs Collegedunia (2026): Which Is Better for Delhi?` (58)
- **Meta:** `Shiksha vs Collegedunia compared on reviews, college coverage, predictors and counselling, plus what each misses for Delhi NCR admissions. Updated Nov 2026.`
- **H1:** `Shiksha vs Collegedunia: Which Should a Delhi Student Use?`
- **Target length:** 1,600–2,000 words. **Schema:** `Article` + `FAQPage` + `BreadcrumbList` (no ratings).

### Outline

1. Verdict up top (80 words): "Both are strong national portals with similar tools. Shiksha leads on self-reported review volume and predictor coverage; Collegedunia is strong on side-by-side comparison and study abroad. For Delhi-specific decisions, cross-check both against official college notices, or use a Delhi-focused guide."
2. Disclosure (same box as Page A).
3. Side-by-side table: ownership, founded, coverage, reviews, predictors, compare, counselling, app, revenue model (all sourced and dated).
4. Sections: Reviews (volume vs verification), Data accuracy (how each sources data, and the risk of national templates for Delhi fees/cut-offs), Tools, Counselling and lead-sharing (what happens to your phone number), Ads and UX.
5. **"Careers360 and CollegeDekho"** short section (captures the "vs careers360" searches).
6. **"For Delhi NCR specifically"** (200 words): the gap both share, with links to CollegeDelhi's DU / IPU / MBA hubs and the free counselling CTA.
7. FAQ: is Shiksha reliable, are Collegedunia reviews genuine, which has better predictors, do they share my number, which is free.
8. Sources, last updated, byline.

**Tone rule:** no "fake", "scam" or "unreliable" labels for competitors. State facts with sources ("reviews are user-submitted; the site does not publicly state how attendance is verified"). Defamation risk is real, and balanced pages rank and convert better.

---

## 4. Internal linking

- Breadcrumb: Home › Compare › [page]. Link from `/compare` and `/about`.
- From both pages link to: `/counselling`, `/predictor`, `/compare`, `/delhi-college-fees-calculator`, `/du-colleges-delhi`, `/ipu-colleges-delhi`, `/mba-colleges-delhi`, `/engineering-colleges-delhi` (only after its clean-up).
- Pages A and B link to each other. Add both to the footer "Compare" column.

## 5. Conversion

- Above-fold CTA: free shortlist (counselling form). After the table: predictor. Bottom: counselling plus WhatsApp.
- Social proof: **only real** testimonials. `TestimonialsSection.tsx` should be checked for genuineness before reuse. No G2/Trustpilot-style ratings exist for us, so don't invent any.
- Trust signals: last-updated date, named reviewer, methodology, disclosure, source links.

## 6. Maintenance

- Re-verify every competitor figure **quarterly** (Feb, May, Aug, Nov) and update the "as of" date.
- Re-check if a portal changes its review policy or counselling pricing.

## Sources used (Nov 2026)

- Shiksha About: https://shiksha.com/about
- Shiksha (Wikipedia): https://www.wikipedia.com/wiki/Shiksha.com
- Info Edge education business: https://www.infoedge.in/Businesses/Education
- Collegedunia deep dive (revenue, model): https://www.indianstartuptimes.com/?p=26335
- Collegedunia study-abroad launch: https://www.afaqs.com/companies/collegedunia-goes-international-study-abroad-vertical-launched-for-12-countries
- Peer set (Similarweb): https://www.similarweb.com/website/shiksha.com/competitors and https://www.similarweb.com/website/collegedunia.com/competitors
- 2026 college-search roundup (third-party): https://gauravtiwari.org/best-college-search-engines-directories-india/
- Internal: `competitor-profiles/` (2026-06-16, web-search based, positioning claims low confidence)
