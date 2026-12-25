import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";

/** The brief's ceiling. A misconfigured env var can lower the cap but never raise it. */
const MAX_DAILY_USD = 5;

function dailyCapMicroUsd(): number {
  const configured = Number(process.env.LLM_DAILY_CAP_USD ?? 3);
  return Math.round(Math.min(Math.max(configured || 0, 0), MAX_DAILY_USD) * 1e6);
}

/** Counts a hit in the current clock hour and says whether it is within the limit. */
export async function withinHourlyLimit(action: string, who: string, limit: number): Promise<boolean> {
  // Hashed so the table holds no raw IP addresses or emails.
  const key = createHash("sha256").update(`${action}:${who}`).digest("hex");
  const [row] = await db()<{ hits: number }[]>`
    insert into rate_limits (key, window_start, hits)
    values (${key}, date_trunc('hour', now()), 1)
    on conflict (key, window_start) do update set hits = rate_limits.hits + 1
    returning hits`;
  return row.hits <= limit;
}

/** Vercel sets x-forwarded-for itself, so clients cannot spoof it there. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/**
 * Reserves the worst-case cost before calling the LLM. One atomic statement, so
 * parallel requests cannot slip past the cap together.
 */
export async function reserveSpend(microUsd: number): Promise<boolean> {
  const cap = dailyCapMicroUsd();
  if (microUsd > cap) return false;
  const rows = await db()`
    insert into llm_spend (day, micro_usd) values ((now() at time zone 'utc')::date, ${microUsd})
    on conflict (day) do update set micro_usd = llm_spend.micro_usd + ${microUsd}
    where llm_spend.micro_usd + ${microUsd} <= ${cap}
    returning micro_usd`;
  return rows.length > 0;
}

/** Gives back what a successful call reserved but did not use. */
export async function refundSpend(microUsd: number): Promise<void> {
  await db()`
    update llm_spend set micro_usd = greatest(0, micro_usd - ${microUsd})
    where day = (now() at time zone 'utc')::date`;
}
