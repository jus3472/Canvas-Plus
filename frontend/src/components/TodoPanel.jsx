import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppDataContext.jsx";

const DISMISS_SESSION_KEY = "dashboard-dismissed-todos";
const DISMISS_ANIMATION_MS = 220;
const MAX_VISIBLE_TODOS = 6;

/**
 * components/TodoPanel.jsx — Prioritized to-do list for the dashboard sidebar
 *
 * Features:
 *  - Sorts todos: overdue items float to the top, then ascending due date
 *  - Highlights the single most urgent item at the top of the stack
 *  - Caps the visible list at 6 items to keep the sidebar from overflowing
 *  - Lets users dismiss items for the current browser session
 *  - Navigates directly to the related course page when a card is clicked
 */

function readDismissedIds() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.sessionStorage.getItem(DISMISS_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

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
  const rank = (t) => (t.status === "overdue" ? 0 : 1);
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  return new Date(a.dueAt) - new Date(b.dueAt);
}

function statusLabel(status) {
  if (status === "overdue") return "Overdue";
  return "Upcoming";
}

export default function TodoPanel() {
  const { todos } = useAppData();
  const navigate = useNavigate();
  const [dismissedIds, setDismissedIds] = useState(readDismissedIds);
  const [dismissingIds, setDismissingIds] = useState([]);
  const itemRefs = useRef(new Map());
  const previousPositionsRef = useRef(new Map());
  const dismissTimersRef = useRef(new Map());

  const sorted = [...todos].sort(prioritySort);
  const visibleTodos = sorted
    .filter((todo) => !dismissedIds.includes(todo.id))
    .slice(0, MAX_VISIBLE_TODOS);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(
      DISMISS_SESSION_KEY,
      JSON.stringify(dismissedIds),
    );
  }, [dismissedIds]);

  useEffect(
    () => () => {
      dismissTimersRef.current.forEach((timerId) =>
        window.clearTimeout(timerId),
      );
      dismissTimersRef.current.clear();
    },
    [],
  );

  useLayoutEffect(() => {
    const nextPositions = new Map();

    itemRefs.current.forEach((node, id) => {
      nextPositions.set(id, node.getBoundingClientRect());
    });

    nextPositions.forEach((nextBox, id) => {
      const previousBox = previousPositionsRef.current.get(id);
      const node = itemRefs.current.get(id);
      if (!previousBox || !node) return;

      const deltaY = previousBox.top - nextBox.top;
      if (deltaY === 0) return;

      node.style.transition = "none";
      node.style.transform = `translateY(${deltaY}px)`;

      window.requestAnimationFrame(() => {
        node.style.transition = "";
        node.style.transform = "";
      });
    });

    previousPositionsRef.current = nextPositions;
  }, [visibleTodos]);

  function setItemRef(id) {
    return (node) => {
      if (node) {
        itemRefs.current.set(id, node);
        return;
      }

      itemRefs.current.delete(id);
      previousPositionsRef.current.delete(id);
    };
  }

  function handleDismiss(event, todoId) {
    event.stopPropagation();
    event.preventDefault();

    if (dismissTimersRef.current.has(todoId) || dismissedIds.includes(todoId)) {
      return;
    }

    setDismissingIds((prev) =>
      prev.includes(todoId) ? prev : [...prev, todoId],
    );

    const timerId = window.setTimeout(() => {
      dismissTimersRef.current.delete(todoId);
      setDismissingIds((prev) => prev.filter((id) => id !== todoId));
      setDismissedIds((prev) =>
        prev.includes(todoId) ? prev : [...prev, todoId],
      );
    }, DISMISS_ANIMATION_MS);

    dismissTimersRef.current.set(todoId, timerId);
  }

  return (
    <section className="panel todoPanel" data-aos="fade-up">
      <h2 className="panelTitle">To-Do List</h2>

      {visibleTodos.length === 0 ? (
        <div className="recommendation todoEmptyState">
          <div className="muted">What to do next</div>
          <div className="recommendationTitle">Nothing due soon 🎉</div>
        </div>
      ) : (
        <ul className="todoList">
          {visibleTodos.map((todo, idx) => {
            const isDismissing = dismissingIds.includes(todo.id);

            return (
              <li
                key={todo.id}
                ref={setItemRef(todo.id)}
                className={`todoItem ${todo.status} ${
                  isDismissing ? "isDismissing" : ""
                }`}
                data-aos="fade-up"
                data-aos-delay={50 + idx * 60}
              >
                <button
                  type="button"
                  className="todoCardButton"
                  aria-label={`Open ${todo.title}`}
                  onClick={() => navigate(`/courses/${todo.courseId}`)}
                >
                  <span className={`todoStatusBadge ${todo.status}`}>
                    {statusLabel(todo.status)}
                  </span>

                  <span className="todoCopy">
                    <span className="todoTitle">{todo.title}</span>
                    <span className="todoMeta">{todo.courseCode}</span>
                    <span className="todoMeta subtle">
                      {todo.points ? `${todo.points} · ` : ""}
                      Due {formatDue(todo.dueAt)}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  className="todoDismissButton"
                  aria-label={`Dismiss ${todo.title}`}
                  onClick={(event) => handleDismiss(event, todo.id)}
                >
                  <span aria-hidden>✓</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
