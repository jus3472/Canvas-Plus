/**
 * pages/Course.jsx — Detail page for a single course
 *
 * Props:
 *  - course  {Object|undefined}  The matched course object; undefined if the
 *                                courseId param didn't match any record
 *  - todos   {Array}             Full todo list; filtered to this course below
 *
 * Accessed via: /courses/:courseId (matched in App.jsx → CourseRoute)
 *
 * Shows:
 *  - Hero banner with course name, section code, instructor, semester
 *  - "Open items" list filtered to todos belonging to this course
 *
 */

/**
 * formatDue — Formats an ISO date string for display in the items list.
 * e.g. "Mon, Feb 24, 11:59 PM"
 */
function formatDue(dueAt) {
  const d = new Date(dueAt);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CoursePage({ course, todos }) {
  if (!course) {
    return (
      <section className="panel heroPanel">
        <h2 className="panelTitle">Course not found</h2>
        <p className="muted">
          Pick a course from the dashboard to open details.
        </p>
      </section>
    );
  }

  const items = todos.filter((t) => t.courseId === course.id);

  return (
    <div className="panelStack">
      {/* Hero: course identity*/}
      <section className="panel heroPanel">
        <h2 className="panelTitle">{course.name}</h2>
        <div className="muted">{course.code}</div>
        <p className="muted">
          Instructor: {course.professor} · {course.semester}
        </p>
      </section>

      {/* Open items list*/}
      <section className="panel">
        <div className="panelHeader">
          <h3 className="panelTitle">Open items</h3>
          <span className="panelHint">{items.length} due soon</span>
        </div>
        {items.length === 0 ? (
          <div className="emptyState">Nothing due for this course.</div>
        ) : (
          <ul className="agendaList">
            {items.map((t) => (
              <li key={t.id} className="agendaRow">
                <div className="agendaIcon">{t.icon ?? "📝"}</div>
                <div>
                  <div className="agendaTitle">{t.title}</div>
                  <div className="agendaMeta">
                    {/* Points label is optional*/}
                    {t.points ? `${t.points} · ` : ""}
                    Due {formatDue(t.dueAt)}
                  </div>
                </div>
                {t.status === "overdue" && (
                  <span className="badge">Overdue</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
