import { PROVIDERS, type Model } from "./catalog";
import { EASY_SHARE, type LineResult, type Option } from "./engine";
import { MIN_SCORE } from "./tiers";
import type { Quality, Task, WorkloadLine } from "./workload";

export const TASK_LABELS: Record<Task, string> = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG or Q&A",
  agentic: "Agentic or multi-step",
};

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export function usd(amount: number): string {
  const digits = Math.abs(amount) < 10 && amount !== 0 ? 2 : 0;
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Below this a lever isn't worth a sentence. */
const WORTH_MENTIONING = 0.5;

export function changes({ model, router, savings }: Option, line: WorkloadLine): string[] {
  return [
    model.id !== line.modelId && `switch to ${model.name}`,
    router && `send the easy ${EASY_SHARE[line.task] * 100}% to ${router.name}`,
    savings.batch > WORTH_MENTIONING && `batch the ${Math.round(line.batchableShare * 100)}% that can wait`,
    savings.caching > WORTH_MENTIONING && "cache the repeated prefix",
  ].filter((c) => typeof c === "string");
}

/** One sentence saying why this is the recommendation. */
export function reason({ best }: LineResult, line: WorkloadLine, current: Model): string {
  const { model, savings } = best;
  if (model.id !== current.id) {
    const minimum = MIN_SCORE[line.task][line.quality];
    return `${model.name} scores ${model.rating!.score} on the Intelligence Index. Our minimum for this task and quality is ${minimum}, and this was the cheapest way to meet it.`;
  }
  if (savings.batch + savings.caching + savings.routing > WORTH_MENTIONING)
    return `No other model we can vouch for is at least 10% cheaper, so keep ${current.name} and change how you call it.`;
  return `No other model we can vouch for is at least 10% cheaper, and you already use the discounts that apply.`;
}

export function tradeOff({ model, router }: Option, current: Model): string {
  if (model.id === current.id && !router) return "Nothing to re-test. Same model, same answers.";
  const parts: string[] = [];
  if (model.id !== current.id) {
    parts.push(
      model.provider === current.provider
        ? `Same vendor, so it's a model name change. Re-test your prompts.`
        : `New vendor: ${PROVIDERS[model.provider].name}. Expect a new contract and prompt re-testing.`,
    );
    if (current.rating && model.rating && current.rating.score > model.rating.score)
      parts.push(`Scores ${current.rating.score - model.rating.score} points lower.`);
    if (model.provider === "deepseek") parts.push("Check your data rules before sending customer data.");
  }
  if (router) parts.push("Needs a router to spot easy requests.");
  return parts.join(" ");
}
