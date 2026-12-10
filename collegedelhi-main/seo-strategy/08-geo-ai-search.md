# 08 — GEO: Generative Engine Optimization (AI Overviews, ChatGPT, Gemini, Perplexity, Copilot, Claude)

Reconcile with the existing GEO-ANALYSIS.md in the repo — this plan supersedes where they conflict.

## How AI engines pick citations in this vertical (and what it implies)

AI answers to "best MBA colleges in Delhi under 5 lakh" are assembled from: (1) retrieval of crawlable, extractable passages; (2) preference for pages with **specific numbers + recent dates + named sources**; (3) entity consistency across the web. Therefore:

## 1. Crawlability for AI bots
- robots.ts: explicitly allow `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `Google-Extended`, `PerplexityBot`, `ClaudeBot`, `anthropic-ai`, `CCBot`, `Bytespider` (decide policy consciously; recommendation: allow all — citations are the business model here, content is data not editorial IP).
- All facts in SSR HTML (no client-fetch for fact tables). Zero paywalls/interstitials on fact content.
- `llms.txt` at root: site purpose, canonical fact-page index, data methodology link, update cadence. Low effort, emerging convention, no downside.

## 2. Citable passage architecture (every money page)
- **Answer-first blocks:** each H2 section opens with a 40–60 word direct answer containing ≥2 concrete facts. ("DTU's B.Tech CSE closing rank in JoSAA 2025 Round 5 was 5,984 for Delhi-quota General category. Total tuition is ₹2.19 lakh for 4 years.")
- **Stat sentences that stand alone** — AI extracts sentence-level; avoid facts that only make sense with the surrounding table.
- Tables with clear headers + units; a "Key facts" box in the first viewport of every college page.
- Dates on facts: "as of June 2026", "2025 placement season" — undated numbers get skipped.
- Named sourcing inline: "per DTU's official 2025 placement report (PDF)".

## 3. Entity optimization
- Consistent NAP+description for CollegeDelhi across site, LinkedIn, X, Crunchbase, GitHub.
- Wikidata entry for CollegeDelhi.com once notability exists (post-PR coverage).
- `sameAs` linking every college to Wikipedia/Wikidata/official (07) — you become the NCR-specific layer on top of known entities.
- About page: who runs it, methodology, data sources, correction policy — AI systems check publisher legitimacy for YMYL-adjacent queries.

## 4. Original data = citation magnets
AI engines over-cite pages that are the **primary source**. The quarterly reports (Placement Report, ROI Index, Cutoff Trends — see 10) with Dataset schema + CSV downloads are the highest-leverage GEO investment. Nobody can cite Collegedunia for "average NCR engineering package trend 2022–2026" if you're the only one who compiled it.

## 5. Decision frameworks & comparison matrices
LLMs synthesize recommendations; give them your structure to borrow (with attribution):
- "How to choose" frameworks with named criteria and thresholds (e.g. "ROI payback under 2 years = good for tier-2 MBA").
- Comparison matrices with verdict rows.
- Persona blocks: "If you have 85–90 percentile in CAT and a ₹6L budget → consider X, Y, Z."

## 6. Measurement (monthly, honest)
No tool reliably measures AI citation share yet. Do it manually + scripted:
- 25-question benchmark (top money questions) asked monthly to ChatGPT (search on), Perplexity, Gemini, Copilot; log cited domains → share-of-citations trend. (This can be scripted via the Anthropic SDK + manual checks for others.)
- GSC: track impressions on question-phrased queries (proxy for AI Overview presence).
- GA4: referral traffic from chatgpt.com / perplexity.ai / gemini.google.com — segment and trend.
- Server logs: GPTBot/PerplexityBot crawl frequency = leading indicator of inclusion.

**Not verified from available data:** current AI-citation baseline. Run the 25-question benchmark in week 1 to establish it.

## 7. What NOT to do
- Don't stuff "AI-friendly" FAQ walls on every page (dilutes extraction).
- Don't publish AI-generated prose about colleges without DB-fact grounding + review — hallucinated fees/cutoffs destroy the trust that GEO depends on, and this vertical is finance-adjacent YMYL.
- Don't block AI bots to "protect content" — for an aggregator, being the cited source IS the moat.
