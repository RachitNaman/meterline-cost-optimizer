import { MODELS, PROVIDERS, getModel, type Model, type Provider } from "./catalog";
import { meets } from "./tiers";
import type { Task, WorkloadLine } from "./workload";

/**
 * Levers are applied in this order, each priced on what the previous one left:
 *
 *   1. downgrade  decides which price list everything else is paid on
 *   2. routing    splits traffic, so it must come before per-request discounts
 *   3. batch      splits what is left into urgent and can-wait
 *   4. caching    last, because it only discounts input tokens still being paid for
 *
 * A saving is the bill before a step minus the bill after it, so the steps
 * always sum to exactly current - optimised and nothing is counted twice.
 */
export const LEVERS = ["downgrade", "routing", "batch", "caching"] as const;
export type Lever = (typeof LEVERS)[number];

const MINUTES_PER_MONTH = 30 * 24 * 60;

/** Given by the brief: Meterline's flat discount off list price. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * ASSUMPTION: the share of "easy" requests a router can safely send to a small
 * model. Deliberately modest, and zero for agents, where one bad step derails
 * the run.
 */
export const EASY_SHARE: Record<Task, number> = {
  classification: 0.3,
  summarisation: 0.3,
  chat: 0.3,
  rag: 0.3,
  code: 0.2,
  agentic: 0,
};

/**
 * ASSUMPTION: bringing in another model (as a replacement or behind a router)
 * means re-testing prompts, so it must cut the line's bill by at least 10%.
 */
export const MIN_GAIN_FOR_NEW_MODEL = 0.1;

/**
 * ASSUMPTION: even a one-word answer costs some thinking. Without this floor a
 * 20-token label would look almost free on every reasoning model.
 */
export const MIN_REASONING_TOKENS = 200;

const score = (m: Model) => m.rating?.score ?? 0;

const worthSwitching = (from: number, to: number) => to <= from * (1 - MIN_GAIN_FOR_NEW_MODEL);

interface Setup {
  model: Model;
  /** Small model that takes the easy share, if routing is on. */
  router: Model | null;
  batch: boolean;
  caching: boolean;
}

export interface Option {
  model: Model;
  router: Model | null;
  monthlyCost: number;
  savings: Record<Lever, number>;
}

export interface LineResult {
  currentCost: number;
  best: Option;
  /** Up to three cheapest setups that meet the quality requirement, best first. */
  options: Option[];
}

/** Input cost of `requests` calls, in USD, before any batch discount. */
function inputCost(model: Model, line: WorkloadLine, requests: number, caching: boolean): number {
  const rates = ratesFor(model, line);
  const uncached = (requests * line.inputTokens * rates.input) / 1e6;
  const prefix = line.inputTokens * line.repeatedPrefixShare;
  if (!caching || rates.cacheRead === null || prefix < model.minCacheTokens) return uncached;

  // Pessimistic: one write per lifetime window, as if hits never refreshed it.
  const windows = Math.ceil(MINUTES_PER_MONTH / PROVIDERS[model.provider].cacheTtlMinutes);
  const writes = Math.min(requests, windows);
  const cached =
    (writes * prefix * rates.cacheWrite +
      (requests - writes) * prefix * rates.cacheRead +
      requests * (line.inputTokens - prefix) * rates.input) /
    1e6;
  return Math.min(cached, uncached);
}

// ponytail: tiers by average prompt size; needs a size distribution to be exact near the threshold.
function ratesFor(model: Model, line: WorkloadLine) {
  return model.long && line.inputTokens > model.long.above ? model.long.rates : model.rates;
}

/**
 * The user's figure is what they are billed today, so it stands for their own
 * model. A replacement gives the same answer but thinks first, and thinking is
 * billed as output.
 */
function billedOutputTokens(model: Model, line: WorkloadLine): number {
  if (model.id === line.modelId || !model.rating) return line.outputTokens;
  return Math.max(line.outputTokens * model.rating.outputRatio, line.outputTokens + MIN_REASONING_TOKENS);
}

/** Monthly cost in USD of running `requests` calls of this line on one model. */
export function modelCost(
  model: Model,
  line: WorkloadLine,
  { batch, caching, requests = line.requestsPerMonth }: { batch: boolean; caching: boolean; requests?: number },
): number {
  const provider: Provider = PROVIDERS[model.provider];
  const cachingOn = caching || provider.caching === "automatic";
  const batched = batch ? requests * line.batchableShare : 0;
  const urgent = requests - batched;
  const output = (n: number) => (n * billedOutputTokens(model, line) * ratesFor(model, line).output) / 1e6;

  return (
    inputCost(model, line, urgent, cachingOn) +
    output(urgent) +
    (1 - provider.batchDiscount) *
      (inputCost(model, line, batched, cachingOn && provider.batchStacksWithCache) + output(batched))
  );
}

