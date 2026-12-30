"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { courseRecordsSchema, type CourseRecord } from "@/lib/events";

type DashboardEvent = CourseRecord["events"][number] & {
  course: CourseRecord;
};

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function eventDateLabel(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  return {
    month: parsed.toLocaleDateString("en", { month: "short" }).toUpperCase(),
    day: parsed.toLocaleDateString("en", { day: "2-digit" }),
    weekday: parsed.toLocaleDateString("en", { weekday: "short" }).toUpperCase(),
  };
}

function initials(course: CourseRecord) {
  return (course.code || course.name).trim().charAt(0).toUpperCase();
}

function colorFor(index: number) {
  return ["violet", "mint", "peach"][index % 3];
}

function Icon({
  name,
  size = 18,
}: {
  name: "grid" | "book" | "calendar" | "settings" | "plus" | "search" | "bell" | "arrow" | "clock" | "check" | "sparkle" | "chevron" | "chevron-left" | "trash";
  size?: number;
}) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" /><path d="M8 7h8" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    "chevron-left": <path d="m15 18-6-6 6-6" />,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" /><path d="M10 11v5m4-5v5" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M8 9.5c3.3 0 5.8.7 8 2.4 2.2-1.7 4.7-2.4 8-2.4v14c-3.3 0-5.8.7-8 2.4-2.2-1.7-4.7-2.4-8-2.4v-14Z" />
        <path d="M16 12v13" />
      </svg>
    </div>
  );
}

