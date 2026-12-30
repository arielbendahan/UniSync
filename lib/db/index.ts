import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDatabase = globalThis as typeof globalThis & {
  unisyncSql?: ReturnType<typeof postgres>;
};

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured. See .env.example.");
  }

  const sql =
    globalForDatabase.unisyncSql ??
    postgres(databaseUrl, {
      max: 5,
      connect_timeout: 5,
      idle_timeout: 20,
    });

  globalForDatabase.unisyncSql = sql;
  return drizzle(sql, { schema });
}
