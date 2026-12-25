import { z } from "zod";
import { MAX_LINES } from "@/lib/intake";
import { clientIp, withinHourlyLimit } from "@/lib/limits";
import { saveReport } from "@/lib/reports";
import { workloadLineSchema } from "@/lib/workload";

const bodySchema = z.object({ workload: z.array(workloadLineSchema).min(1).max(MAX_LINES) });
const PER_IP_PER_HOUR = 60;

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ message: "That workload isn't valid." }, { status: 400 });
  try {
    if (!(await withinHourlyLimit("report", clientIp(request), PER_IP_PER_HOUR)))
      return Response.json({ message: "Too many reports this hour." }, { status: 429 });
    return Response.json({ id: await saveReport(body.data.workload) }, { status: 201 });
  } catch (error) {
    console.error("saving report failed", error instanceof Error ? error.message : error);
    return Response.json({ message: "Reports can't be saved right now." }, { status: 503 });
  }
}
