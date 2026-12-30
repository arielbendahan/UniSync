import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { courseEvents, courses } from "@/lib/db/schema";
import { courseInputSchema } from "@/lib/events";

export async function GET() {
  try {
    const db = getDb();
    const [courseRows, eventRows] = await Promise.all([
      db.select().from(courses).orderBy(desc(courses.createdAt)),
      db.select().from(courseEvents).orderBy(courseEvents.date),
    ]);
    const eventsByCourse = new Map<string, typeof eventRows>();

    for (const event of eventRows) {
      const currentEvents = eventsByCourse.get(event.courseId) ?? [];
      currentEvents.push(event);
      eventsByCourse.set(event.courseId, currentEvents);
    }

    return NextResponse.json(
      courseRows.map((course) => ({
        ...course,
        events: eventsByCourse.get(course.id) ?? [],
      })),
    );
  } catch (error) {
    console.error("Failed to load courses from PostgreSQL.", error);
    return NextResponse.json(
      { error: "Could not load courses. Check that PostgreSQL is running and migrations have been applied." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = courseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the course and event details, then try saving again." }, { status: 400 });
  }

  try {
    const db = getDb();
    const savedCourse = await db.transaction(async (transaction) => {
      const [course] = await transaction
        .insert(courses)
        .values({
          name: parsed.data.name,
          code: parsed.data.code,
          term: parsed.data.term,
          school: parsed.data.school,
          sourceFileName: parsed.data.sourceFileName,
          finalExamDatePending: parsed.data.finalExamDatePending,
          finalExamSourceQuote: parsed.data.finalExamSourceQuote,
          finalExamSourcePage: parsed.data.finalExamSourcePage,
        })
        .returning();

      const events =
        parsed.data.events.length > 0
          ? await transaction
              .insert(courseEvents)
              .values(parsed.data.events.map((event) => ({ ...event, courseId: course.id })))
              .returning()
          : [];

      return { ...course, events };
    });

    return NextResponse.json(savedCourse, { status: 201 });
  } catch (error) {
    console.error("Failed to save course to PostgreSQL.", error);
    return NextResponse.json({ error: "Could not save this course. Check your database connection and try again." }, { status: 503 });
  }
}
