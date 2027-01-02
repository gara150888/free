import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import type { DatabaseConfig } from "./config";
import { relations } from "./relations";

export { and, asc, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";

export function createDb(env: DatabaseConfig) {
  const sqlClient = neon(env.DATABASE_URL);
  return drizzle({ client: sqlClient, relations });
}

export type Database = ReturnType<typeof createDb>;
