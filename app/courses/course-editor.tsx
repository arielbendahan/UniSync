"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  courseRecordSchema,
  eventListSchema,
  extractedSyllabusSchema,
  type CourseRecord,
  type EventInput,
} from "@/lib/events";

type DraftEvent = EventInput & { localId: string };
type CourseDraft = {
  name: string;
  code: string;
  term: string;
  school: string;
  sourceFileName: string | null;
  finalExamDatePending: boolean;
  finalExamSourceQuote: string;
  finalExamSourcePage: number | null;
};

const emptyDraft: CourseDraft = {
  name: "",
  code: "",
  term: "",
  school: "Concordia University",
  sourceFileName: null,
  finalExamDatePending: false,
  finalExamSourceQuote: "",
  finalExamSourcePage: null,
};

const eventTypes = [
  ["assignment", "Assignment"],
  ["exam", "Exam"],
  ["quiz", "Quiz"],
  ["class", "Class"],
  ["holiday", "Holiday"],
  ["other", "Other"],
] as const;

function freshEvent(): DraftEvent {
  return {
    localId: crypto.randomUUID(),
    title: "",
    date: "",
    time: null,
    type: "assignment",
    sourceQuote: "",
    sourcePage: null,
  };
}

async function getError(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null);
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }
  return fallback;
}

function courseToDraft(course: CourseRecord): CourseDraft {
  return {
    name: course.name,
    code: course.code,
    term: course.term,
    school: course.school,
    sourceFileName: course.sourceFileName,
    finalExamDatePending: course.finalExamDatePending,
    finalExamSourceQuote: course.finalExamSourceQuote,
    finalExamSourcePage: course.finalExamSourcePage,
  };
}

function eventToDraft(event: CourseRecord["events"][number]): DraftEvent {
  return {
    localId: event.id,
    title: event.title,
    date: event.date,
    time: event.time,
    type: event.type,
    sourceQuote: event.sourceQuote,
    sourcePage: event.sourcePage,
  };
}

