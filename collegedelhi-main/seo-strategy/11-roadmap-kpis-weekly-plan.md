# 11 — 12-Month Roadmap, AI Feature Roadmap, KPI Dashboard, Weekly Plan

## 12-month SEO roadmap

| Phase | Months | Theme | Exit criteria |
|---|---|---|---|
| Foundation | 1–2 | DB migration, template consolidation (150 flat routes → shared templates), schema rollout, sitemap index, GSC baseline, GEO facts layer + llms.txt, 25-question AI benchmark | All existing pages on templates; 0 critical tech issues; baseline dashboard live |
| Depth | 2–4 | Top-150 college profiles to ≥80 data completeness; fastest-wins worklist from GSC executed; facet tier 2; internal-link engine | 1,500+ indexable pages; 20 keywords moved into top 10 |
| Authority | 4–7 | PR asset #1+#2 shipped; college partnership program; comparison generator; Q&A launch | +20 referring domains; comparisons indexed; UGC flowing |
| Scale | 7–10 | Tier 3 programmatic (cutoff archive, Q&A, college×course); locality + PG pages; reviews at scale | 20K+ indexable pages; 150K+ visits/mo (directional) |
| Dominance | 10–12 | Full refresh for 2027 cycle; prune underperformers; AI-citation leadership push; counselling-season war room | Top-3 on 30%+ of money keywords; AI citation share ≥ any single competitor for benchmark set |

## AI feature roadmap (Anthropic SDK already integrated — sequencing by lead-gen ROI)

| Priority | Feature | Why / how |
|---|---|---|
| P0 (exists — polish) | AI College Finder, predictor, ROI + fee calculators, placement comparator | Add: shareable result URLs (each result = indexable/linkable), lead capture on results, pre-filled entity links |
| P1 M2–4 | **Cutoff/Admission Predictor v2** — percentile/rank → college list from real cutoffs table, per category/quota | Highest-intent tool in the vertical; result pages seed Q&A content |
| P1 M3–5 | **AI Counsellor chat** — RAG over your DB + guides; always cites source pages; hard guardrails (no fee/cutoff hallucination: answer only from retrieved rows) | Differentiator vs static portals; every answer links deeper |
| P2 M5–8 | College Match Score (preferences → weighted score, explainable), Scholarship Finder (filters + deadlines + alerts) | Retention + email capture |
| P2 M8–12 | SOP/application helper, Compare-any-3, WhatsApp alerts bot (deadlines, cutoff releases) | Season virality; WhatsApp is where this audience lives |
| Later | Resume builder, career recommendation engine | Nice-to-have; don't dilute focus year 1 |

Every tool: server-rendered landing page with explainer content (tools rank too), event tracking, and outputs that link to money pages.

## KPI dashboard (review weekly; build in GA4+GSC+Looker Studio)

| KPI | Source | Target trajectory (directional) |
|---|---|---|
| Non-brand organic clicks/wk | GSC | +15% MoM after M2 |
| Money-keyword positions (50 tracked) | GSC regex sets | 30% top-10 by M6, 30% top-3 by M12 |
| Indexable pages / indexed ratio | sitemap vs GSC coverage | ratio ≥85% always (below = thin-content warning) |
| Leads (counselling + brochure) | GA4 lead_submit | the business metric — everything above serves it |
| Lead conversion rate on money pages | GA4 | ≥2% listing pages, ≥4% predictor results |
| Referring domains (relevant) | GSC links/Ahrefs | +5/mo avg |
| AI citation share (25-Q benchmark) | manual/scripted monthly | beat best competitor by M12 |
| CWV field pass rate | GSC CWV | ≥90% good URLs |
| Content freshness | DB: % money pages verified <90d | ≥95% in season |

## Recurring weekly operating plan

**Mon:** GSC review (coverage anomalies, position moves, fastest-wins refresh); pick week's 10 target pages.
**Tue:** Data ops — verify/update college data batch (rotate: 25 colleges/wk = full refresh quarterly); publish programmatic batch that newly passes gates.
**Wed:** Content — 2 guides/blog + seasonal pieces; refresh 3 aging money pages.
**Thu:** Links/PR — outreach follow-ups, journalist requests, 1 partnership conversation; internal-link audit output triage.
**Fri:** Product — 1 template/CWV/schema improvement shipped; review GA4 template-level conversion; log KPI dashboard; note next week's priorities.
**Seasonal override (May–Aug, Nov–Jan):** daily cutoff/counselling news takes precedence over everything except data verification.

## Team (minimum viable)
1 SEO lead (owns this package) · 1 data ops (college verification pipeline) · 2 content writers + 1 counsellor-reviewer (E-E-A-T bylines) · 1 developer (templates/tools) · PR freelancer per report launch.

## What we could NOT verify (do these week 1)
- GSC/GA4 baselines — connect and pull. - Actual index status of the 150 existing routes — GSC coverage. - Competitor keyword footprint — 1 Ahrefs/Semrush month or Apify SERP sampling (APIFY_API_TOKEN not configured). - AI-citation baseline — run the 25-question benchmark. - CWV field data — needs CrUX after traffic.
