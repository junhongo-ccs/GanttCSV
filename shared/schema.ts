import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const csvFiles = pgTable("csv_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalData: jsonb("original_data").notNull(),
  ganttData: jsonb("gantt_data").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const ganttTaskSchema = z.object({
  id: z.string(),
  taskName: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  progress: z.number().min(0).max(100).default(0),
  dependencies: z.array(z.string()).default([]),
  color: z.string().optional(),
});

export const csvFileSchema = z.object({
  filename: z.string(),
  tasks: z.array(ganttTaskSchema),
});

export const insertCsvFileSchema = createInsertSchema(csvFiles).pick({
  filename: true,
  originalData: true,
  ganttData: true,
});

export type InsertCsvFile = z.infer<typeof insertCsvFileSchema>;
export type CsvFile = typeof csvFiles.$inferSelect;
export type GanttTask = z.infer<typeof ganttTaskSchema>;
export type CsvFileData = z.infer<typeof csvFileSchema>;
