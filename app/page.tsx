const upcomingEvents = [
  {
    month: "JAN",
    day: "14",
    weekday: "THU",
    title: "Problem Set 01",
    course: "MATH 204 · Linear Algebra",
    time: "11:59 PM",
    kind: "assignment",
  },
  {
    month: "JAN",
    day: "20",
    weekday: "WED",
    title: "Reading quiz",
    course: "ECON 201 · Microeconomics",
    time: "9:00 AM",
    kind: "quiz",
  },
  {
    month: "JAN",
    day: "29",
    weekday: "FRI",
    title: "Midterm exam",
    course: "COMP 248 · Object-Oriented Programming",
    time: "1:00 PM",
    kind: "exam",
  },
];

const courses = [
  {
    code: "COMP 248",
    name: "Object-Oriented Programming",
    instructor: "Computer Science",
    dates: 7,
    color: "violet",
    initials: "C",
  },
  {
    code: "MATH 204",
    name: "Linear Algebra",
    instructor: "Mathematics",
    dates: 6,
    color: "mint",
    initials: "M",
  },
  {
    code: "ECON 201",
    name: "Introduction to Microeconomics",
    instructor: "Economics",
    dates: 5,
    color: "peach",
    initials: "E",
  },
];

const calendarDays = [
  null, null, null, null, 1, 2, 3,
  4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17,
  18, 19, 20, 21, 22, 23, 24,
  25, 26, 27, 28, 29, 30, 31,
];

