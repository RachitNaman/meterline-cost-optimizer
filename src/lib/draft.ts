import { useSyncExternalStore } from "react";
import type { Field, IntakeLine } from "./intake";
import { QUALITIES, TASKS, workloadLineSchema, type WorkloadLine } from "./workload";

/** A workload line as typed: numbers stay strings, shares are percentages. */
export interface DraftLine {
  key: string;
  modelId: string;
  task: string;
  quality: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  repeatedPrefixShare: string;
  batchableShare: string;
  usesCaching: boolean;
  usesBatch: boolean;
  /** Fields the AI guessed and the user has not touched yet. */
  inferred: Field[];
}

export const emptyLine = (key: string): DraftLine => ({
  key,
  modelId: "gpt-4o",
  task: TASKS[0],
  quality: QUALITIES[1],
  requestsPerMonth: "",
  inputTokens: "",
  outputTokens: "",
  repeatedPrefixShare: "0",
  batchableShare: "0",
  usesCaching: false,
  usesBatch: false,
  inferred: [],
});

export const fromIntake = ({ line, inferred }: IntakeLine): DraftLine => ({
  key: crypto.randomUUID(),
  modelId: line.modelId,
  task: line.task,
  quality: line.quality,
  requestsPerMonth: String(line.requestsPerMonth),
  inputTokens: String(line.inputTokens),
  outputTokens: String(line.outputTokens),
  repeatedPrefixShare: String(Math.round(line.repeatedPrefixShare * 100)),
  batchableShare: String(Math.round(line.batchableShare * 100)),
  usesCaching: line.usesCaching,
  usesBatch: line.usesBatch,
  inferred,
});

const toNumber = (text: string) => (text.trim() === "" ? NaN : Number(text));

/** The valid line, or the names of the fields that need fixing. */
export function toLine(draft: DraftLine): { line: WorkloadLine } | { invalid: string[] } {
  const parsed = workloadLineSchema.safeParse({
    ...draft,
    requestsPerMonth: toNumber(draft.requestsPerMonth),
    inputTokens: toNumber(draft.inputTokens),
    outputTokens: toNumber(draft.outputTokens),
    repeatedPrefixShare: toNumber(draft.repeatedPrefixShare) / 100,
    batchableShare: toNumber(draft.batchableShare) / 100,
  });
  return parsed.success ? { line: parsed.data } : { invalid: parsed.error.issues.map((i) => String(i.path[0])) };
}

// The form lives in localStorage so it survives a reload.
const KEY = "overkill.draft.v1";
const INITIAL: DraftLine[] = [emptyLine("first")];
let current: DraftLine[] | undefined;
const listeners = new Set<() => void>();

function read(): DraftLine[] {
  if (current) return current;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved) && saved.length)
      current = saved.map((line, i) => ({ ...emptyLine(String(i)), ...(line as Partial<DraftLine>) }));
  } catch {
    // Storage blocked or corrupted: start with an empty form.
  }
  return (current ??= INITIAL);
}

export function setDraft(lines: DraftLine[]): void {
  current = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Private mode or full storage: the form still works, it just won't persist.
  }
  listeners.forEach((notify) => notify());
}

export const useDraft = () =>
  useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    read,
    () => INITIAL,
  );
