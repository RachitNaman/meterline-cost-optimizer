import { expect, it } from "vitest";
import { CHECKED_ON, MODELS, PROVIDERS, type Model, type Provider, type ProviderId, type Rates } from "./catalog";

const row = (label: string, r: Rates, url: string) =>
  `- ${label}: input $${r.input} / output $${r.output} per 1M tokens — ${url} — checked ${CHECKED_ON}`;

function modelRows(m: Model, p: Provider): string[] {
  const rows = [row(`${m.name} (\`${m.id}\`)`, m.rates, p.pricingUrl)];
  if (m.long) rows.push(row(`${m.name}, prompts over ${m.long.above.toLocaleString("en-US")} tokens`, m.long.rates, p.pricingUrl));
  for (const [label, r] of [["", m.rates], [" (long prompts)", m.long?.rates]] as const)
    if (r && r.cacheRead !== null)
      rows.push(`- ${m.name} prompt caching${label}: write $${r.cacheWrite} / read $${r.cacheRead} per 1M tokens — ${p.pricingUrl} — checked ${CHECKED_ON}`);
  if (m.note) rows.push(`  - Note: ${m.note}`);
  return rows;
}

function pricingSources(): string {
  const sections = (Object.keys(PROVIDERS) as ProviderId[]).map((id) => {
    const p: Provider = PROVIDERS[id];
    return [
      `## ${p.name}`,
      ...MODELS.filter((m) => m.provider === id).flatMap((m) => modelRows(m, p)),
      `- Caching rules: ${p.caching}; ${p.cacheTtlNote} — ${p.cachingUrl} — checked ${CHECKED_ON}`,
      `- Batch: ${p.batchDiscount * 100}% off; ${p.batchNote} — checked ${CHECKED_ON}`,
    ].join("\n");
  });
  return [
    "# Pricing sources",
    "Generated from `src/lib/catalog.ts` by `src/lib/catalog.test.ts`; CI fails if they differ. After a price change, run `npm test -- -u`.",
    "When a provider has announced a price rise, we list and use the higher price.",
    ...sections,
    "",
  ].join("\n\n").trimEnd() + "\n";
}

it("PRICING_SOURCES.md matches the prices the engine uses", async () => {
  await expect(pricingSources()).toMatchFileSnapshot("../../PRICING_SOURCES.md");
});

it("model ids are unique", () => {
  expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
});
