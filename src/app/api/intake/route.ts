import { z } from "zod";
import { askIntake } from "@/lib/ask-intake";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake";
import { clientIp, withinHourlyLimit } from "@/lib/limits";

const bodySchema = z.object({ description: z.string().trim().min(10).max(MAX_DESCRIPTION_CHARS) });
const PER_IP_PER_HOUR = 10;

const fail = (message: string, status: number) => Response.json({ message }, { status });

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(`Describe your workload in 10 to ${MAX_DESCRIPTION_CHARS} characters.`, 400);

  try {
    if (!(await withinHourlyLimit("intake", clientIp(request), PER_IP_PER_HOUR)))
      return fail("You've used the description box a lot this hour. Fill in the form below instead.", 429);

    const result = await askIntake(body.data.description);
    if ("lines" in result) {
      return result.lines.length
        ? Response.json({ lines: result.lines })
        : fail("We couldn't find an LLM workload in that. Mention the model, the job and the volume, or fill in the form below.", 422);
    }
    const messages = {
      off: "The description box is switched off right now. Fill in the form below instead.",
      cap: "The description box has hit its daily budget. Fill in the form below instead.",
      failed: "We couldn't read that description. Fill in the form below instead.",
    };
    return fail(messages[result.error], 503);
  } catch (error) {
    // No database means no working spend cap, so we don't call the LLM at all.
    console.error("intake unavailable", error instanceof Error ? error.message : error);
    return fail("The description box is unavailable right now. Fill in the form below instead.", 503);
  }
}
