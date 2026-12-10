# CollegeDelhi vs MBAUniverse, Collegedunia and Shiksha: MBA comparison pages (2026-11-30)

Three competitive-intent pages for students researching **MBA / PGDM admission in Delhi NCR**. This extends `../16-portal-comparison/COMPARISON-PAGE.md` (which covered Shiksha, Collegedunia, Careers360 and CollegeDekho but not MBAUniverse) and is MBA-focused, because MBA and PGDM leads are the priority.

> **Read the blockers and the data-confidence table before publishing.** A comparison page sends readers to check every claim, including claims about us.

---

## 0. Blockers: fix before publishing

**Status as of 2026-11-30 (second pass): blockers 1-4 and 6 are fixed; blocker 5 is partly fixed.**

| # | Status | What was done / what remains |
|---|---|---|
| 1 | Fixed | Organization schema no longer says "800+ colleges". |
| 2 | Fixed | The share image now shows live numbers (colleges listed from the backend, guide count), plus "Free Counselling: Yes". |
| 3 | Fixed | Collegedunia image hosts removed from `next.config.ts`. |
| 4 | Fixed | "800+ colleges" removed from `colleges-delhi-ncr` and `colleges-in-delhi`; the tile now reads "120+ Delhi NCR Guides". |
| 5 | **Partly fixed** | Done: the broken `/engineering-admission-delhi-without-jee` page now temporarily redirects (307) and is out of the nav, sitemap and guide index; "BVP – Amity" corrected to BVCOE; Pune alumni removed; SNAP statements corrected (SIBM Noida accepts SNAP); Maharashtra terms (HSC, MPSC, MahaDBT, Fergusson, BMCC) replaced; 65 case-broken internal links fixed. **Still open: the scholarship pages (EBC / "NSP Delhi Scholarship" / VJNT-SBC wording), "Bajaj Auto" as a top Delhi recruiter, and the 3 alumni profiles are unverified.** Do not publish "most accurate Delhi source" copy until these are checked against official notices. |
| 6 | Fixed | No review-volume claims remain on the site. |

Original blocker list (kept for the record):

| # | Blocker | Where | Why it matters |
|---|---|---|---|
| 1 | Organization schema says "Find and compare **800+** engineering, MBA, medical, law, arts, and BCA colleges" | `src/app/layout.tsx` (line ~132, `description`) | It describes **our portal**. The backend holds **29** college profiles (checked 2026-11-30). A page comparing college coverage invites the check. |
| 2 | Dynamic share image shows "**100+** Colleges Listed", "**30+** NIRF Ranked", "**₹10 LPA** Avg Placement" as fixed text | `src/app/api/og/route.tsx` | Same problem: unsupported figures about our own coverage. Replace with true numbers or remove the stat row. |
| 3 | Competitor image hosts allowed in `images.remotePatterns` | `next.config.ts` lines ~41 and ~46 (`image-static.collegedunia.com`, `images.collegedunia.com`) | Nothing in `src` uses them. Remove, so a site that compares itself to Collegedunia cannot be accused of hotlinking its images. |
| 4 | "800+ colleges in NCR" and "800+ colleges" (regional claims) | `colleges-delhi-ncr/page.tsx` line ~104, `colleges-in-delhi/page.tsx` line ~121 | These describe the **region**, not our listing, but they are unsourced. Add a source or soften ("hundreds of"). |
| 5 | Engineering pages carrying Pune data (from the earlier audit) | engineering pages | "We're the accurate Delhi source" is the pitch. Do not publish until clean. |
| 6 | Student review count | `ReviewSection`, homepage | We have very few reviews. Never present review volume as a strength. |

---

## 1. Research summary and data confidence

Research date: **30 Nov 2026**. Every figure below is the competitor's **own claim** or a **third-party estimate**. None is independently audited.

