/**
 * Every price the engine uses, in USD per 1M tokens. PRICING_SOURCES.md is
 * generated from this file by catalog.test.ts, so the two cannot drift.
 *
 * Rule: when a provider has already announced a price rise, we use the higher
 * price. Savings that disappear next month are not savings.
 */
export const CHECKED_ON = "2026-12-24";

export interface Rates {
  input: number;
  output: number;
  /** null: no cached-input price is published for this model. */
  cacheRead: number | null;
  /** Total rate for writing a prefix to cache, not a surcharge on top of input. */
  cacheWrite: number;
}

export interface Provider {
  name: string;
  pricingUrl: string;
  cachingUrl: string;
  /** "automatic" caching is already in the user's bill, so we never sell it back as a saving. */
  caching: "automatic" | "opt-in";
  /** How long we assume a cached prefix survives. */
  cacheTtlMinutes: number;
  cacheTtlNote: string;
  /** Fraction off list price for batch traffic; 0 means no batch API is documented. */
  batchDiscount: number;
  /** Whether cached-input prices also apply inside a batch. */
  batchStacksWithCache: boolean;
  batchNote: string;
}

export const PROVIDERS = {
  openai: {
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    cachingUrl: "https://developers.openai.com/api/docs/guides/prompt-caching",
    caching: "automatic",
    cacheTtlMinutes: 30,
    cacheTtlNote: "30-minute default lifetime",
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    batchNote: "batch prices are half of standard, including cached input",
  },
  anthropic: {
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    cachingUrl: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
    caching: "opt-in",
    cacheTtlMinutes: 5,
    cacheTtlNote: "5-minute cache, the cheaper of the two write options",
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    batchNote: "documented to stack with prompt caching",
  },
  google: {
    name: "Google",
    pricingUrl: "https://aistudio.google.com/docs/pricing",
    cachingUrl: "https://aistudio.google.com/docs/caching",
    caching: "automatic",
    cacheTtlMinutes: 5,
    cacheTtlNote: "5-minute minimum that applies to Gemini 4 from 2027-01-12",
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    batchNote: "batch prices are half of standard, including cached input",
  },
  mistral: {
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    cachingUrl: "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
    caching: "opt-in",
    cacheTtlMinutes: 5,
    cacheTtlNote: "ASSUMPTION: no lifetime is published, so we use the shortest seen elsewhere",
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    batchNote: "ASSUMPTION: stacking with caching is undocumented, so we assume it does not",
  },
  deepseek: {
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    cachingUrl: "https://api-docs.deepseek.com/guides/kv_cache",
    caching: "automatic",
    cacheTtlMinutes: 60,
    cacheTtlNote: "docs say 'a few hours to a few days'; we use 1 hour",
    batchDiscount: 0,
    batchStacksWithCache: false,
    batchNote: "no batch API is documented",
  },
  groq: {
    name: "Groq",
    pricingUrl: "https://console.groq.com/docs/models",
    cachingUrl: "https://console.groq.com/docs/prompt-caching",
    caching: "automatic",
    cacheTtlMinutes: 120,
    cacheTtlNote: "cached data expires after 2 hours without use",
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    batchNote: "documented not to stack with caching",
  },
} as const satisfies Record<string, Provider>;

export type ProviderId = keyof typeof PROVIDERS;

/** Artificial Analysis Intelligence Index v5.1.1, and what it took to earn the score. */
export interface Rating {
  score: number;
  /** Reasoning effort the score was measured at. Lower effort scores lower. */
  effort: "high" | "xhigh" | "max";
  /**
   * Billed output tokens per token of visible answer at that effort, from the
   * published reasoning/answer cost split. Reasoning is billed as output, so a
   * low token price on its own is misleading.
   */
  outputRatio: number;
  url: string;
}

export interface Model {
  id: string;
  name: string;
  provider: ProviderId;
  role: "flagship" | "mid" | "small" | "legacy";
  rates: Rates;
  /** Rates for the whole request once its input exceeds `above` tokens. */
  long?: { above: number; rates: Rates };
  minCacheTokens: number;
  /** null: no current benchmark score found, so never recommended. */
  rating: Rating | null;
  /** Preview models can be priced as a current model but are never recommended. */
  preview?: true;
  note?: string;
}