function Icon({
  name,
  size = 18,
}: {
  name: "grid" | "book" | "calendar" | "settings" | "plus" | "search" | "bell" | "arrow" | "clock" | "check" | "sparkle" | "chevron";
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
            <span>Winter 2027</span>
            <Icon name="chevron" size={15} />
          </div>
          <span className="school-name">Concordia University</span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          <span className="nav-label">MENU</span>
          <a className="nav-link active" href="#overview" aria-current="page">
            <Icon name="grid" /><span>Overview</span>
          </a>
          <a className="nav-link" href="#my-courses">
            <Icon name="book" /><span>My courses</span><span className="nav-count">3</span>
          </a>
          <a className="nav-link" href="#upcoming">
            <Icon name="calendar" /><span>Calendar</span>
          </a>
          <span className="nav-label nav-label-spaced">PREFERENCES</span>
          <span className="nav-link nav-link-muted">
            <Icon name="settings" /><span>Settings</span>
          </span>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note-icon"><Icon name="sparkle" size={16} /></div>
          <p className="sidebar-note-title">A calmer semester starts here.</p>
          <p className="sidebar-note-copy">Your course dates, all in one place.</p>
          <div className="sidebar-progress"><span /></div>
          <div className="sidebar-note-foot"><span>YOUR PLANNER</span><span>01 / 03</span></div>
        </div>

        <div className="profile-row">
          <div className="profile-avatar">S</div>
          <div className="profile-copy"><strong>Student</strong><span>Personal workspace</span></div>
          <span className="profile-menu" aria-hidden="true">···</span>
        </div>
      </aside>

      <main className="main-panel" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="search-box"><Icon name="search" size={17} /><span>Search anything</span><kbd>⌘ K</kbd></div>
            <span className="topbar-icon" aria-label="Notifications"><Icon name="bell" size={18} /><i /></span>
            <div className="topbar-avatar">S</div>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="preview-banner"><span className="preview-dot" /> DASHBOARD PREVIEW <span className="preview-divider">·</span> Sample semester data</div>

          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> WINTER 2027 <span className="eyebrow-dot">·</span> CONCORDIA UNIVERSITY</div>
              <h1 id="welcome-title">Make room for<br className="desktop-break" /> the important stuff.</h1>
              <p className="welcome-copy">A little more clarity for everything this semester has in store.</p>
            </div>
            <button className="primary-button" type="button"><Icon name="plus" size={18} /> Add a syllabus</button>
          </section>

          <section className="stats-grid" aria-label="Semester at a glance">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon stat-icon-lavender"><Icon name="book" size={18} /></span><span className="stat-caption">IN YOUR WORKSPACE</span></div>
              <div className="stat-value">03 <span>courses</span></div>
              <div className="stat-foot"><span className="status-indicator status-lavender" /> All in one place</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon stat-icon-mint"><Icon name="calendar" size={18} /></span><span className="stat-caption">DATES ON YOUR RADAR</span></div>
              <div className="stat-value">18 <span>important dates</span></div>
              <div className="stat-foot"><span className="status-indicator status-mint" /> Across your syllabi</div>
            </article>
            <article className="stat-card stat-card-next">
              <div className="stat-top"><span className="stat-icon stat-icon-peach"><Icon name="clock" size={18} /></span><span className="stat-caption">COMING UP NEXT</span></div>
              <div className="stat-value">16 <span>days</span></div>
              <div className="stat-foot"><span className="status-indicator status-peach" /> Problem Set 01 · Jan 14</div>
            </article>
          </section>

          <div className="content-grid">
            <section className="panel upcoming-panel" id="upcoming" aria-labelledby="upcoming-title">
              <div className="panel-heading">
                <div><div className="section-kicker">KEEP AN EYE ON</div><h2 id="upcoming-title">Upcoming dates</h2></div>
                <a className="text-link" href="#mini-calendar">View calendar <Icon name="arrow" size={15} /></a>
              </div>
              <div className="event-list">
                {upcomingEvents.map((event) => (
                  <article className="event-row" key={event.title}>
                    <div className={`event-date event-date-${event.kind}`}><span>{event.month}</span><strong>{event.day}</strong><span>{event.weekday}</span></div>
                    <div className="event-info"><h3>{event.title}</h3><p>{event.course}</p></div>
                    <div className="event-time"><Icon name="clock" size={14} />{event.time}</div>
                    <span className={`event-type event-type-${event.kind}`}>{event.kind}</span>
                  </article>
                ))}
              </div>
              <div className="upcoming-foot"><span className="small-check"><Icon name="check" size={13} /></span><span>You’re all caught up. More dates will appear here.</span></div>
            </section>

            <section className="panel calendar-panel" id="mini-calendar" aria-labelledby="calendar-title">
              <div className="panel-heading calendar-heading">
                <div><div className="section-kicker">YOUR MONTH, AT A GLANCE</div><h2 id="calendar-title">January 2027</h2></div>
                <span className="calendar-page-count">01 <span>/</span> 04</span>
              </div>
              <div className="mini-calendar" role="img" aria-label="January 2027 calendar with important dates marked on the 14th, 20th, and 29th">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span className="calendar-weekday" key={`${day}-${index}`}>{day}</span>)}
                {calendarDays.map((day, index) => (
                  <span className={`calendar-day${day === 14 || day === 20 || day === 29 ? " has-event" : ""}${day === 14 ? " calendar-today" : ""}`} key={index}>
                    {day}
                    {day === 14 || day === 20 || day === 29 ? <i /> : null}
                  </span>
                ))}
              </div>
              <div className="calendar-legend"><span className="legend-dot" /> Important course date <span className="legend-note">3 this month</span></div>
            </section>
          </div>

          <section className="courses-section" id="my-courses" aria-labelledby="courses-title">
            <div className="panel-heading courses-heading">
              <div><div className="section-kicker">THE FULL PICTURE</div><h2 id="courses-title">Your courses <span className="heading-count">03</span></h2></div>
              <a className="text-link" href="#my-courses">All courses <Icon name="arrow" size={15} /></a>
            </div>
            <div className="course-grid">
              {courses.map((course) => (
                <article className="course-card" key={course.code}>
                  <div className={`course-monogram course-${course.color}`}>{course.initials}</div>
                  <div className="course-copy"><div className="course-code">{course.code}</div><h3>{course.name}</h3><p>{course.instructor}</p></div>
                  <div className="course-card-foot"><span><span className={`course-dot course-dot-${course.color}`} />{course.dates} important dates</span><Icon name="chevron" size={16} /></div>
                </article>
              ))}
            </div>
          </section>

          <footer className="dashboard-footer"><BrandMark /><span>One semester at a time.</span><span className="footer-right">MADE FOR THE BUSY BITS</span></footer>
        </div>
      </main>
    </div>
  );
}
