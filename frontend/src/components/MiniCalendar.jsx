import { useMemo, useState } from "react";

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

export default function MiniCalendar({ todos }) {
  const [selectedDay, setSelectedDay] = useState(yyyyMmDd(new Date()));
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

  const items = grouped.get(selectedDay) ?? [];

  return (
    <section className="panel">
      <h2 className="panelTitle">Calendar</h2>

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
              <div className="dayTop">
                {d.toLocaleDateString(undefined, { weekday: "short" })}
              </div>
              <div className="dayNum">{d.getDate()}</div>
              <div className="dots">
                {count > 0 ? <span className="dot" /> : <span className="dot empty" />}
              </div>
            </button>
          );
        })}
      </div>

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