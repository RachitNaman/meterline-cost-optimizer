# Architecture

```mermaid
flowchart LR
  subgraph Browser
    D[Description box] --> F[Review form<br/>saved in localStorage]
    F --> R[Results]
  end
  D -- "POST /api/intake" --> G{Rate limit and<br/>spend reservation}
  G -- ok --> L[Claude Haiku 5.5<br/>JSON schema output]
  L --> V[Schema and range checks,<br/>mark inferred values]
  V --> F
  G -- "over limit, or no key" --> F
  V -- "invalid" --> F
  F -- "POST /api/reports" --> E[Cost engine<br/>pure functions]
  E --> P[(Postgres)]
  P --> S["/r/id page and<br/>Open Graph image"]
  S -- "POST /api/leads" --> P
  S -.-> M[Resend email]
```

## From description to report

1. The description goes to `/api/intake`. The route checks its length, the hourly limit for that IP, and the daily budget.
2. The model returns JSON that must match a schema. `parseIntake` then checks what a schema can't promise: real ranges, whole numbers, at most ten lines.
3. Any number that doesn't appear in the user's text is marked "Our guess", whether or not the model admitted to inferring it.
4. The user reviews and edits the form. Nothing is priced until they press "Show my savings".
5. `/api/reports` validates the workload again, runs the engine, and stores the input and the result under a random 72-bit ID.
6. `/r/<id>` renders that stored result. The Open Graph image reads the same row, so the preview always matches the page.

If any step before 5 fails, the user keeps a working manual form. If saving fails, the browser runs the same engine and shows results without a link.

## The cost engine

`src/lib/engine.ts` has no I/O and no AI. Levers run in a fixed order, and each is priced on what the last one left:

| Order | Lever | Why here |
|---|---|---|
| 1 | Model downgrade | It decides which price list everything after it uses |
| 2 | Routing | It splits traffic between two models, so per-request discounts must come later |
| 3 | Batch | It splits what remains into urgent and can-wait |
| 4 | Caching | It only discounts input tokens that are still being paid for |

A saving is the bill before a step minus the bill after it. The steps therefore always add up to the total, and a test checks this for every model, task and quality level. Meterline's 20% is calculated on the optimised bill and shown separately, because it is a sales offer and not a finding.

For each model that qualifies, the engine finds its cheapest setup and then compares those totals. Picking the model with the lowest list price first would go wrong, because DeepSeek has no batch API and Groq doesn't stack batch with caching.

## Why this stack

- **Next.js and TypeScript.** Shared links need server-rendered metadata and generated images, and the API key needs a server. One framework covers both. The engine is plain TypeScript, so it runs on the server and in the browser.
- **Postgres.** Reports, leads, rate limits and the spend cap all need durable state. The cap also needs an atomic "add only if under the limit", which is one SQL statement. A second service such as Redis would be one more thing to run.
- **Tailwind, with no component library.** The app has one form, one table and one chart. The chart is an HTML table with bars, so it needs no chart library and works with a screen reader.

## Keeping LLM cost and latency bounded

| Risk | Limit |
|---|---|
| One person sends too many requests | 10 descriptions per IP per hour |
| Very long input | 2,000 characters, checked on the server |
| Very long output | 4,000 tokens |
| Many people at once | The worst-case cost ($0.0039) is reserved before each call in one atomic statement, and the unused part is refunded after |
| Misconfiguration | The cap defaults to $3 a day, and the code never allows more than $5 |
| Slow responses | 20-second timeout and no retries |
| Database is down | No working cap, so the LLM is not called |

When the cap is hit, the page says the description box has reached its daily budget and points to the form. It resets at midnight UTC.

Other limits per hour: 60 reports per IP, 5 lead forms per IP, and 2 emails per address so the form can't be used to flood someone's inbox. A hidden field catches simple bots. IP addresses and emails are hashed in the rate-limit table. The limit relies on the host setting `x-forwarded-for`, which Vercel does. Behind another proxy, check this first.

## What we'd change for 10,000 reports a day

That is about 7 a minute on average, so the engine and the inserts are not the problem. In order:

1. **LLM budget.** If half of the reports use the description box at up to $0.0039 each, that is about $20 a day, well over the cap. We would cache repeated descriptions, then raise the cap on purpose with an alert at 80%.
2. **Shared links.** One popular report could bring far more traffic than creating reports does. Stored reports never change, so the page and its image can be cached at the CDN.
3. **Email.** Sending happens inside the request today. We would move it to a queue with retries.
4. **Cleaning up.** Old rate-limit rows are never deleted. A daily job should remove them.
5. **Prices.** They are updated by hand. We would add a daily job that compares the provider pages and opens a pull request for a person to check.
