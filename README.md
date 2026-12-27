# Overkill

Overkill tells you whether your LLM is too big for the job. An engineering lead describes what they run, and gets back what it should cost, which model would do, and a source for every number. It is a free tool for Meterline, a fictional company that sells discounted LLM API capacity.

**Live site:** https://meterline-cost-optimizer-five.vercel.app/
**Demo video:** https://drive.google.com/file/d/1kcurHQ9ANPUKMr10IiZRt7NiZhnDDG21/view?usp=sharing

| Describe it | Check what we understood | See the bill shrink |
|---|---|---|
| ![Landing page](docs/screenshots/1-landing.png) | ![Review form with guesses marked](docs/screenshots/2-review.png) | ![Report page](docs/screenshots/3-report.png) |

## Quick start

You need Node 22+ and Postgres (local, Neon or Supabase).

```bash
npm install
cp .env.example .env.local        # then fill it in
createdb overkill_dev             # local Postgres only
DATABASE_URL=postgres://localhost:5432/overkill_dev npm run db:setup
npm run dev
```

| Variable | Needed for | Without it |
|---|---|---|
| `DATABASE_URL` | Saving and sharing reports, leads, rate limits | Results still show, but have no link. The description box is off. |
| `ANTHROPIC_API_KEY` | Plain-English intake | The manual form is used |
| `LLM_DAILY_CAP_USD` | Daily LLM budget (default 3, never above 5) | Uses 3 |
| `RESEND_API_KEY`, `EMAIL_FROM` | Emailing report links | Leads are stored, and the page says no email was sent |
| `SITE_URL` | Links in emails and previews | Uses the Vercel production URL |

Checks: `npm run lint`, `npm run typecheck`, `npm test`. See [TESTS.md](TESTS.md).

**Deploy on Vercel:** import the repo, add the variables above, and run `npm run db:setup` once against the production database. The live deployment uses a Neon Postgres database provisioned through the Vercel Marketplace, which sets `DATABASE_URL` and the related Postgres variables. Email needs a verified sending domain in Resend; until one is verified, Resend only delivers to the account owner's own address.

## Decisions

1. **We charge replacement models for thinking.** Comparing token prices alone made small models look almost free. On the benchmark we use, Claude Haiku 5.5 costs $2.28 a task and GPT-6.2 Sol $1.14, although Sol's token price is 20 times higher. So each replacement carries its measured output overhead. This makes our savings smaller than other calculators show, and easier to believe.
2. **We don't sell people discounts they already have.** OpenAI, Google, DeepSeek and Groq cache prompts automatically, so that discount sits in today's bill. The caching bar is often near zero as a result. The chart is less impressive and more accurate.
3. **A new model must cut the bill by 10%.** An early version suggested changing vendor to save $1.66 a month. Nobody would do that, and suggesting it costs us trust. The downside is that we hide some small, real savings.
4. **No benchmark score, no recommendation.** Some cheap models, including GPT-OSS on Groq, have no score on the current index. We price them as a current model but never recommend them. We probably miss some good options this way.
5. **Saved reports are frozen.** A report stores its result as well as its inputs, so a shared link still matches the screenshot after prices change. The cost is that old reports go stale, so each one shows its date.

More detail: [ARCHITECTURE.md](ARCHITECTURE.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [PROMPTS.md](PROMPTS.md).
