function formatDate(value) {
  const d = new Date(value);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ExamsPanel({ exams }) {
  return (
    <section className="panel">
      <h2 className="panelTitle">Upcoming Exams</h2>
      <ul className="feedbackList">
        {exams.map((e) => (
          <li key={e.id} className="feedbackItem">
            <div className="feedbackTop">
              <div className="feedbackTitle">🧪 {e.name}</div>
              <span className="feedbackDate">{formatDate(e.date)}</span>
            </div>
            <div className="feedbackMeta">{e.course}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
