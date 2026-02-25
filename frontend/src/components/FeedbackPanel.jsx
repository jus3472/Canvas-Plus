function formatDate(value) {
  const d = new Date(value);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function FeedbackPanel({ feedback }) {
  return (
    <section className="panel">
      <h2 className="panelTitle">Recent Feedback</h2>
      <ul className="feedbackList">
        {feedback.map((f) => (
          <li key={f.id} className="feedbackItem">
            <div className="feedbackTop">
              <div className="feedbackTitle">{f.title}</div>
              <span className="feedbackDate">{formatDate(f.updatedAt)}</span>
            </div>
            <div className="feedbackMeta">{f.course}</div>
            <div className="feedbackDetail">{f.detail}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
