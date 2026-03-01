/**
 * components/CourseGrid.jsx — Displays enrolled courses as clickable cards
 *
 * Props:
 *  - courses        {Array}     List of course objects from courses.json / API
 *  - onSelectCourse {Function}  Called with course.id when a card is clicked;
 *                               triggers navigation to /courses/:id in App.jsx
 *
 * Each card shows:
 *  - Course name, section code, professor, semester
 *  - Current GPA (1 decimal place)
 *  - Completion percentage + animated progress bar
 *
 */

/**
 * ProgressBar - thin visual indicator of course completion
 * 
 */
function ProgressBar({ value }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div className="progress">
      <div className="progressFill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function CourseGrid({ courses, onSelectCourse }) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <h2 className="panelTitle">Courses</h2>
        <span className="panelHint">This week</span>
      </div>
      <div className="courseGrid">
        {courses.map((c) => (
          <button
            type="button"
            key={c.id}
            className="courseCard"
            onClick={() => onSelectCourse?.(c.id)}
          >
            <div className="courseName">{c.name}</div>
            <div className="muted">{c.code}</div>
            <div className="muted">{c.professor}</div>
            <div className="muted">{c.semester}</div>

            <div className="row">
              <div>GPA: {c.gpa.toFixed(1)}</div>
              <div className="muted">{Math.round(c.completion * 100)}%</div>
            </div>

            <ProgressBar value={c.completion} />
          </button>
        ))}
      </div>
    </section>
  );
}
