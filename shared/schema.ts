import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const filterKeywords = pgTable("filter_keywords", {
  id: serial("id").primaryKey(),
  keyword: text("keyword").notNull(),
  userId: integer("user_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const filterStats = pgTable("filter_stats", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  filteredToday: integer("filtered_today").default(0),
  processingTime: text("processing_time").default("0ms"),
  cpuUsage: text("cpu_usage").default("< 1%"),
  performanceScore: text("performance_score").default("Excellent"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertFilterKeywordSchema = createInsertSchema(filterKeywords).omit({
  id: true,
  createdAt: true,
});

export const insertFilterStatsSchema = createInsertSchema(filterStats).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type FilterKeyword = typeof filterKeywords.$inferSelect;
export type InsertFilterKeyword = z.infer<typeof insertFilterKeywordSchema>;
export type FilterStats = typeof filterStats.$inferSelect;
export type InsertFilterStats = z.infer<typeof insertFilterStatsSchema>;
