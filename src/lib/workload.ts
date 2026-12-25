import { z } from "zod";
import { MODELS } from "./catalog";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good", "cheapest"] as const;

const share = z.number().min(0).max(1);

export const workloadLineSchema = z.object({
  modelId: z.string().refine((id) => MODELS.some((m) => m.id === id), "Unknown model"),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  inputTokens: z.number().int().positive().max(1_000_000),
  outputTokens: z.number().int().nonnegative().max(400_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  /** Share of input tokens that is an identical prefix on every request. */
  repeatedPrefixShare: share,
  /** Share of requests that can wait up to 24 hours. */
  batchableShare: share,
  /** Levers already in use: they belong in today's bill, not in the savings. */
  usesCaching: z.boolean().default(false),
  usesBatch: z.boolean().default(false),
});

export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Task = WorkloadLine["task"];
export type Quality = WorkloadLine["quality"];
