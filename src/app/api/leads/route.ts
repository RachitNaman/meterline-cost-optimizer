import { db } from "@/lib/db";
import { sendReportEmail } from "@/lib/email";
import { leadSchema } from "@/lib/lead";
import { clientIp, withinHourlyLimit } from "@/lib/limits";
import { loadReport } from "@/lib/reports";

const PER_IP_PER_HOUR = 5;
/** Stops the form being used to flood someone else's inbox. */
const PER_ADDRESS_PER_HOUR = 2;

export async function POST(request: Request) {
  const body = leadSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ message: "Check your email address and try again." }, { status: 400 });
  const lead = body.data;
  // Look successful, so the bot doesn't try again.
  if (lead.website) return Response.json({ emailed: true }, { status: 201 });

  try {
    const allowed =
      (await withinHourlyLimit("lead", clientIp(request), PER_IP_PER_HOUR)) &&
      (await withinHourlyLimit("lead-address", lead.email.toLowerCase(), PER_ADDRESS_PER_HOUR));
    if (!allowed) return Response.json({ message: "Too many requests. Try again in an hour." }, { status: 429 });
    if (!(await loadReport(lead.reportId))) return Response.json({ message: "That report doesn't exist." }, { status: 404 });

    await db()`
      insert into leads (report_id, kind, email, company, role, spend_band, wants_call)
      values (${lead.reportId}, ${lead.kind}, ${lead.email}, ${lead.company || null}, ${lead.role || null},
              ${lead.spendBand ?? null}, ${lead.wantsCall})`;
  } catch (error) {
    console.error("saving lead failed", error instanceof Error ? error.message : error);
    return Response.json({ message: "We couldn't save that. Try again in a minute." }, { status: 503 });
  }
  return Response.json({ emailed: await sendReportEmail(lead) }, { status: 201 });
}
