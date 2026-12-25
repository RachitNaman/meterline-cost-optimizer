import { expect, it } from "vitest";
import { CHECKED_ON, MODELS } from "./catalog";
import { MIN_SCORE, meets } from "./tiers";
import { QUALITIES, TASKS, type Quality, type Task } from "./workload";

const TIER_NAMES: Record<Quality, string> = {
  frontier: "Frontier (\"must stay frontier\")",
  good: "Good (\"good enough is fine\")",
  cheapest: "Works (\"cheapest that works\")",
};

/** Best tier a model reaches for a task. */
const tierOf = (id: string, task: Task) => QUALITIES.find((q) => meets(MODELS.find((m) => m.id === id)!, task, q));

const WHY: Record<Task, string> = {
  classification: "Errors are cheap and easy to spot-check, so the bar is lowest here.",
  summarisation: "A weak summary misleads quietly, so \"good\" sits slightly above classification.",
  chat: "Customers see every answer, so even the bottom tier needs a mid-range score.",
  rag: "Same bar as chat: the answer is customer-facing and has to stay true to its sources.",
  code: "Wrong code costs an engineer's time, and coding tasks weigh heavily in the index.",
  agentic: "One bad step spoils every step after it, so this has the highest bar.",
};

function modelTiers(): string {
  const scored = MODELS.filter((m) => m.rating).sort((a, b) => b.rating!.score - a.rating!.score);
  const evidence = scored.map(
    (m) => `| ${m.name}${m.preview ? " (preview)" : ""} | ${m.rating!.score} | ${m.rating!.effort} | ${m.rating!.outputRatio}x | ${m.rating!.url} |`,
  );
  const tasks = TASKS.map((task) =>
    [
      `### ${task}`,
      WHY[task],
      "",
      ...QUALITIES.map((q) => {
        const names = scored.filter((m) => tierOf(m.id, task) === q).map((m) => `${m.name} (${m.rating!.score})`);
        return `- **${TIER_NAMES[q]}**, score ${MIN_SCORE[task][q]}+: ${names.join(", ") || "none"}`;
      }),
    ].join("\n"),
  );
  return `# Model tiers

Generated from \`src/lib/catalog.ts\` and \`src/lib/tiers.ts\` by \`src/lib/tiers.test.ts\`; CI fails if they differ.

## Evidence

Scores are the Artificial Analysis Intelligence Index v5.1.1, checked ${CHECKED_ON}. It combines nine evaluations, including Terminal-Bench 4.1, FrontierCode-AA 2.0 and AutomationBench-AA v1.5. "Output ratio" is billed output per token of visible answer, from the reasoning/answer cost split on each model's page.

| Model | Score | Measured at effort | Output ratio | Source |
|---|---|---|---|---|
${evidence.join("\n")}

## Tiers by task

A model sits in the best tier it reaches. A lower requirement also accepts every tier above it.

${tasks.join("\n\n")}

## Where we used judgment

- **The cut-offs are ours; the scores are not.** No public source says "chat needs 40 points". We set the bars by how costly a wrong answer is for each task, and they live in one table in \`tiers.ts\` so they are easy to challenge.
- **One general index stands in for six task types.** We found no current per-task score that covers all these models, so the task changes the bar and not the score. The index leans towards hard agentic work, which probably undersells small models on simple tagging.
- **Scores were earned at high reasoning effort.** The index gives GPT-6 Luna 24 at max effort and 16 at medium. So we recommend a model at the effort it was scored at, and charge for the extra reasoning tokens.
- **Missing ratios.** No reasoning split was found for Gemini 4 Hydrogen, Mistral Large 4 or Mistral 5 Nano. They use 3.9x, the worst ratio we measured.
- **No score, no recommendation.** ${MODELS.filter((m) => !m.rating).map((m) => m.name).join(", ")} have no score on this index version. They can be entered as a current model but are never recommended.
- **Preview models are never recommended** for production work, even when they score well.
`;
}

it("MODEL_TIERS.md matches the tiers the engine uses", async () => {
  await expect(modelTiers()).toMatchFileSnapshot("../../MODEL_TIERS.md");
});

it("asking for higher quality never lowers the bar", () => {
  for (const task of TASKS) {
    const { frontier, good, cheapest } = MIN_SCORE[task];
    expect(frontier).toBeGreaterThanOrEqual(good);
    expect(good).toBeGreaterThanOrEqual(cheapest);
  }
});
