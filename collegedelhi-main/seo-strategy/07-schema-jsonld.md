# 07 — Schema / JSON-LD Implementation Plan

Rule: schema mirrors **visible page content only**. Build one `lib/schema.ts` with typed generators per template; render via `<script type="application/ld+json">` in each route's layout. Validate in CI against schema-dts types + spot-check in Rich Results Test. Reconcile with the existing SCHEMA-REPORT.md findings.

## Per-template schema matrix

| Template | Schema types (as @graph) |
|---|---|
| Every page | Organization (site-wide, @id-referenced), WebSite + SearchAction (home only), BreadcrumbList |
| College profile | CollegeOrUniversity + AggregateRating (if ≥5 approved reviews) + FAQPage |
| College courses tab | ItemList of Course (each with CourseInstance, offers) |
| Listing page | ItemList (ranked, url+name+position) + FAQPage + CollectionPage |
| Comparison | ItemList (2 items) + FAQPage |
| Exam page | Event (exam date) + FAQPage |
| Blog/guide | Article/BlogPosting + Person (author) + speakable on summary blocks |
| News | NewsArticle |
| Q&A page | QAPage |
| Review section | Review (individual, nested under college) |
| Rankings | ItemList + Dataset (link methodology + downloadable CSV → citability) |
| Scholarship | FinancialProduct is wrong — use plain Article + structured table; no fitting type |
| Video content | VideoObject |

## Key implementations

**Organization (site-wide, anchor entity for GEO):**
```json
{
  "@type": "Organization", "@id": "https://collegedelhi.com/#org",
  "name": "CollegeDelhi", "url": "https://collegedelhi.com",
  "logo": "https://collegedelhi.com/logo.png",
  "description": "Delhi NCR's education discovery platform: colleges, courses, cutoffs, fees and placements across Delhi, Noida, Gurugram, Ghaziabad and the wider NCR.",
  "areaServed": {"@type": "AdministrativeArea", "name": "Delhi NCR"},
  "sameAs": ["https://www.linkedin.com/company/...", "https://x.com/...", "https://www.instagram.com/..."]
}
```

**College (generated from DB row):**
```json
{
  "@type": "CollegeOrUniversity", "@id": "https://collegedelhi.com/colleges/dtu#entity",
  "name": "Delhi Technological University", "alternateName": "DTU",
  "url": "https://collegedelhi.com/colleges/dtu",
  "sameAs": ["http://dtu.ac.in", "https://en.wikipedia.org/wiki/Delhi_Technological_University"],
  "address": {"@type": "PostalAddress", "streetAddress": "Bawana Road", "addressLocality": "Rohini, Delhi", "postalCode": "110042", "addressCountry": "IN"},
  "geo": {"@type": "GeoCoordinates", "latitude": 28.75, "longitude": 77.117},
  "foundingDate": "1941",
  "aggregateRating": {"@type": "AggregateRating", "ratingValue": 4.3, "reviewCount": 128}
}
```
`sameAs` → official site + Wikipedia/Wikidata is the single most important GEO line: it welds your page to the knowledge-graph entity.

**Course (per program row):**
```json
{
  "@type": "Course", "name": "B.Tech Computer Science - DTU",
  "provider": {"@id": "https://collegedelhi.com/colleges/dtu#entity"},
  "offers": {"@type": "Offer", "price": "219000", "priceCurrency": "INR", "category": "Total tuition"},
  "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "full-time", "duration": "P4Y"}
}
```

**FAQPage:** only where FAQs are visibly rendered; answers ≤300 chars, fact-first. (Google shows FAQ rich results mainly for authoritative sites now — the schema still feeds AI engines regardless.)

**Dataset (rankings/reports — GEO weapon):**
```json
{
  "@type": "Dataset", "name": "Delhi NCR Engineering Placements 2022–2026",
  "description": "Average and highest packages for 120 NCR engineering colleges, compiled from official placement reports.",
  "license": "https://creativecommons.org/licenses/by/4.0/",
  "distribution": {"@type": "DataDownload", "encodingFormat": "text/csv", "contentUrl": "https://collegedelhi.com/data/ncr-placements-2026.csv"},
  "creator": {"@id": "https://collegedelhi.com/#org"}
}
```
CC-BY license + CSV download = journalists and AI systems can cite you, with attribution required.

## Rollout order
1. Organization + WebSite + BreadcrumbList (site-wide) — week 1.
2. CollegeOrUniversity + Course on profiles — week 2–3.
3. ItemList on listings, FAQPage where rendered — week 3–4.
4. Article/News + authors — with editorial launch. 5. QAPage/Review — with UGC launch. 6. Dataset — with each PR report.

CI guard: JSON-LD snapshot tests per template; fail build on invalid JSON or missing required fields.
