function sortByDate(items) {
  return [...items].sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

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
              {item.status === "overdue" && <span className="badge">Overdue</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