| Site | What we could read | Confidence |
|---|---|---|
| **MBAUniverse** | All four pages fetched in full: `/aboutus`, `/advertise`, `/college-predictor`, `/colleges-comparision` | **High** for what the pages say. **Low** for freshness: most figures are 2012 to 2018, and About/Advertise show "Last Updated on August 17, 2024". |
| **Shiksha** | Page fetch blocked (HTTP 403 to automated access). Figures come from search-result text of its official About page, plus Wikipedia and Info Edge. | **Medium.** **Open each page in a browser and re-check on publish day.** |
| **Collegedunia** | Page fetch blocked (HTTP 403). Figures come from search-result text of its official About page and third-party trackers. | **Medium to low.** Self-reported and third-party traffic figures **disagree** (see below). **Re-check in a browser on publish day.** |

### MBAUniverse (mbauniverse.com): MBA-only portal
- **Led by:** Amit Agnihotri, an MDI Gurgaon alumnus (About page). The Advertise page shows an address block for *Triumph Media Tech Pvt. Ltd.*, Noida. The pages do **not explicitly state** that the company owns the site, so describe it as the address shown, not as the owner. One site page also says "launched in 2008" (the About page itself gives no founding year).
- **Scope:** MBA and equivalent programmes, with BBA, Executive, Online and Distance MBA sections.
- **Self-reported figures:** "3500+ B-schools" and "500,000+ students enrolled in MBA or equivalent programs" (About, **no date**). Traffic: "13.3 Lakhs monthly visits in Feb 2018" (Advertise, citing Similarweb). **No current traffic figure is published.**
- **Tools seen:** College Predictor ("100+ MBA Colleges", naming CAT, XAT, NMAT, CMAT, MAT), Compare Colleges (placements, fees, ranking, seats, admission requirements; **fees show "Login to Continue"**), B-School and NIRF rankings (About says in partnership with The Hindu BusinessLine), GD / PI / WAT topics and tips, a CAT section (percentile predictor, mock tests), and the annual Indian Management Conclave events.
- **Reviews:** the compare template has a "Student Rating & Reviews" heading. We saw **no review content**.
- **Counselling:** About says it offers "independent un-biased counselling". **Pricing not stated.**
- **How it earns:** the Advertise page sells "Branding & Verified Admission Leads" to colleges and shows admission-campaign banners.
- **Delhi NCR:** menu links exist ("MBA Colleges Fee in Delhi/NCR", "MBA in Delhi", "Executive MBA in Delhi").

### Shiksha (shiksha.com): national, owned by Info Edge
- **Owner and launch:** part of Info Edge (India) Ltd; launched 2008 (Wikipedia, Info Edge).
- **Official About page (via search text):** predictors for **180 exams** including state counselling; "**4 lakh+ verified student reviews**"; "helped nearly **3.2 lakh** students find colleges based on their scores" for **2022-23**. The page shows **no college count** (third-party profiles say 19,000+ and up).
- **Delhi NCR MBA pages exist and show update dates.** Examples seen in results: a ranking page marked "Updated on Aug 24, 2026", and a private-MBA page marked "Updated on Feb 4, 2025". Dated pages are a trust signal we should match.
- **Model:** Info Edge education business, lead generation and advertising (see `../16-portal-comparison/` sources).

### Collegedunia (collegedunia.com): national, independent
- **Official About page (via search text):** "25,000 colleges", "250 exams", "30,000,000 monthly visits". **No date shown.**
- **Traffic is contested:** the official 30M claim vs third-party estimates of **about 3-4M** monthly visits (Techlist, Dec 2025 trend) and **about 13.8M unique visitors** (Afaqs, older). **Do not repeat any figure without naming whose it is.**
- **Delhi NCR MBA page:** quotes a total-fee range of **₹2.43 lakh (FMS Delhi) to ₹26.58 lakh (IMI Delhi)**. Amity's 2026 guide puts FMS at ₹2-3 lakh. These roughly agree, but fees still change by year, so always point readers to the official college notice.
- **Counselling:** a 1:1 counselling landing page for 2026 admissions exists. **Pricing not stated** on what we saw.
- **Model:** a third-party SlideShare deck describes lead generation, admission generation and banner ads. **Low confidence**: treat as "reported", never as fact.
- **Earlier profile (Oct 2026, `competitor-profiles/collegedunia.md`):** founded 2013, bootstrapped, FY25 revenue ₹201 Cr (third-party trackers).