const rates = (input: number, cacheRead: number | null, cacheWrite: number, output: number): Rates => ({
  input,
  cacheRead,
  cacheWrite,
  output,
});

/** ASSUMPTION: where no reasoning split is published, use the worst ratio we measured. */
export const UNMEASURED_RATIO = 3.9;

const rated = (score: number, effort: Rating["effort"], outputRatio: number, slug: string): Rating => ({
  score,
  effort,
  outputRatio,
  url: `https://artificialanalysis.ai/models/${slug}`,
});

/** OpenAI bills the whole request at long-context rates above 272K input tokens. */
const openaiLong = (r: Rates) => ({ above: 272_000, rates: r });

export const MODELS: readonly Model[] = [
  // OpenAI
  { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", provider: "openai", role: "flagship", rates: rates(8, 0.4, 10, 40), long: openaiLong(rates(16, 0.8, 20, 60)), minCacheTokens: 1024, rating: rated(61, "max", 2.0, "gpt-6-3-astra") },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", provider: "openai", role: "mid", rates: rates(2, 0.1, 2.5, 10), long: openaiLong(rates(4, 0.2, 5, 15)), minCacheTokens: 1024, rating: rated(54, "max", 2.1, "gpt-6-2-sol") },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", provider: "openai", role: "mid", rates: rates(1, 0.05, 1.25, 5), long: openaiLong(rates(2, 0.1, 2.5, 7.5)), minCacheTokens: 1024, rating: rated(47, "max", 2.7, "gpt-6-1-terra") },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "openai", role: "small", rates: rates(0.1, 0.01, 0.125, 0.5), long: openaiLong(rates(0.2, 0.02, 0.25, 0.75)), minCacheTokens: 1024, rating: rated(24, "max", 3.9, "gpt-6-luna") },
  { id: "gpt-5.6-sol", name: "GPT-5.6 Sol", provider: "openai", role: "legacy", rates: rates(5, 0.5, 6.25, 30), long: openaiLong(rates(10, 1, 12.5, 45)), minCacheTokens: 1024, rating: null },
  { id: "gpt-5.4", name: "GPT-5.4", provider: "openai", role: "legacy", rates: rates(2.5, 0.25, 2.5, 15), long: openaiLong(rates(5, 0.5, 5, 22.5)), minCacheTokens: 1024, rating: null },
  { id: "gpt-4.1", name: "GPT-4.1", provider: "openai", role: "legacy", rates: rates(2, 0.5, 2, 8), minCacheTokens: 1024, rating: null },
  { id: "gpt-4.1-mini", name: "GPT-4.1 mini", provider: "openai", role: "legacy", rates: rates(0.4, 0.1, 0.4, 1.6), minCacheTokens: 1024, rating: null },
  { id: "gpt-4o", name: "GPT-4o", provider: "openai", role: "legacy", rates: rates(2.5, 1.25, 2.5, 10), minCacheTokens: 1024, rating: null },
  { id: "gpt-4o-mini", name: "GPT-4o mini", provider: "openai", role: "legacy", rates: rates(0.15, 0.075, 0.15, 0.6), minCacheTokens: 1024, rating: null },

  // Anthropic
  { id: "claude-fable-5-2", name: "Claude Fable 5.2", provider: "anthropic", role: "flagship", rates: rates(8, 0.2, 10, 40), minCacheTokens: 512, rating: rated(62, "max", 3.0, "claude-fable-5-2") },
  { id: "claude-opus-5-6", name: "Claude Opus 5.6", provider: "anthropic", role: "flagship", rates: rates(4, 0.2, 5, 20), minCacheTokens: 512, rating: rated(65, "max", 2.4, "claude-opus-5-6") },
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", provider: "anthropic", role: "mid", rates: rates(2, 0.1, 2.5, 10), minCacheTokens: 512, rating: rated(59, "max", 2.7, "claude-sonnet-5-6") },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "anthropic", role: "small", rates: rates(0.1, 0.01, 0.125, 0.5), long: { above: 100_000, rates: rates(0.5, 0.05, 0.625, 2.5) }, minCacheTokens: 512, rating: rated(34, "max", 3.7, "claude-haiku-5-5") },
  { id: "claude-opus-4-8", name: "Claude Opus 4.8", provider: "anthropic", role: "legacy", rates: rates(5, 0.5, 6.25, 25), minCacheTokens: 1024, rating: null },
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: "anthropic", role: "legacy", rates: rates(3, 0.3, 3.75, 15), minCacheTokens: 1024, rating: null },
  { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", provider: "anthropic", role: "legacy", rates: rates(1, 0.1, 1.25, 5), minCacheTokens: 4096, rating: null },

  // Google. Gemini 4 cache writes use the 1.25x rate announced for 2027-01-12.
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "google", role: "flagship", rates: rates(4, 0.2, 5, 20), minCacheTokens: 4096, rating: rated(55, "high", 2.2, "gemini-4-carbon"), note: "cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then" },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "google", role: "flagship", rates: rates(3, 0.15, 3.75, 15), minCacheTokens: 4096, rating: rated(59, "xhigh", 2.1, "gemini-4-neon"), note: "cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then" },
  { id: "gemini-helium", name: "Gemini Helium", provider: "google", role: "mid", rates: rates(1.5, 0.075, 1.875, 7.5), minCacheTokens: 4096, rating: rated(55, "xhigh", 2.0, "gemini-helium"), note: "ASSUMPTION: treated as a Gemini 4 model, so cache write is the 1.25x rate effective 2027-01-12" },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "google", role: "mid", rates: rates(1.5, 0.075, 1.875, 7.5), minCacheTokens: 4096, rating: rated(51, "xhigh", UNMEASURED_RATIO, "gemini-4-hydrogen"), note: "cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then" },
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", provider: "google", role: "mid", rates: rates(1.5, 0.15, 1.5, 7.5), minCacheTokens: 4096, rating: null, note: "price effective 2027-01-01; half this until 2026-12-31" },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "google", role: "small", rates: rates(0.3, 0.03, 0.3, 2.5), minCacheTokens: 4096, rating: null, note: "ASSUMPTION: cache minimum is not listed for this model; 4,096 matches its siblings" },

  // Mistral
  { id: "mistral-large-4-0", name: "Mistral Large 4", provider: "mistral", role: "flagship", rates: rates(0.7, 0.07, 0.7, 2.1), minCacheTokens: 64, rating: rated(24, "high", UNMEASURED_RATIO, "mistral-large-4") },
  { id: "mistral-5-flash", name: "Mistral 5 Flash", provider: "mistral", role: "mid", rates: rates(0.21, 0.025, 0.21, 0.6), minCacheTokens: 64, rating: rated(37, "max", 2.6, "mistral-5-flash"), preview: true },
  { id: "mistral-5-nano", name: "Mistral 5 Nano", provider: "mistral", role: "small", rates: rates(0.105, 0.0125, 0.105, 0.3), minCacheTokens: 64, rating: rated(34, "max", UNMEASURED_RATIO, "mistral-5-nano"), preview: true },
  { id: "mistral-small-2603", name: "Mistral Small 4", provider: "mistral", role: "small", rates: rates(0.15, null, 0.15, 0.6), minCacheTokens: 64, rating: null },

  // DeepSeek. Peak rates; off-peak is half, but we don't know when the user's traffic runs.
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "deepseek", role: "flagship", rates: rates(1.32, 0.044, 1.32, 3.96), minCacheTokens: 1024, rating: null, note: "peak price; off-peak is half. ASSUMPTION: 1,024-token cache minimum, none published" },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", role: "small", rates: rates(0.3, 0.006, 0.3, 1.2), minCacheTokens: 1024, rating: rated(40, "max", 3.3, "deepseek-v4-1-flash"), note: "peak price; off-peak is half. ASSUMPTION: 1,024-token cache minimum, none published" },

  // Groq (open weights). Llama 3.x is past its published shutdown date, so it is left out.
  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B on Groq", provider: "groq", role: "flagship", rates: rates(0.33, 0.165, 0.33, 0.71), minCacheTokens: 1024, rating: null },
  { id: "qwen/qwen3.8-27b", name: "Qwen3.8 27B on Groq", provider: "groq", role: "mid", rates: rates(0.8, null, 0.8, 4), minCacheTokens: 1024, rating: null, preview: true },
  { id: "openai/gpt-oss-20b", name: "GPT-OSS 20B on Groq", provider: "groq", role: "small", rates: rates(0.17, 0.085, 0.17, 0.36), minCacheTokens: 1024, rating: null },
];

export function getModel(id: string): Model {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
