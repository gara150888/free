import type { Session } from "@free/auth";
import type { Database } from "@free/db";

export type Context = {
  session: Session | null;
  db: Database;
};