---

## 2. Keyword strategy

Search volume is **not measured here**: no SEO tool is connected (the Ahrefs and Similarweb MCP servers need authorization via `/mcp`). The demand column is a qualitative guess. **Validate in Search Console and a keyword tool before committing writers.**

| Keyword | Intent | Est. demand | Difficulty | Page |
|---|---|---|---|---|
| mbauniverse vs collegedunia vs shiksha | Comparison | Low (new combo) | Low | **Page A** |
| mbauniverse vs shiksha / mbauniverse vs collegedunia | Comparison | Low-Med | Low | Page A (H2s) |
| is mbauniverse reliable / mbauniverse review | Informational | Low-Med | Low | Page A FAQ |
| mbauniverse alternatives | Comparison | Low | Low | **Page C** |
| best website for mba admission in india | Commercial | Medium | Hard | Page B (secondary) |
| best website for mba admission in delhi ncr | Commercial | Low-Med | Low | **Page B** |
| mba college predictor free | Transactional | Medium | Medium | CTA to `/predictor` |
| compare mba colleges delhi fees | Commercial | Medium | Medium | CTA to `/mba-colleges-delhi` and `/compare` |
| shiksha vs collegedunia for mba | Comparison | Medium | Low-Med | Page A section |

**Gap vs existing content:** the portals do not compare themselves with each other, and third-party roundups are national and generic. Nobody answers "which site for an **MBA decision in Delhi NCR**". That is the angle.

---

## 3. Page A: three-way comparison (publish first)

- **URL:** `/mbauniverse-vs-collegedunia-vs-shiksha`
- **Title:** `MBAUniverse vs Collegedunia vs Shiksha for MBA (2026)`
- **Meta:** `MBAUniverse, Collegedunia and Shiksha compared for MBA admission: tools, reviews, counselling and Delhi NCR coverage, with sources. Updated Nov 2026.`
- **H1:** `MBAUniverse vs Collegedunia vs Shiksha: Which Is Best for MBA?`
- **Length:** 1,800 to 2,200 words. **Schema:** `Article` + `FAQPage` + `BreadcrumbList` (no ratings).

### Outline
1. **Verdict (90 words).** "Use MBAUniverse for MBA-only content (rankings, GD/PI/WAT prep, CAT tools). Use Shiksha or Collegedunia for breadth, reviews and side-by-side college data. For a Delhi NCR decision, cross-check all three against the college's official notice, and use CollegeDelhi for Delhi-specific fees and guides."
2. **Disclosure box (always visible).** "CollegeDelhi publishes this page and competes with these sites. Competitor figures are their own published claims or named third-party estimates, each linked and dated. We list where they beat us."
3. **How we compared.** Criteria: MBA depth, data dating, tools, reviews, counselling, fees visible without login, how the site earns money. Checked 30 Nov 2026.
4. **Comparison table** (section 5 below).
5. **One section per site, in alphabetical order** (MBAUniverse, Collegedunia, Shiksha), ~250 words each: what it is, **best for**, strengths, limitations, and its own figures with the date. No CTA inside competitor sections.
6. **Reading the numbers** (150 words). Self-reported vs third-party traffic. Collegedunia's 30M claim vs 3-4M estimates. MBAUniverse's only traffic figure is from Feb 2018.
7. **Where each one is stale or gated** (factual only): MBAUniverse About/Advertise last updated Aug 2024; MBAUniverse compare fees behind login; Shiksha shows "Updated on" dates; Collegedunia's undated About figures.
8. **For Delhi NCR MBA specifically** (200 words): our MBA hubs, a fee-visible compare table, free counselling.
9. **FAQ (section 6), sources, last updated, named reviewer byline.**

---

## 4. Pages B and C

