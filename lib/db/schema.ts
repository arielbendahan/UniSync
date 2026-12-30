import {
  boolean,
  date,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  code: varchar("code", { length: 40 }).notNull().default(""),
  term: varchar("term", { length: 80 }).notNull().default(""),
  school: varchar("school", { length: 120 }).notNull().default(""),
  sourceFileName: varchar("source_file_name", { length: 255 }),
  finalExamDatePending: boolean("final_exam_date_pending").notNull().default(false),
  finalExamSourceQuote: text("final_exam_source_quote").notNull().default(""),
  finalExamSourcePage: integer("final_exam_source_page"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const courseEvents = pgTable("course_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 160 }).notNull(),
  date: date("event_date", { mode: "string" }).notNull(),
  time: varchar("event_time", { length: 5 }),
  type: varchar("event_type", { length: 24 }).notNull(),
  sourceQuote: text("source_quote").notNull().default(""),
  sourcePage: integer("source_page"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CourseRow = typeof courses.$inferSelect;
export type CourseEventRow = typeof courseEvents.$inferSelect;
