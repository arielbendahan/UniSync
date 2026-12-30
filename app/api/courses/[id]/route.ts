import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { courseEvents, courses } from "@/lib/db/schema";
import { courseInputSchema } from "@/lib/events";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });

    const events = await db
      .select()
      .from(courseEvents)
      .where(eq(courseEvents.courseId, id))
      .orderBy(courseEvents.date);

    return NextResponse.json({ ...course, events });
  } catch (error) {
    console.error("Failed to load course from PostgreSQL.", error);
    return NextResponse.json({ error: "Could not load this course. Check the database connection." }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = courseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the course and event details, then try saving again." }, { status: 400 });
  }

  try {
    const db = getDb();
    const updatedCourse = await db.transaction(async (transaction) => {
      const [course] = await transaction
        .update(courses)
        .set({
          name: parsed.data.name,
          code: parsed.data.code,
          term: parsed.data.term,
          school: parsed.data.school,
          sourceFileName: parsed.data.sourceFileName,
          finalExamDatePending: parsed.data.finalExamDatePending,
          finalExamSourceQuote: parsed.data.finalExamSourceQuote,
          finalExamSourcePage: parsed.data.finalExamSourcePage,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, id))
        .returning();

      if (!course) return null;

      await transaction.delete(courseEvents).where(eq(courseEvents.courseId, id));
      const events =
        parsed.data.events.length > 0
          ? await transaction
              .insert(courseEvents)
              .values(parsed.data.events.map((event) => ({ ...event, courseId: id })))
              .returning()
          : [];

      return { ...course, events };
    });

    if (!updatedCourse) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("Failed to update course in PostgreSQL.", error);
    return NextResponse.json({ error: "Could not update this course. Check your database connection and try again." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [deletedCourse] = await db
      .delete(courses)
      .where(eq(courses.id, id))
      .returning({ id: courses.id });

    if (!deletedCourse) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    return NextResponse.json({ message: "Course deleted." });
  } catch (error) {
    console.error("Failed to delete course from PostgreSQL.", error);
    return NextResponse.json(
      { error: "Could not delete this course. Check your database connection and try again." },
      { status: 503 },
    );
  }
}
