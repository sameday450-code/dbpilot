import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config.js";
export const pool = new Pool({ connectionString: env.DATABASE_URL, ssl: env.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined });
export const db = drizzle({ client: pool });
