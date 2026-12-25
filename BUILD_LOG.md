# Build log

## Day 1 — 2026-12-24
**Hours worked:** TODO
**Shipped today:** Price catalog for six providers, checked against official pages. Deterministic cost engine with four levers applied in a fixed order. 15 tests, including one that checks levers sum to the total for every model, task and quality setting. PRICING_SOURCES.md is generated from the catalog so it can't drift.
**Learned:** TODO (your words)
**Stuck on:** TODO (your words). Open problem: benchmark scores are for "max" reasoning effort, but the engine does not yet price the extra reasoning tokens.
**Tomorrow:** Settle the reasoning-token problem, write MODEL_TIERS.md, build the workload form.

Assumptions made today:
- Announced price rises count now: Gemini 3.8 Flash doubles on 2027-01-01, and Gemini 4 cache writes cost 1.25x from 2027-01-12.
- OpenAI, Google, DeepSeek and Groq cache automatically, so that discount is already in today's bill and is not counted as a saving.
- A new model must cut a line's bill by at least 10%. An early version suggested changing vendor to save $1.66 a month.
- Models with no benchmark score found, or in preview, are never recommended.
- Llama on Groq is left out: Groq lists its shutdown date as 2026-08-16. GPT-OSS is the open-weight model instead.

Note: this day's work was first committed on 2026-12-25, so git has no commit dated 2026-12-24.

## Day 2 — 2026-12-25
**Hours worked:** TODO
**Shipped today:** The full path from description to shared report. Intake with schema checks and a manual fallback, review form, results page, public report links with generated preview images, lead form, rate limits and a daily spend cap. First drafts of the product and business documents.
**Learned:** TODO (your words). From the build: at max effort, Claude Haiku 5.5 costs twice as much per benchmark task as GPT-6.2 Sol, although its tokens are 20 times cheaper. The engine now charges replacement models for their reasoning tokens.
**Stuck on:** TODO (your words). Still open: the intake prompt has only been tested against a stand-in server, not a real model.
**Tomorrow:** Deploy, test the prompt with a real key, and hold the first customer conversation.

Assumptions made today:
- Replacement models think for at least 200 tokens per request, because no source gives a figure for very short answers.
- The user's output token count is what they are billed today, including any reasoning.
- "Tell me when prices drop" stores the request. Sending those alerts is a bonus feature and is not built.