export default function Home() {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [today, setToday] = useState("");
  const [viewedMonth, setViewedMonth] = useState<Date | null>(null);
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);
  const [courseDeleteError, setCourseDeleteError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/courses")
      .then(async (response) => {
        const body: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
              ? body.error
              : "Could not load your courses.";
          throw new Error(message);
        }
        const parsed = courseRecordsSchema.safeParse(body);
        if (!parsed.success) throw new Error("The server returned course data in an unexpected format.");
        if (active) {
          const now = new Date();
          setCourses(parsed.data);
          setToday(localDateKey(now));
          setViewedMonth(new Date(now.getFullYear(), now.getMonth(), 1));
          setLoadError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          const now = new Date();
          setToday(localDateKey(now));
          setViewedMonth(new Date(now.getFullYear(), now.getMonth(), 1));
          setLoadError(cause instanceof Error ? cause.message : "Could not load your courses.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function deleteCourse(course: CourseRecord) {
    const courseLabel = course.code ? `${course.code} — ${course.name}` : course.name;
    const confirmation =
      course.events.length > 0
        ? `Delete ${courseLabel} and its ${course.events.length} saved date${course.events.length === 1 ? "" : "s"}? This cannot be undone.`
        : `Delete ${courseLabel}? This cannot be undone.`;
    if (!window.confirm(confirmation)) return;

    setCourseDeleteError("");
    setDeletingCourseId(course.id);
    try {
      const response = await fetch(`/api/courses/${course.id}`, { method: "DELETE" });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "Could not delete this course.";
        throw new Error(message);
      }

      setCourses((current) => current.filter((item) => item.id !== course.id));
    } catch (cause) {
      setCourseDeleteError(cause instanceof Error ? cause.message : "Could not delete this course.");
    } finally {
      setDeletingCourseId(null);
    }
  }

  const allEvents: DashboardEvent[] = courses.flatMap((course) =>
    course.events.map((event) => ({ ...event, course })),
  );
  const upcomingEvents = allEvents
    .filter((event) => !today || event.date >= today)
    .sort((left, right) => left.date.localeCompare(right.date))
    .slice(0, 3);
  const nextEvent = upcomingEvents[0];
  const calendarYear = viewedMonth?.getFullYear() ?? 2000;
  const calendarMonth = viewedMonth?.getMonth() ?? 0;
  const monthName = viewedMonth
    ? viewedMonth.toLocaleDateString("en", { month: "long", year: "numeric" })
    : "This month";
  const firstDayOffset = viewedMonth ? (new Date(calendarYear, calendarMonth, 1).getDay() + 6) % 7 : 0;
  const daysInMonth = viewedMonth ? new Date(calendarYear, calendarMonth + 1, 0).getDate() : 0;
  const trailingDayCount = viewedMonth ? (7 - ((firstDayOffset + daysInMonth) % 7)) % 7 : 0;
  const calendarDays: Array<number | null> = viewedMonth
    ? [
        ...Array.from({ length: firstDayOffset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
        ...Array.from({ length: trailingDayCount }, () => null),
      ]
    : [];
  const eventDays = new Set(
    allEvents
      .filter((event) => event.date.startsWith(`${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-`))
      .map((event) => Number(event.date.slice(8, 10))),
  );
  const semesterName = courses.find((course) => course.term)?.term || "Your semester";
  const courseCount = String(courses.length).padStart(2, "0");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="UniSync home">
          <BrandMark />
          <span className="brand-name">unisync<span className="brand-period">.</span></span>
        </a>

        <div className="semester-picker">
          <span className="semester-label">YOUR WORKSPACE</span>
          <div className="semester-value">
            <span className="semester-dot" />
            <span>{semesterName}</span>
            <Icon name="chevron" size={15} />
          </div>
          <span className="school-name">{courses.find((course) => course.school)?.school || "Add your first course"}</span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          <span className="nav-label">MENU</span>
          <a className="nav-link active" href="#overview" aria-current="page">
            <Icon name="grid" /><span>Overview</span>
          </a>
          <a className="nav-link" href="#my-courses">
            <Icon name="book" /><span>My courses</span><span className="nav-count">{courses.length}</span>
          </a>
          <a className="nav-link" href="#upcoming">
            <Icon name="calendar" /><span>Calendar</span>
          </a>
          <span className="nav-label nav-label-spaced">PREFERENCES</span>
          <span className="nav-link nav-link-muted">
            <Icon name="settings" /><span>Settings</span>
          </span>
        </nav>


      </aside>

      <main className="main-panel" id="overview">

        <div className="dashboard-content">
          <div className="preview-banner"><span className="preview-dot" /> YOUR SEMESTER AT A GLANCE <span className="preview-divider">·</span> Course dates in one place</div>

          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> {semesterName.toUpperCase()} <span className="eyebrow-dot">·</span> {courses.find((course) => course.school)?.school.toUpperCase() || "YOUR COURSES"}</div>
              <h1 id="welcome-title">Make room for<br className="desktop-break" /> the important stuff.</h1>
              <p className="welcome-copy">A little more clarity for everything this semester has in store.</p>
            </div>
            <Link className="primary-button" href="/courses/new"><Icon name="plus" size={18} /> Add a course</Link>
          </section>

          <section className="stats-grid" aria-label="Semester at a glance">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon stat-icon-lavender"><Icon name="book" size={18} /></span><span className="stat-caption">IN YOUR WORKSPACE</span></div>
              <div className="stat-value">{courseCount} <span>courses</span></div>
              <div className="stat-foot"><span className="status-indicator status-lavender" /> All in one place</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon stat-icon-mint"><Icon name="calendar" size={18} /></span><span className="stat-caption">DATES ON YOUR RADAR</span></div>
              <div className="stat-value">{String(allEvents.length).padStart(2, "0")} <span>important dates</span></div>
              <div className="stat-foot"><span className="status-indicator status-mint" /> Across your courses</div>
            </article>
            <article className="stat-card stat-card-next">
              <div className="stat-top"><span className="stat-icon stat-icon-peach"><Icon name="clock" size={18} /></span><span className="stat-caption">COMING UP NEXT</span></div>
              <div className="stat-value">{nextEvent ? eventDateLabel(nextEvent.date).day : "—"} <span>{nextEvent ? eventDateLabel(nextEvent.date).month : "all clear"}</span></div>
              <div className="stat-foot"><span className="status-indicator status-peach" /> {nextEvent?.title || "No upcoming dates"}</div>
            </article>
          </section>

          <div className="content-grid">
            <section className="panel upcoming-panel" id="upcoming" aria-labelledby="upcoming-title">
              <div className="panel-heading">
                <div><div className="section-kicker">KEEP AN EYE ON</div><h2 id="upcoming-title">Upcoming dates</h2></div>
                <a className="text-link" href="#mini-calendar">View calendar <Icon name="arrow" size={15} /></a>
              </div>
              {loadError && <div className="dashboard-error" role="alert">{loadError}</div>}
              <div className="event-list">
                {!isLoading && !loadError && upcomingEvents.length === 0 && (
                  <div className="dashboard-empty">
                    <p>{courses.length ? "No upcoming course dates. Add one whenever you’re ready." : "Your course dates will show up here once you add a course."}</p>
                    <Link href="/courses/new">Add a course <Icon name="arrow" size={14} /></Link>
                  </div>
                )}
                {upcomingEvents.map((event) => (
                  <article className="event-row" key={event.id}>
                    <div className={`event-date event-date-${event.type}`}><span>{eventDateLabel(event.date).month}</span><strong>{eventDateLabel(event.date).day}</strong><span>{eventDateLabel(event.date).weekday}</span></div>
                    <div className="event-info"><h3>{event.title}</h3><p>{event.course.code ? `${event.course.code} · ` : ""}{event.course.name}</p></div>
                    <div className="event-time">{event.time ? <><Icon name="clock" size={14} />{new Date(`2000-01-01T${event.time}`).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}</> : "All day"}</div>
                    <span className={`event-type event-type-${event.type}`}>{event.type}</span>
                  </article>
                ))}
              </div>
              {!isLoading && upcomingEvents.length > 0 && <div className="upcoming-foot"><span className="small-check"><Icon name="check" size={13} /></span><span>Showing your next {upcomingEvents.length} important dates.</span></div>}
            </section>

            <section className="panel calendar-panel" id="mini-calendar" aria-labelledby="calendar-title">
              <div className="panel-heading calendar-heading">
                <div>
                  <div className="section-kicker">YOUR MONTH, AT A GLANCE</div>
                  <div className="calendar-title-row">
                    <h2 id="calendar-title" aria-live="polite">{monthName}</h2>
                    <div className="calendar-month-controls" role="group" aria-label="Calendar month navigation">
                      <button
                        className="calendar-nav-button"
                        type="button"
                        aria-label="Previous month"
                        disabled={!viewedMonth}
                        onClick={() =>
                          setViewedMonth((current) =>
                            current ? new Date(current.getFullYear(), current.getMonth() - 1, 1) : current,
                          )
                        }
                      >
                        <Icon name="chevron-left" size={15} />
                      </button>
                      <button
                        className="calendar-nav-button"
                        type="button"
                        aria-label="Next month"
                        disabled={!viewedMonth}
                        onClick={() =>
                          setViewedMonth((current) =>
                            current ? new Date(current.getFullYear(), current.getMonth() + 1, 1) : current,
                          )
                        }
                      >
                        <Icon name="chevron" size={15} />
                      </button>
                    </div>
                  </div>
                </div>
                <span className="calendar-page-count">{String(eventDays.size).padStart(2, "0")} <span>dates</span></span>
              </div>
              <div className="mini-calendar" aria-label={`${monthName} calendar`}>
                {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span className="calendar-weekday" key={`${day}-${index}`}>{day}</span>)}
                {calendarDays.map((day, index) => (
                  <span className={`calendar-day${day !== null && eventDays.has(day) ? " has-event" : ""}${day !== null && today === `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}` ? " calendar-today" : ""}`} key={index}>
                    {day}
                    {day !== null && eventDays.has(day) ? <i /> : null}
                  </span>
                ))}
              </div>
              <div className="calendar-legend"><span className="legend-dot" /> Important course dates <span className="legend-note">{eventDays.size} this month</span></div>
            </section>
          </div>

          <section className="courses-section" id="my-courses" aria-labelledby="courses-title">
            <div className="panel-heading courses-heading">
              <div><div className="section-kicker">THE FULL PICTURE</div><h2 id="courses-title">Your courses <span className="heading-count">{courseCount}</span></h2></div>
              <Link className="text-link" href="/courses/new">Add course <Icon name="arrow" size={15} /></Link>
            </div>
            <div className="course-grid">
              {courses.map((course, index) => (
                <article className="course-card" key={course.id}>
                  <Link className="course-card-content" href={`/courses/${course.id}`}>
                    <div className={`course-monogram course-${colorFor(index)}`}>{initials(course)}</div>
                    <div className="course-copy"><div className="course-code">{course.code || "COURSE"}</div><h3>{course.name}</h3><p>{course.term || course.school}</p></div>
                    {course.finalExamDatePending && (
                      <span className="pending-exam-badge">Final exam: check department schedule</span>
                    )}
                    <div className="course-card-foot"><span><span className={`course-dot course-dot-${colorFor(index)}`} />{course.events.length} important dates</span><Icon name="chevron" size={16} /></div>
                  </Link>
                  <button
                    className="course-delete-button"
                    type="button"
                    aria-label={`Delete ${course.code || course.name}`}
                    title="Delete course"
                    disabled={deletingCourseId === course.id}
                    onClick={() => void deleteCourse(course)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </article>
              ))}
              {!isLoading && courses.length === 0 && !loadError && (
                <div className="course-empty"><span className="course-empty-mark">+</span><div><strong>Start with a course</strong><p>Add a syllabus or enter course details manually.</p></div><Link href="/courses/new" aria-label="Add your first course">→</Link></div>
              )}
            </div>
            {courseDeleteError && <div className="dashboard-error" role="alert">{courseDeleteError}</div>}
          </section>

          <footer className="dashboard-footer"><BrandMark /><span>One semester at a time.</span><span className="footer-right">MADE FOR THE BUSY BITS</span></footer>
        </div>
      </main>
    </div>
  );
}
