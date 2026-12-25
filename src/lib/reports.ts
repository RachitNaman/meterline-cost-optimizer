import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { db } from "./db";
import { optimise, type Report } from "./engine";
import type { WorkloadLine } from "./workload";

export interface SavedReport {
  workload: WorkloadLine[];
  report: Report;
  createdAt: Date;
}

const ID = /^[\w-]{12}$/;

/** Stores the result as well as the input, so a shared link never changes when prices do. */
export async function saveReport(workload: WorkloadLine[]): Promise<string> {
  const id = randomBytes(9).toString("base64url");
  const sql = db();
  await sql`
    insert into reports (id, workload, report)
    values (${id}, ${sql.json(workload as never)}, ${sql.json(optimise(workload) as never)})`;
  return id;
}

/** Cached per request: the page and its metadata both need it. */
export const loadReport = cache(async (id: string): Promise<SavedReport | null> => {
  if (!ID.test(id)) return null;
  const [row] = await db()<SavedReport[]>`
    select workload, report, created_at as "createdAt" from reports where id = ${id}`;
  return row ?? null;
});