function setupCost({ model, router, batch, caching }: Setup, line: WorkloadLine): number {
  const easy = router ? line.requestsPerMonth * EASY_SHARE[line.task] : 0;
  const main = modelCost(model, line, { batch, caching, requests: line.requestsPerMonth - easy });
  return router ? main + modelCost(router, line, { batch, caching, requests: easy }) : main;
}

/** Cheapest way to run the line on `model`, with each lever's share of the saving. */
function optimiseOn(model: Model, line: WorkloadLine, current: Setup): Option {
  const habits = { batch: line.usesBatch, caching: line.usesCaching };
  const onModel: Setup = { ...current, model };
  const cheapestWith = (router: Model | null) =>
    [habits.batch, true]
      .flatMap((batch) => [habits.caching, true].map((caching): Setup => ({ model, router, batch, caching })))
      .reduce((a, b) => (setupCost(b, line) < setupCost(a, line) ? b : a));

  const single = cheapestWith(null);
  const router = pickRouter(model, line);
  const routed = router && cheapestWith(router);
  const target = routed && worthSwitching(setupCost(single, line), setupCost(routed, line)) ? routed : single;

  const steps: Setup[] = [
    current,
    onModel,
    { ...onModel, router: target.router },
    { ...onModel, router: target.router, batch: target.batch },
    target,
  ];
  const costs = steps.map((s) => setupCost(s, line));
  return {
    model,
    router: target.router,
    monthlyCost: costs[4],
    savings: {
      downgrade: costs[0] - costs[1],
      routing: costs[1] - costs[2],
      batch: costs[2] - costs[3],
      caching: costs[3] - costs[4],
    },
  };
}

/**
 * Routing only makes sense for "good": "frontier" users asked us not to, and
 * "cheapest" users are already on the small model.
 */
function pickRouter(model: Model, line: WorkloadLine): Model | null {
  if (line.quality !== "good" || EASY_SHARE[line.task] === 0) return null;
  const habits = { batch: line.usesBatch, caching: line.usesCaching };
  const cost = (m: Model) => modelCost(m, line, habits);
  return (
    MODELS.filter((m) => meets(m, line.task, "cheapest") && cost(m) < cost(model)).sort(
      (a, b) => cost(a) - cost(b) || score(b) - score(a),
    )[0] ?? null
  );
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const currentModel = getModel(line.modelId);
  const habits = { batch: line.usesBatch, caching: line.usesCaching };
  const current: Setup = { model: currentModel, router: null, ...habits };
  const currentCost = setupCost(current, line);

  // A replacement must be cheaper on day one, before any engineering work.
  const replacements = MODELS.filter(
    (m) =>
      m.id !== currentModel.id &&
      meets(m, line.task, line.quality) &&
      modelCost(m, line, habits) < currentCost,
  );
  const stay = optimiseOn(currentModel, line, current);
  const switches = replacements
    .map((m) => optimiseOn(m, line, current))
    .filter((o) => worthSwitching(stay.monthlyCost, o.monthlyCost));
  const options = [stay, ...switches].sort(
    (a, b) => a.monthlyCost - b.monthlyCost || score(b.model) - score(a.model),
  );

  return { currentCost, best: options[0], options: options.slice(0, 3) };
}

export interface Report {
  lines: LineResult[];
  currentCost: number;
  optimisedCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsByLever: Record<Lever, number>;
  /** Extra saving from Meterline. Reported apart: it is our pitch, not a finding. */
  committedSavings: number;
}

export function optimise(workload: readonly WorkloadLine[]): Report {
  const lines = workload.map(optimiseLine);
  const sum = (f: (l: LineResult) => number) => lines.reduce((total, l) => total + f(l), 0);
  const currentCost = sum((l) => l.currentCost);
  const optimisedCost = sum((l) => l.best.monthlyCost);
  const lever = (name: Lever) => sum((l) => l.best.savings[name]);
  return {
    lines,
    currentCost,
    optimisedCost,
    monthlySavings: currentCost - optimisedCost,
    annualSavings: (currentCost - optimisedCost) * 12,
    savingsByLever: {
      downgrade: lever("downgrade"),
      routing: lever("routing"),
      batch: lever("batch"),
      caching: lever("caching"),
    },
    committedSavings: optimisedCost * COMMITTED_DISCOUNT,
  };
}
