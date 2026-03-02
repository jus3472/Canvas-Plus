/**
 * components/FeedbackPanel.jsx — Recent instructor feedback list
 *
 * Displays each feedback item as a card showing:
 *  - Assignment/quiz title + formatted date (right-aligned)
 *  - Course code
 *  - Instructor comment or grade detail
 *
 */

/**
 * formatDate — Converts an ISO date string to short "Mon DD" format.
 * e.g. "2026-02-22T14:10:00" → "Feb 22"
 */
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
            
            {/* Top Row: title + date*/}
            <div className="feedbackTop">
              <div className="feedbackTitle">{f.title}</div>
              <span className="feedbackDate">{formatDate(f.updatedAt)}</span>
            </div>
            
            {/* Course Code*/}
            <div className="feedbackMeta">{f.course}</div>
            
            {/* Instructor Comment or Grade Line*/}
            <div className="feedbackDetail">{f.detail}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
