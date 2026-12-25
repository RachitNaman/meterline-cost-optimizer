import type { Model } from "./catalog";
import type { Quality, Task } from "./workload";

/**
 * Minimum Artificial Analysis Intelligence Index (v5.1.1) for each quality
 * requirement. The scores are evidence; these cut-offs are our judgment. They
 * rise with the cost of a wrong answer: a mislabelled ticket is cheap, a bad
 * step in an agent run spoils every step after it.
 */
export const MIN_SCORE: Record<Task, Record<Quality, number>> = {
  classification: { frontier: 54, good: 34, cheapest: 24 },
  summarisation: { frontier: 54, good: 37, cheapest: 24 },
  chat: { frontier: 54, good: 40, cheapest: 34 },
  rag: { frontier: 54, good: 40, cheapest: 34 },
  code: { frontier: 59, good: 47, cheapest: 37 },
  agentic: { frontier: 59, good: 51, cheapest: 47 },
};

/** Unscored and preview models never qualify: no evidence, no recommendation. */
export function meets(model: Model, task: Task, quality: Quality): boolean {
  return !model.preview && model.rating !== null && model.rating.score >= MIN_SCORE[task][quality];
}
