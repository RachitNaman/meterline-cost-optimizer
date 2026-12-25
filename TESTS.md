# Tests

Run everything with `npm test`. No database, network or API key is needed.

## `src/lib/engine.test.ts` (cost engine)

- prices plain traffic from list rates
- charges cache writes once per lifetime window and reads for the rest
- does not cache a prefix below the provider minimum
- does not stack batch and cache discounts on Groq
- bills a replacement for its thinking, but takes the user's own figure as billed
- uses long-context rates above the threshold
- **never double-counts:** levers sum to the total and none is negative, for every model, task and quality level
- prices caching on the recommended model, not the one being replaced
- does not claim caching savings where caching is already automatic
- reports zero when the setup is already efficient
- does not suggest a new model for a trivial gain
- never recommends an unscored or preview model as a replacement
- keeps routing off when the user must stay on frontier
- rejects unknown models and out-of-range shares

## `src/lib/intake.test.ts` (checking LLM output)

- accepts valid output
- marks numbers missing from the description as inferred, even if the model doesn't admit it
- recognises 40k, 1.5m and 200,000 as stated
- rejects an unknown model, a percentage instead of a share, zero requests, a string number, and a missing field (5 tests)
- rejects text that is not JSON, and too many lines
- returns no lines when the text describes no workload

## `src/lib/tiers.test.ts`

- MODEL_TIERS.md matches the tiers the engine uses
- asking for higher quality never lowers the bar

## `src/lib/catalog.test.ts`

- PRICING_SOURCES.md matches the prices the engine uses
- model ids are unique

After changing a price or tier on purpose, run `npm test -- -u` to regenerate the two documents, then review the diff.

## Not covered by automated tests

The API routes, rate limits, spend cap and email were checked by hand against a local Postgres and a stand-in LLM server.
