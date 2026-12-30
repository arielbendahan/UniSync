import { z } from "zod";

export const eventTypeSchema = z.enum([
  "assignment",
  "exam",
  "quiz",
  "class",
  "holiday",
  "other",
]);

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a calendar date.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Use a valid calendar date.");

export const eventInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  date: dateSchema,
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable(),
  type: eventTypeSchema,
  sourceQuote: z.string().max(1200),
  sourcePage: z.number().int().min(1).max(1000).nullable(),
});

export const eventListSchema = z.array(eventInputSchema).max(100);

export const courseInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  code: z.string().trim().max(40),
  term: z.string().trim().max(80),
  school: z.string().trim().max(120),
  sourceFileName: z.string().trim().max(255).nullable(),
  finalExamDatePending: z.boolean().default(false),
  finalExamSourceQuote: z.string().max(1200).default(""),
  finalExamSourcePage: z.number().int().min(1).max(1000).nullable().default(null),
  events: eventListSchema,
});

export const extractedSyllabusSchema = z.object({
  courseName: z.string().max(160),
  courseCode: z.string().max(40),
  term: z.string().max(80),
  finalExamDatePending: z.boolean(),
  finalExamSourceQuote: z.string().max(1200),
  finalExamSourcePage: z.number().int().min(1).max(1000).nullable(),
  events: z.array(
    z.object({
      title: z.string().min(1).max(160),
      date: dateSchema,
      time: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .nullable(),
      type: eventTypeSchema,
      sourceQuote: z.string().max(1200),
      sourcePage: z.number().int().min(1).max(1000).nullable(),
    }),
  ).max(100),
});

export const courseRecordSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  code: z.string(),
  term: z.string(),
  school: z.string(),
  sourceFileName: z.string().nullable(),
  finalExamDatePending: z.boolean(),
  finalExamSourceQuote: z.string(),
  finalExamSourcePage: z.number().int().min(1).max(1000).nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  events: z.array(
    eventInputSchema.extend({
      id: z.string().uuid(),
      courseId: z.string().uuid(),
      createdAt: z.string().datetime(),
    }),
  ),
});

export const courseRecordsSchema = z.array(courseRecordSchema);

export type CourseInput = z.infer<typeof courseInputSchema>;
export type EventInput = z.infer<typeof eventInputSchema>;
export type ExtractedSyllabus = z.infer<typeof extractedSyllabusSchema>;
export type CourseRecord = z.infer<typeof courseRecordSchema>;
