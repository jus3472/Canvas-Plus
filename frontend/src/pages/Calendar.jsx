/**
 * pages/Calendar.jsx — Full calendar page with upcoming items agenda
 *
 * Props:
 *  - todos             {Array}     Todo items to display in the agenda list
 *  - calendarComponent {ReactNode} Pre-built <MiniCalendar> passed in from App.jsx
 *
 * Edge cases handled (for manual testing with real backend data):
 *  - null / undefined dueAt           → rendered as "No due date"
 *  - invalid date strings             → rendered as "No due date"
 *  - items with null dueAt sorted last
 *  - empty todos array                → empty-state message shown
 *  - missing title / courseCode       → safe fallback strings
 *  - missing icon                     → default emoji
 *  - overdue detection from dueAt     → badge shown even if status field absent
 *  - status === "overdue" from backend → badge still shown
 */

// ─── Helpers ────────────────────────────────────────────────────────────────

function isValidDate(value) {
  if (value == null || value === "") return false;
  const d = new Date(value);
  return !isNaN(d.getTime());
}

function isOverdue(item) {
  if (item.status === "overdue") return true;
  if (item.status === "completed") return false;
  if (!isValidDate(item.dueAt)) return false;
  return new Date(item.dueAt) < new Date();
}

function sortByDate(items) {
  return [...items].sort((a, b) => {
    const aValid = isValidDate(a.dueAt);
    const bValid = isValidDate(b.dueAt);
    if (!aValid && !bValid) return 0;
    if (!aValid) return 1;
    if (!bValid) return -1;
    return new Date(a.dueAt) - new Date(b.dueAt);
  });
}

function formatLong(dueAt) {
  if (!isValidDate(dueAt)) return "No due date";
  return new Date(dueAt).toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <li className="agendaEmpty">
      <span role="img" aria-label="checkmark">
        ✅
      </span>
      <p>You&rsquo;re all caught up — nothing due in the next 14 days.</p>
    </li>
  );
}

function AgendaItem({ item }) {
  const overdue = isOverdue(item);
  const dueDateLabel = formatLong(item.dueAt);

  return (
    <li className={`agendaRow${overdue ? " agendaRow--overdue" : ""}`}>
      <div className="agendaIcon" aria-hidden="true">
        {item.icon ?? "📝"}
      </div>

      <div className="agendaContent">
        <div className="agendaTitle">{item.title?.trim() || "(Untitled)"}</div>

        <div className="agendaMeta">
          {item.courseCode ? `${item.courseCode} · ` : ""}
          {dueDateLabel === "No due date" ? (
            <span className="agendaMeta--noDate">No due date</span>
          ) : (
            <>Due {dueDateLabel}</>
          )}
        </div>
      </div>

      {overdue && (
        <span
          className="badge badge--overdue"
          role="status"
          aria-label="Overdue"
        >
          Overdue
        </span>
      )}
    </li>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function CalendarPage({ todos = [], calendarComponent }) {
  const safeTodos = Array.isArray(todos) ? todos : [];
  const upcoming = sortByDate(safeTodos);

  return (
    <div className="panelStack">
      {calendarComponent}

      <section className="panel">
        <div className="panelHeader">
          <h2 className="panelTitle">Upcoming items</h2>
          <span className="panelHint">14 days</span>
        </div>

        <ul className="agendaList" aria-label="Upcoming assignments and tasks">
          {upcoming.length === 0 ? (
            <EmptyState />
          ) : (
            upcoming.map((item, index) => (
              <AgendaItem key={item.id ?? Math.random()} item={item} />
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
