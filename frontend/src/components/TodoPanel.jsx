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

function prioritySort(a, b) {
  // overdue first, then soonest due date
  const rank = (t) => (t.status === "overdue" ? 0 : 1);
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  return new Date(a.dueAt) - new Date(b.dueAt);
}

export default function TodoPanel({ todos }) {
  const sorted = [...todos].sort(prioritySort);
  const next = sorted[0];

  return (
    <section className="panel todoPanel">
      <h2 className="panelTitle">To-Do List</h2>

      <div className="recommendation">
        <div className="muted">What to do next</div>
        <div className="recommendationTitle">
          {next ? next.title : "Nothing due soon 🎉"}
        </div>
      </div>

      <ul className="todoList">
        {sorted.slice(0, 6).map((t) => (
          <li key={t.id} className={`todoItem ${t.status}`}>
            <div className="todoIcon" aria-hidden>
              {t.icon ?? "📝"}
            </div>
            <div className="todoCopy">
              <div className="todoTitle">{t.title}</div>
              <div className="todoMeta">{t.courseCode}</div>
              <div className="todoMeta subtle">
                {t.points ? `${t.points} · ` : ""}
                Due {formatDue(t.dueAt)}
              </div>
            </div>
            {t.status === "overdue" && <span className="badge">Overdue</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
