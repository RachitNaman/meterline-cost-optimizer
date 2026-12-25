import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "./catalog";
import { LEVERS, modelCost, optimise, optimiseLine } from "./engine";
import { QUALITIES, TASKS, workloadLineSchema, type WorkloadLine } from "./workload";

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "claude-opus-5-6",
  requestsPerMonth: 100_000,
  inputTokens: 4_000,
  outputTokens: 500,
  task: "chat",
  quality: "frontier",
  repeatedPrefixShare: 0,
  batchableShare: 0,
  usesCaching: false,
  usesBatch: false,
  ...over,
});
const off = { batch: false, caching: false };

describe("modelCost", () => {
  it("prices plain traffic from list rates", () => {
    // 400M in x $4 + 50M out x $20
    expect(modelCost(getModel("claude-opus-5-6"), line(), off)).toBeCloseTo(1600 + 1000);
  });

  it("charges cache writes once per lifetime window and reads for the rest", () => {
    // 2,000-token prefix; 8,640 five-minute windows a month
    const expected = 8_640 * 0.002 * 5 + 91_360 * 0.002 * 0.2 + 800 + 1000;
    const cost = modelCost(getModel("claude-opus-5-6"), line({ repeatedPrefixShare: 0.5 }), { batch: false, caching: true });
    expect(cost).toBeCloseTo(expected);
  });

  it("does not cache a prefix below the provider minimum", () => {
    const short = line({ inputTokens: 600, repeatedPrefixShare: 0.5 });
    const model = getModel("claude-opus-5-6");
    expect(modelCost(model, short, { batch: false, caching: true })).toBe(modelCost(model, short, off));
  });

  it("does not stack batch and cache discounts on Groq", () => {
    const l = line({ modelId: "openai/gpt-oss-120b", repeatedPrefixShare: 1, batchableShare: 1 });
    // everything at half of list: 400M x $0.33 + 50M x $0.71
    expect(modelCost(getModel("openai/gpt-oss-120b"), l, { batch: true, caching: true })).toBeCloseTo((132 + 35.5) / 2);
  });

  it("bills a replacement for its thinking, but takes the user's own figure as billed", () => {
    const l = line({ modelId: "gpt-4o", inputTokens: 1, outputTokens: 1_000 });
    expect(modelCost(getModel("gpt-4o"), l, off)).toBeCloseTo(100 * 10, 0);
    expect(modelCost(getModel("claude-opus-5-6"), l, off)).toBeCloseTo(100 * 2.4 * 20, 0);
    // short answers hit the floor: 20 + 200 tokens, not 20 x 2.4
    const tag = { ...l, outputTokens: 20 };
    expect(modelCost(getModel("claude-opus-5-6"), tag, off)).toBeCloseTo(100_000 * 220 * 20 / 1e6, 0);
  });

  it("uses long-context rates above the threshold", () => {
    const l = line({ modelId: "claude-haiku-5-5", requestsPerMonth: 1_000, inputTokens: 150_000, outputTokens: 0 });
    expect(modelCost(getModel("claude-haiku-5-5"), l, off)).toBeCloseTo(150 * 0.5);
  });
});

describe("optimise", () => {
  it("never double-counts: levers sum to the total and none is negative, for every model and task", () => {
    for (const { id: modelId } of MODELS)
      for (const task of TASKS)
        for (const quality of QUALITIES)
          for (const share of [0, 0.6, 1])
            for (const used of [false, true]) {
              const report = optimise([
                line({ modelId, task, quality, repeatedPrefixShare: share, batchableShare: share, usesBatch: used, usesCaching: used }),
              ]);
              const levers = LEVERS.map((l) => report.savingsByLever[l]);
              expect(levers.reduce((a, b) => a + b, 0)).toBeCloseTo(report.monthlySavings, 6);
              expect(Math.min(...levers)).toBeGreaterThanOrEqual(-1e-9);
            }
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const l = line({ modelId: "claude-opus-4-8", repeatedPrefixShare: 0.8 });
    const { best, currentCost } = optimiseLine(l);
    expect(best.model.id).not.toBe("claude-opus-4-8");
    const cachingOnOldModel = currentCost - modelCost(getModel("claude-opus-4-8"), l, { batch: false, caching: true });
    expect(best.savings.caching).toBeLessThan(cachingOnOldModel);
  });

  it("does not claim caching savings where caching is already automatic", () => {
    const { options } = optimiseLine(line({ modelId: "gpt-6.3-astra", repeatedPrefixShare: 0.8 }));
    for (const o of options.filter((o) => o.model.provider === "openai")) expect(o.savings.caching).toBe(0);
  });

  it("reports zero when the setup is already efficient", () => {
    const report = optimise([
      line({ modelId: "claude-haiku-5-5", task: "classification", quality: "cheapest", repeatedPrefixShare: 0.5, usesCaching: true }),
    ]);
    expect(report.monthlySavings).toBe(0);
  });

  it("does not suggest a new model for a trivial gain", () => {
    // GPT-6 Luna undercuts Haiku here by under $2 a month: not worth a migration
    const l = line({ modelId: "claude-haiku-5-5", task: "classification", quality: "cheapest", repeatedPrefixShare: 0.5 });
    expect(optimiseLine(l).best.model.id).toBe("claude-haiku-5-5");
  });

  it("never recommends an unscored or preview model as a replacement", () => {
    for (const task of TASKS)
      for (const quality of QUALITIES)
        for (const { model, router } of optimiseLine(line({ modelId: "gpt-5.6-sol", task, quality })).options)
          for (const m of [model, router])
            if (m && m.id !== "gpt-5.6-sol") expect(m.rating !== null && !m.preview).toBe(true);
  });

  it("keeps routing off when the user must stay on frontier", () => {
    expect(optimiseLine(line()).best.router).toBeNull();
  });
});

describe("workloadLineSchema", () => {
  it("rejects unknown models and out-of-range shares", () => {
    expect(workloadLineSchema.safeParse(line({ modelId: "gpt-99" })).success).toBe(false);
    expect(workloadLineSchema.safeParse(line({ repeatedPrefixShare: 40 })).success).toBe(false);
  });
});
