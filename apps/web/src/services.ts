import { createAuth } from "@free/auth";
import { createDb } from "@free/db";

import { ENV } from "./env.server";

export const db = createDb(ENV);
export const auth = createAuth(ENV, db);
