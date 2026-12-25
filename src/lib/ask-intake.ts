import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getModel } from "./catalog";
import { INTAKE_PROMPT, intakeOutputSchema, parseIntake, type IntakeLine } from "./intake";
import { refundSpend, reserveSpend } from "./limits";

/** Extraction is a small-model job. Using a frontier model here would be, well, overkill. */
const MODEL = "claude-haiku-5-5";
const MAX_OUTPUT_TOKENS = 4_000;
/** Generous bound on prompt + schema + a 2,000-character description. */
const MAX_INPUT_TOKENS = 15_000;
const TIMEOUT_MS = 20_000;

const { input, output, cacheWrite } = getModel(MODEL).rates;
/** USD per 1M tokens is the same number as micro-USD per token. */
const WORST_CASE_MICRO_USD = Math.ceil(MAX_INPUT_TOKENS * cacheWrite + MAX_OUTPUT_TOKENS * output);

export type IntakeResult = { lines: IntakeLine[] } | { error: "off" | "cap" | "failed" };

export async function askIntake(description: string): Promise<IntakeResult> {
  if (!process.env.ANTHROPIC_API_KEY) return { error: "off" };
  if (!(await reserveSpend(WORST_CASE_MICRO_USD))) return { error: "cap" };

  let response: Anthropic.Message;
  try {
    // No retries: each one would spend money we have not reserved.
    response = await new Anthropic({ maxRetries: 0, timeout: TIMEOUT_MS }).messages.create({
      model: MODEL,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: INTAKE_PROMPT,
      messages: [{ role: "user", content: `<description>\n${description}\n</description>` }],
      output_config: { effort: "low", format: zodOutputFormat(intakeOutputSchema) },
    });
  } catch (error) {
    // The reservation stays: a timed-out call may still have been billed.
    console.error("intake call failed", error instanceof Error ? error.name : "unknown error");
    return { error: "failed" };
  }

  const used = Math.ceil(response.usage.input_tokens * input + response.usage.output_tokens * output);
  await refundSpend(Math.max(0, WORST_CASE_MICRO_USD - used));

  if (response.stop_reason !== "end_turn") return { error: "failed" };
  const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
  const lines = parseIntake(text, description);
  return lines ? { lines } : { error: "failed" };
}
