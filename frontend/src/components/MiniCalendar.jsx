/**
 * components/MiniCalendar.jsx - 14-day calendar strip with day-detail drill-down

 *  Renders a horizontal strip of 7 day buttons (wraps to 5 on tablet)
 *  A filled dot appears on days that have at least one todo due
 *  Clicking a day sets it as "selected" and shows the todos due that day below
 *  Defaults to today's date on first render
 *
 */

import { useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext.jsx";

function yyyyMmDd(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function byDate(todos) {
  const map = new Map();
  for (const t of todos) {
    const day = yyyyMmDd(new Date(t.dueAt));
    if (!map.has(day)) map.set(day, []);
    map.get(day).push(t);
  }
  return map;
}

export default function MiniCalendar() {
  const { todos } = useAppData();
  // tracks which date's detail lsit is explained
  const [selectedDay, setSelectedDay] = useState(yyyyMmDd(new Date()));
  // group todos by date - only recomputes when todos array reference changes
  const grouped = useMemo(() => byDate(todos), [todos]);

  // simple “next 14 days” mini calendar strip
  const days = useMemo(() => {
    const out = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      out.push(d);
    }
    return out;
  }, []);

  // list of todos for currently selected day (empty array if none)
  const items = grouped.get(selectedDay) ?? [];

  return (
    <section className="panel">
      <h2 className="panelTitle">Calendar</h2>

      {/* Day Strip*/}
      <div className="calendarStrip">
        {days.map((d) => {
          const key = yyyyMmDd(d);
          const count = (grouped.get(key) ?? []).length;
          const isSelected = key === selectedDay;

          return (
            <button
              key={key}
              className={`dayBtn ${isSelected ? "selected" : ""}`}
              onClick={() => setSelectedDay(key)}
            >
              {/* short weekday label, e.g. "Mon"*/}
              <div className="dayTop">
                {d.toLocaleDateString(undefined, { weekday: "short" })}
              </div>

              {/* numeric date*/}
              <div className="dayNum">{d.getDate()}</div>

              {/* dot indicator: filled if there are todos, empty ring otherwise*/}
              <div className="dots">
                {count > 0 ? (
                  <span className="dot" />
                ) : (
                  <span className="dot empty" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* day detail panel*/}
      <div className="dayDetails">
        <div className="muted">Due on {selectedDay}</div>
        {items.length === 0 ? (
          <div className="emptyState">No assignments due that day.</div>
        ) : (
          <ul className="dayList">
            {items.map((t) => (
              <li key={t.id} className="dayListItem">
                {t.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
