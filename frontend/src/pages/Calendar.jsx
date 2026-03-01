/**
 * pages/Calendar.jsx — Full calendar page with upcoming items agenda
 *
 * Props:
 *  - todos             {Array}     Todo items to display in the agenda list
 *  - calendarComponent {ReactNode} Pre-built <MiniCalendar> passed in from App.jsx
 *                                  so the strip appears at the top of this page
 *                                  without re-importing todos here
 *
 * Layout (vertical stack):
 *  1. MiniCalendar strip (injected via prop)
 *  2. "Upcoming items" — all todos sorted by due date, labelled "14 days"
 *
 */

/**
 * sortByDate — Returns a new array sorted by dueAt ascending.
 * Pure function (non-mutating) so the original array is preserved.
 */
function sortByDate(items) {
  return [...items].sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

/**
 * formatLong — Full date/time label for the agenda list.
 * e.g. "Monday, Feb 24, 11:59 PM"
 */
function formatLong(dueAt) {
  const d = new Date(dueAt);
  return d.toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CalendarPage({ todos, calendarComponent }) {
  const upcoming = sortByDate(todos);

  return (
    <div className="panelStack">
      {/* Interactive day-strip calendar*/}
      {calendarComponent}

      <section className="panel">
        <div className="panelHeader">
          <h2 className="panelTitle">Upcoming items</h2>
          <span className="panelHint">14 days</span>
        </div>
        <ul className="agendaList">
          {upcoming.map((item) => (
            <li key={item.id} className="agendaRow">
              <div className="agendaIcon">{item.icon ?? "📝"}</div>
              <div>
                <div className="agendaTitle">{item.title}</div>
                <div className="agendaMeta">
                  {item.courseCode} · Due {formatLong(item.dueAt)}
                </div>
              </div>

              {/* Assign overdue badge when applicable*/}
              {item.status === "overdue" && <span className="badge">Overdue</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
