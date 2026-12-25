import { describe, expect, it } from "vitest";
import { parseIntake } from "./intake";

const good = {
  modelId: "gpt-4o",
  requestsPerMonth: 40_000,
  inputTokens: 2_500,
  outputTokens: 300,
  task: "chat",
  quality: "good",
  repeatedPrefixShare: 0.8,
  batchableShare: 0,
  usesCaching: false,
  usesBatch: false,
  inferred: ["modelId"],
};
const text = "Support bot on GPT-4-class models, about 40k chats a month, long system prompt";
const parse = (over: object, description = text) => parseIntake(JSON.stringify({ lines: [{ ...good, ...over }] }), description);

describe("parseIntake", () => {
  it("accepts valid output", () => {
    expect(parse({})?.[0].line).toMatchObject({ modelId: "gpt-4o", requestsPerMonth: 40_000 });
  });

  it("marks numbers missing from the description as inferred, even if the model doesn't admit it", () => {
    expect(parse({})?.[0].inferred).toEqual(["modelId", "inputTokens", "outputTokens"]);
  });

  it("recognises 40k, 1.5m and 200,000 as stated", () => {
    const l = parse({ requestsPerMonth: 1_500_000, inputTokens: 40_000, outputTokens: 200_000, inferred: [] }, "1.5M calls, 40k in, 200,000 out");
    expect(l?.[0].inferred).toEqual([]);
  });

  it.each([
    ["an unknown model", { modelId: "gpt-99" }],
    ["a percentage instead of a share", { repeatedPrefixShare: 80 }],
    ["zero requests", { requestsPerMonth: 0 }],
    ["a string number", { inputTokens: "2500" }],
    ["a missing field", { task: undefined }],
  ])("rejects %s", (_, over) => {
    expect(parse(over)).toBeNull();
  });

  it("rejects text that is not JSON, and too many lines", () => {
    expect(parseIntake("Sure! Here are your lines:", text)).toBeNull();
    expect(parseIntake(JSON.stringify({ lines: Array(11).fill(good) }), text)).toBeNull();
  });

  it("returns no lines when the text describes no workload", () => {
    expect(parseIntake('{"lines":[]}', "hello")).toEqual([]);
  });
});
