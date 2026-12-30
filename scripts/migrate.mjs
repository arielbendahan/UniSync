import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env.local first.");
}

const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../drizzle");
const migrationFiles = (await readdir(directory))
  .filter((file) => file.endsWith(".sql"))
  .sort();
const sql = postgres(databaseUrl, { max: 1, connect_timeout: 5 });

try {
  await sql`CREATE TABLE IF NOT EXISTS unisync_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`;

  for (const name of migrationFiles) {
    const [existing] = await sql`SELECT name FROM unisync_migrations WHERE name = ${name}`;
    if (existing) continue;

    const migration = await readFile(path.join(directory, name), "utf8");
    await sql.begin(async (transaction) => {
      const statements = migration
        .split(/;\s*(?:\r?\n|$)/)
        .map((statement) => statement.trim())
        .filter(Boolean);

      for (const statement of statements) {
        await transaction.unsafe(statement);
      }
      await transaction`INSERT INTO unisync_migrations (name) VALUES (${name})`;
    });
    console.log(`Applied ${name}`);
  }
} finally {
  await sql.end();
}

if (migrationFiles.length === 0) {
  console.log("No database migrations found.");
}
