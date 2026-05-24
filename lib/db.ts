import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import * as schema from "./schema";

const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "euaicheck.db");

const sqlite = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("busy_timeout = 5000");

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    system_name TEXT NOT NULL,
    sector TEXT NOT NULL,
    purpose TEXT NOT NULL,
    description TEXT NOT NULL,
    risk_level TEXT NOT NULL,
    risk_rationale TEXT NOT NULL,
    checklist_json TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )
`);

export const db = drizzle(sqlite, { schema });
