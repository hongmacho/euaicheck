import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const assessments = sqliteTable("assessments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  systemName: text("system_name").notNull(),
  sector: text("sector").notNull(),
  purpose: text("purpose").notNull(),
  description: text("description").notNull(),
  riskLevel: text("risk_level").notNull(),
  riskRationale: text("risk_rationale").notNull(),
  checklistJson: text("checklist_json").notNull(),
  recommendations: text("recommendations").notNull(),
  createdAt: integer("created_at")
    .notNull()
    .default(sql`(unixepoch())`),
});

export type Assessment = typeof assessments.$inferSelect;
export type NewAssessment = typeof assessments.$inferInsert;
