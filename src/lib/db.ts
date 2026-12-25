import "server-only";
import postgres from "postgres";

let client: postgres.Sql | undefined;

/** Throws when DATABASE_URL is missing; callers treat that like any other outage. */
export function db(): postgres.Sql {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  // prepare: false keeps us compatible with Neon and Supabase connection poolers.
  client ??= postgres(process.env.DATABASE_URL, { prepare: false, max: 5, connect_timeout: 5 });
  return client;
}