export default function CourseEditor({ courseId }: { courseId?: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<"upload" | "review">(courseId ? "review" : "upload");
  const [course, setCourse] = useState<CourseDraft>(emptyDraft);
  const [events, setEvents] = useState<DraftEvent[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(courseId ? "Loading course…" : "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    let active = true;
    fetch(`/api/courses/${courseId}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(await getError(response, "Could not load this course."));
        const parsed = courseRecordSchema.safeParse(await response.json());
        if (!parsed.success) throw new Error("The saved course returned unexpected data.");
        if (!active) return;
        setCourse(courseToDraft(parsed.data));
        setEvents(parsed.data.events.map(eventToDraft));
        setStage("review");
        setLoading("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Could not load this course.");
        setLoading("");
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  function updateCourse(field: "name" | "code" | "term" | "school", value: string) {
    setCourse((current) => ({ ...current, [field]: value }));
  }

  function updateEvent<Field extends keyof EventInput>(
    localId: string,
    field: Field,
    value: EventInput[Field],
  ) {
    setEvents((current) =>
      current.map((event) =>
        event.localId === localId ? { ...event, [field]: value } : event,
      ),
    );
  }

  function selectPdf(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    if (selected && selected.size > 12 * 1024 * 1024) {
      setFile(null);
      setError("Choose a PDF smaller than 12 MB.");
      return;
    }
    setFile(selected);
    setError("");
  }

  async function analyzeSyllabus() {
    if (!file) {
      setError("Choose a PDF syllabus first.");
      return;
    }

    setLoading("Gemini is reviewing your syllabus…");
    setError("");
    const formData = new FormData();
    formData.set("syllabus", file);

    try {
      const response = await fetch("/api/syllabi/extract", { method: "POST", body: formData });
      if (!response.ok) throw new Error(await getError(response, "Could not read this syllabus."));
      const parsed = extractedSyllabusSchema.safeParse(await response.json());
      if (!parsed.success) throw new Error("The extracted syllabus details were in an unexpected format.");
      const result = parsed.data;
      setCourse((current) => ({
        ...current,
        name: result.courseName || current.name,
        code: result.courseCode || current.code,
        term: result.term || current.term,
        sourceFileName: file.name,
        finalExamDatePending: result.finalExamDatePending,
        finalExamSourceQuote: result.finalExamSourceQuote,
        finalExamSourcePage: result.finalExamSourcePage,
      }));
      setEvents(
        result.events.map((event) => ({
          ...event,
          localId: crypto.randomUUID(),
          sourceQuote: event.sourceQuote || "",
          sourcePage: event.sourcePage ?? null,
        })),
      );
      setStage("review");
      setLoading("");
    } catch (cause) {
      setLoading("");
      setError(cause instanceof Error ? cause.message : "Could not read this syllabus.");
    }
  }

  function startManualEntry() {
    setCourse(emptyDraft);
    setEvents([]);
    setError("");
    setStage("review");
  }

  async function saveCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsedEvents = eventListSchema.safeParse(
      events.map((draftEvent) => ({
        title: draftEvent.title,
        date: draftEvent.date,
        time: draftEvent.time || null,
        type: draftEvent.type,
        sourceQuote: draftEvent.sourceQuote,
        sourcePage: draftEvent.sourcePage,
      })),
    );
    if (!parsedEvents.success) {
      setError("Every event needs a title and valid date. Check the highlighted fields.");
      return;
    }

    setIsSaving(true);
    try {
      const endpoint = courseId ? `/api/courses/${courseId}` : "/api/courses";
      const response = await fetch(endpoint, {
        method: courseId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...course,
          events: parsedEvents.data,
        }),
      });
      if (!response.ok) throw new Error(await getError(response, "Could not save this course."));
      setLoading("");
      router.push("/");
      router.refresh();
    } catch (cause) {
      setIsSaving(false);
      setError(cause instanceof Error ? cause.message : "Could not save this course.");
    }
  }

  if (loading) {
    return (
      <main className="workflow-page">
        <div className="workflow-loading" role="status" aria-live="polite">
          <div className="loading-orbit"><span /></div>
          <p className="workflow-kicker">JUST A MOMENT</p>
          <h1>{loading}</h1>
          <p className="workflow-subtitle">
            {courseId ? "Fetching your saved course details." : "Looking for dated assignments, exams, and quizzes."}
          </p>
          {!courseId && <div className="loading-track"><span /></div>}
          {!courseId && <p className="privacy-note">Your PDF is sent to Google Gemini for analysis. UniSync does not store the original file.</p>}
        </div>
      </main>
    );
  }

  return (
    <main className="workflow-page">
      <header className="workflow-header">
        <Link className="workflow-brand" href="/">
          <span className="workflow-brand-mark" aria-hidden="true">u.</span>
          <span>unisync</span>
        </Link>
        <Link className="workflow-back" href="/">← <span>Back to overview</span></Link>
      </header>

      <div className="workflow-content">
        <div className="workflow-stepper" aria-label="Course setup steps">
          <span className="step-active"><i>01</i> {courseId ? "Course details" : "Add a course"}</span>
          <span className={stage === "review" ? "step-active" : ""}><i>02</i> Review dates</span>
          <span><i>03</i> Save course</span>
        </div>

        {stage === "upload" ? (
          <section className="workflow-intro">
            <p className="workflow-kicker">A CLEARER SEMESTER STARTS HERE</p>
            <h1>Add a course</h1>
            <p className="workflow-subtitle">Start with the syllabus. We’ll find the dates worth keeping an eye on.</p>

            <div className="upload-card">
              <div className="upload-illustration" aria-hidden="true">
                <svg viewBox="0 0 52 52" fill="none">
                  <path d="M15 5h16l10 10v27a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z" />
                  <path d="M31 5v11h10M18 28h16M18 34h12M18 22h5" />
                  <path d="m26 17-5 5 5-5Zm0 0v-8m0 8 5-5" />
                </svg>
              </div>
              <h2>Drop in your syllabus</h2>
              <p>Upload a PDF and Gemini will look for clearly dated assignments, exams, quizzes, and class events.</p>
              <input
                ref={fileInput}
                className="visually-hidden"
                type="file"
                accept="application/pdf,.pdf"
                onChange={selectPdf}
                aria-label="Choose syllabus PDF"
              />
              <button className="file-picker-button" type="button" onClick={() => fileInput.current?.click()}>
                Choose a PDF
              </button>
              <span className="upload-hint">PDF only · Up to 12 MB</span>
              {file && <div className="selected-file"><span>PDF</span><strong>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(1)} MB</small></div>}
              {error && <div className="workflow-error upload-error" role="alert">{error}</div>}
              <button className="workflow-primary" type="button" disabled={!file} onClick={analyzeSyllabus}>
                Read my syllabus <span aria-hidden="true">→</span>
              </button>
              <p className="privacy-note">Your PDF is sent to Google Gemini for analysis and isn’t stored by UniSync.</p>
            </div>

            <button className="manual-entry-link" type="button" onClick={startManualEntry}>
              Prefer to start from scratch? <strong>Add course details manually</strong>
            </button>
          </section>
        ) : (
          <form className="review-form" onSubmit={saveCourse}>
            <div className="review-title-row">
              <div>
                <p className="workflow-kicker">CHECK THE DETAILS BEFORE SAVING</p>
                <h1>{courseId ? "Edit course" : "Review your course"}</h1>
                <p className="workflow-subtitle">
                  {file || course.sourceFileName
                    ? "We found suggestions in your syllabus. Confirm or change anything that needs adjusting."
                    : "Add your course details and any dates you want in your calendar."}
                </p>
              </div>
              {!courseId && (
                <button className="subtle-button" type="button" onClick={() => setStage("upload")}>← Change PDF</button>
              )}
            </div>

            {error && <div className="workflow-error" role="alert">{error}</div>}

            <section className="review-section">
              <div className="review-section-heading"><span className="review-step-number">01</span><div><h2>Course details</h2><p>These details label your calendar events.</p></div></div>
              <div className="course-fields">
                <label className="field-control field-wide">
                  <span>Course name <i>*</i></span>
                  <input value={course.name} onChange={(event) => updateCourse("name", event.target.value)} placeholder="e.g. Introduction to Psychology" required maxLength={160} />
                </label>
                <label className="field-control">
                  <span>Course code</span>
                  <input value={course.code} onChange={(event) => updateCourse("code", event.target.value)} placeholder="e.g. PSYC 200" maxLength={40} />
                </label>
                <label className="field-control">
                  <span>Term</span>
                  <input value={course.term} onChange={(event) => updateCourse("term", event.target.value)} placeholder="e.g. Winter 2027" maxLength={80} />
                </label>
                <label className="field-control">
                  <span>Institution</span>
                  <input value={course.school} onChange={(event) => updateCourse("school", event.target.value)} placeholder="e.g. Concordia University" maxLength={120} />
                </label>
              </div>
              {course.sourceFileName && <p className="source-file-note">From syllabus: <strong>{course.sourceFileName}</strong> · original PDF is not saved</p>}
              {(course.finalExamDatePending || course.finalExamSourceQuote) && (
                <div className={`pending-exam-note${course.finalExamDatePending ? "" : " pending-exam-note-checked"}`} role="note">
                  <div>
                    <strong>{course.finalExamDatePending ? "Final exam date still to come" : "Final exam schedule checked"}</strong>
                    <p>
                      {course.finalExamDatePending
                        ? "The syllabus says the exam department will publish or schedule this date later. Check its schedule and add the date above when available."
                        : "You marked this exam-schedule reminder as checked."}
                    </p>
                  </div>
                  {course.finalExamSourceQuote && (
                    <blockquote>
                      “{course.finalExamSourceQuote}”
                      {course.finalExamSourcePage && <span> · Page {course.finalExamSourcePage}</span>}
                    </blockquote>
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={!course.finalExamDatePending}
                      onChange={(change) =>
                        setCourse((current) => ({
                          ...current,
                          finalExamDatePending: !change.target.checked,
                        }))
                      }
                    />
                    I’ve checked the exam department’s schedule
                  </label>
                </div>
              )}
            </section>

            <section className="review-section">
              <div className="review-section-heading review-events-heading">
                <span className="review-step-number">02</span>
                <div><h2>Important dates <span className="event-count">{events.length}</span></h2><p>Verify each suggestion before saving.</p></div>
                <button className="add-event-button" type="button" onClick={() => setEvents((current) => [...current, freshEvent()])}>＋ Add date</button>
              </div>

              {events.length === 0 ? (
                <div className="no-events"><span aria-hidden="true">✳</span><p>No dates yet. Add one manually, or save the course and add dates later.</p></div>
              ) : (
                <div className="draft-event-list">
                  {events.map((event, index) => (
                    <article className="draft-event-card" key={event.localId}>
                      <div className="draft-event-top"><span className="draft-event-index">DATE {String(index + 1).padStart(2, "0")}</span><button className="remove-event-button" type="button" onClick={() => setEvents((current) => current.filter((item) => item.localId !== event.localId))}>Remove</button></div>
                      <div className="event-fields">
                        <label className="field-control field-wide">
                          <span>Event name <i>*</i></span>
                          <input value={event.title} onChange={(change) => updateEvent(event.localId, "title", change.target.value)} placeholder="e.g. Midterm exam" required maxLength={160} />
                        </label>
                        <label className="field-control">
                          <span>Date <i>*</i></span>
                          <input type="date" value={event.date} onChange={(change) => updateEvent(event.localId, "date", change.target.value)} required />
                        </label>
                        <label className="field-control">
                          <span>Time <small>(optional)</small></span>
                          <input type="time" value={event.time ?? ""} onChange={(change) => updateEvent(event.localId, "time", change.target.value || null)} />
                        </label>
                        <label className="field-control">
                          <span>Type</span>
                          <select value={event.type} onChange={(change) => {
                            const nextType = eventTypes.find(([value]) => value === change.target.value)?.[0];
                            if (nextType) updateEvent(event.localId, "type", nextType);
                          }}>
                            {eventTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                      </div>
                      <div className={`event-evidence${event.sourceQuote ? "" : " event-evidence-missing"}`}>
                        <span className="evidence-icon" aria-hidden="true">“</span>
                        <div>
                          <span className="evidence-label">{event.sourceQuote ? `SYLLABUS SOURCE${event.sourcePage ? ` · PAGE ${event.sourcePage}` : ""}` : "NO SOURCE QUOTE"}</span>
                          <p>{event.sourceQuote || "No matching text was returned. Double-check this date against your syllabus."}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <div className="review-actions">
              <Link className="subtle-button" href="/">Cancel</Link>
              <button className="workflow-primary" type="submit" disabled={isSaving}>
                {isSaving ? "Saving course…" : courseId ? "Save changes" : "Save course"}
                {!isSaving && <span aria-hidden="true">→</span>}
              </button>
            </div>
            <p className="review-footnote">Saving stores course details and confirmed dates in your local PostgreSQL database. The PDF itself isn’t retained.</p>
          </form>
        )}
      </div>
    </main>
  );
}