### Page B: roundup (publish second)
- **URL:** `/best-websites-for-mba-admission-delhi-ncr`
- **Title:** `Best Websites for MBA Admission in Delhi NCR (2026)`
- **Meta:** `Where to research MBA and PGDM colleges in Delhi NCR: MBAUniverse, Collegedunia, Shiksha and CollegeDelhi compared on tools, data dates and counselling.`
- **H1:** `Best Websites for MBA Admission in Delhi NCR (2026)`
- **Schema:** `ItemList` (`itemListOrder: Unordered`, because we publish no ranked score) + `BreadcrumbList` + `FAQPage`.
- Same disclosure and table, plus a **"how to verify any portal's fees in 5 minutes"** checklist (check the 'updated' date, open the college's own fee notice, compare total vs per-year fee, check the batch year, check the scholarship line). This is genuinely useful and linkable.

### Page C: alternatives (publish third)
- **URL:** `/mbauniverse-alternatives`
- **Title:** `MBAUniverse Alternatives for MBA Admission (2026)`
- **Meta:** `Looking beyond MBAUniverse? Compare Collegedunia, Shiksha, CollegeDelhi and official college notices for MBA fees, predictors and counselling.`
- Short page (900 to 1,200 words) that links back to Page A. Include "official sources" (college sites, CAT / XAT / CMAT exam portals, NIRF) as the first alternative, because that builds trust.

---

## 5. Feature matrix

Rule: a cell is filled **only** from a source we saw. Everything else says **Not publicly available** or **Verify on publish day**. Never guess. Add "as of" dates when publishing.

| | CollegeDelhi | MBAUniverse | Collegedunia | Shiksha |
|---|---|---|---|---|
| Scope | Delhi NCR, all streams | MBA / BBA only, national | All India, all streams | All India, all streams |
| Operator | CollegeDelhi | Led by Amit Agnihotri; address block shows Triumph Media Tech Pvt. Ltd., Noida | Independent (per earlier profile) | Info Edge (India) Ltd |
| Listed colleges | 29 profiles (backend, 30 Nov 2026) + 123 guide pages + 20 study roadmaps | "3500+ B-schools" (self-reported, undated) | "25,000 colleges" (self-reported, undated) | Not stated on About; third-party 19,000+ |
| Student reviews | Few (new site) | Review section in template, none seen | Verify on site | "4 lakh+ verified" (self-reported) |
| College predictor | Yes (`/predictor`, `/admission-predictor`) | Yes, "100+ MBA Colleges", CAT / XAT / NMAT / CMAT / MAT | Verify on site | "180 exams" (self-reported) |
| Compare colleges | Yes, fees visible without login | Yes, **fees behind "Login to Continue"** | Verify on site | Verify on site |
| MBA-specific prep | 34 MBA / PGDM guide pages, PGDM vs MBA guide, CAT / CMAT / XAT exam pages | GD / PI / WAT, CAT percentile predictor, mock tests | Verify on site | Verify on site |
| Delhi NCR fee pages | Per-college, dated | Menu links to Delhi/NCR fee pages | NCR MBA page, fee range quoted | NCR MBA ranking pages with "Updated on" dates |
| Counselling | Free | Offered; price not stated | Offered; price not stated | Verify on site |
| Latest traffic figure | Not published | **13.3 lakh monthly visits (Feb 2018, self-reported)** | 30M claimed (undated); third-party 3-4M | Verify (Similarweb) |
| How it earns | Lead generation and counselling (**state the exact model**) | "Branding & Verified Admission Leads" sold to colleges (its own words) | Reported: leads + ads (third party) | Info Edge education business: leads and ads |

---

## 6. FAQ copy (matches the schema file exactly)

1. **Which is best for MBA admission: MBAUniverse, Collegedunia or Shiksha?** It depends on the job. MBAUniverse is MBA-only and has GD, PI and CAT preparation material. Collegedunia and Shiksha cover every stream and many more colleges. None replaces the college's own fee and eligibility notice.
2. **Is MBAUniverse free to use?** Its articles and tools we checked were open to read. Its compare tool showed college fees behind "Login to Continue" when we checked on 30 Nov 2026, and it does not state a price for its counselling.
3. **Do these sites share my phone number with colleges?** MBAUniverse's advertiser page sells "Verified Admission Leads" to colleges. Collegedunia and Shiksha are widely reported to earn from college leads and advertising. Read each site's privacy policy before you submit a form.
4. **How current are the fees and figures on these sites?** It varies page by page. Shiksha's pages show "Updated on" dates, such as Aug 24, 2026 and Feb 4, 2025. MBAUniverse's About and Advertise pages show "Last Updated on August 17, 2024". Always confirm fees on the official college notice for your batch.
5. **What does CollegeDelhi do with my enquiry?** CollegeDelhi's privacy policy says enquiries may be used to contact you by email, SMS, WhatsApp or phone, and that partners may contact you. Read /privacy for the full terms.
6. **When should I use a national portal instead of CollegeDelhi?** If you want colleges outside Delhi NCR, a very large number of student reviews, or study-abroad research, a national portal is the better fit.

---

## 7. Schema, internal links, conversion

- **Schema:** see `comparison-schema.json` (Article, ItemList unordered, FAQPage, BreadcrumbList). **No `AggregateRating` and no `Product` markup for competitors**: we have no ratings for them and must not invent any.
- **Internal links** from every page: `/mba-colleges-delhi`, `/pgdm-colleges-delhi`, `/mba-colleges-delhi-placement`, `/mba-colleges-delhi-scholarship`, `/fms-delhi`, `/mdi-gurgaon`, `/predictor`, `/college-finder`, `/compare`, `/delhi-college-fees-calculator`, `/counselling`, `/roadmap`. Pages A, B and C link to each other. Breadcrumb: Home > Compare > page. Add all three to the footer Compare column.
- **Conversion:** above-fold CTA is a free MBA shortlist (counselling form). After the table: predictor. Bottom: counselling plus WhatsApp. Use **only real testimonials** (check `TestimonialsSection.tsx` first). State the disclosure before the first CTA.
- **Our real edge (verified):** fees visible without login (MBAUniverse gates them); dated Delhi pages; free counselling; a fee calculator and a placement comparator.

## 8. Fairness checklist (tick before publishing)

- [ ] Disclosure box present and above the first CTA
- [ ] Every competitor figure is labelled **self-reported** or **third-party**, with a date and a link
- [ ] No "fake", "scam", "unreliable" wording about any site
- [ ] Every "Verify" cell filled from the live site (browser, not search text) or changed to "Not publicly available"
- [ ] Blockers 1 to 6 in section 0 resolved
- [ ] "Last updated" date and a named reviewer
- [ ] Quarterly re-check scheduled (Feb, May, Aug, Nov); recheck immediately if a portal changes its review, login or counselling policy

## Sources (checked 30 Nov 2026)

- MBAUniverse About: https://www.mbauniverse.com/aboutus
- MBAUniverse Advertise: https://www.mbauniverse.com/advertise
- MBAUniverse College Predictor: https://www.mbauniverse.com/college-predictor
- MBAUniverse Compare Colleges: https://www.mbauniverse.com/colleges-comparision
- Shiksha About (page blocks automated fetch; figures from search text): https://shiksha.com/about
- Shiksha Delhi NCR MBA ranking: https://www.shiksha.com/mba/ranking/top-mba-colleges-in-delhi-ncr/2-2-0-10223-0
- Shiksha, Wikipedia: https://www.wikipedia.com/wiki/Shiksha.com
- Info Edge education business: https://www.infoedge.in/Businesses/Education
- Collegedunia About (page blocks automated fetch; figures from search text): https://collegedunia.com/about
- Collegedunia Delhi NCR MBA page: https://collegedunia.com/mba/top-mba-colleges-in-delhi-ncr
- Collegedunia 1:1 counselling page: https://lp2.collegedunia.com
- Collegedunia traffic estimate (third party): https://techlist.ai/collegedunia.com
- Collegedunia unique-visitor estimate (third party): https://www.afaqs.com/company-briefs/61964_ease-out-the-way-you-search-for-colleges-with-collegedunia
- Collegedunia business model (third-party deck, low confidence): https://www.slideshare.net/Festee/collegeduniapptx
- Amity Delhi NCR MBA guide (fee cross-check): https://noida.amity.edu/blog/rankings/top-mba-colleges-delhi-ncr
- Internal: `../16-portal-comparison/`, `competitor-profiles/`, `../18-full-site-audit-2026-11-26.md`
