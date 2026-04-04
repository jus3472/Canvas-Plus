/**
 * components/TodoPanel.jsx — Prioritized to-do list for the dashboard sidebar
 *
 * Features:
 *  - Sorts todos: overdue items float to the top, then ascending due date
 *  - "What to do next" recommendation highlights the single most urgent item
 *  - Caps the visible list at 6 items to keep the sidebar from overflowing
 *  - Overdue items receive a red border (via .overdue CSS class) and badge
 * 
 */

/**
 * formatDue - formats a ISO date string to a short human-readable string
 * 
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

/**
 * prioritySort - comparator for todo items.
 * Overdue items rank first (0), upcoming items rank second (1)
 * Within the same rank, items are sorted by ascending due date
 */
function prioritySort(a, b) {
  // overdue first, then soonest due date
  const rank = (t) => (t.status === "overdue" ? 0 : 1);
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  return new Date(a.dueAt) - new Date(b.dueAt);
}

import { useAppData } from "../context/AppDataContext.jsx";

export default function TodoPanel() {
  const { todos } = useAppData();
  // Sort a copy so we don't mutate the prop array
  const sorted = [...todos].sort(prioritySort);
  // The top-priority item is surfaced in the "What to do next" recommendation
  const next = sorted[0];

  return (
    <section className="panel todoPanel" data-aos="fade-up">
      <h2 className="panelTitle">To-Do List</h2>

      {/* Recommendation banner: always shows the most urgent item*/}
      <div className="recommendation" data-aos="fade-up" data-aos-delay="50">
        <div className="muted">What to do next</div>
        <div className="recommendationTitle">
          {next ? next.title : "Nothing due soon 🎉"}
        </div>
      </div>

      {/* Todo List (capped at 6 items)*/}
      <ul className="todoList">
        {sorted.slice(1, 6).map((t, idx) => (
          <li
            key={t.id}
            className={`todoItem ${t.status}`}
            data-aos="fade-up"
            data-aos-delay={100 + idx * 60}
          >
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

            {/* overdue badge (absolutely positioned to top-right of card)*/}
            {t.status === "overdue" && <span className="badge">Overdue</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
