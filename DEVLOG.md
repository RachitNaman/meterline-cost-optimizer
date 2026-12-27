# Dev log

Every commit on `main`, in order, with what it did. The dated narrative is in [BUILD_LOG.md](BUILD_LOG.md); this file is the commit record that log refers to.

## 2026-12-24 to 2026-12-25

The build was written across 24 and 25 December and committed on the 25th, so git shows a single day for this stretch. BUILD_LOG.md says the same thing on Day 1.

- `chore: scaffold Next.js app with lint, type-check and test CI` - Next.js 16 with TypeScript and Tailwind, ESLint, Vitest, and the GitHub Actions workflow that runs all three on every push.
- `feat: add sourced price catalog and generated pricing document` - per-token and cache prices for six providers, each stored with the official page it came from. PRICING_SOURCES.md is generated from the catalog so it cannot drift.
- `feat: add deterministic cost engine with reasoning overhead and quality tiers` - the four levers (downgrade, routing, batch, caching) applied in a fixed order, so nothing is counted twice. Replacement models are charged for the tokens their reasoning uses.
- `feat: add plain-English intake with schema validation and spend cap` - the description box, a JSON schema check on what the model returns, the manual fallback when the call fails, and the daily spend cap.
- `feat: store reports and leads and email report links` - the Postgres schema for reports, leads, rate limits and LLM spend, plus the transactional email with the report link.
- `feat: add workload form, results page and shareable reports` - the review form, the results page, and the public report page at /r/<id> with its generated preview image.
- `docs: add architecture, tests, prompts and business documents` - ARCHITECTURE, TESTS, PROMPTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS, MODEL_TIERS and RETRO.
- `docs: start build log and add templates for interviews and retro`

## 2026-12-27

- `docs: add the three customer conversations` - CUSTOMER_CONVERSATIONS.md written up from the three real conversations.
- `docs: note the Neon database behind the live deployment` - the production database is a Neon Postgres provisioned through the Vercel Marketplace.
- `docs: note the Resend sending domain requirement`
- `docs: point the README at the live site, the demo video and the deployed database` - live URL, demo video link, and this file added alongside USER_INTERVIEWS.md.

## How this was built

Written with AI assistance, disclosed rather than hidden: the scaffolding, the documentation, the CI workflow and the deployment were done with Claude (through Instinct, the assistant used for development). The cost engine, the product decisions and the three customer conversations were mine. RETRO.md covers how that split worked and where the assistance was wrong.
