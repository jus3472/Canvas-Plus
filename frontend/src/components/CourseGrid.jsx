function ProgressBar({ value }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div className="progress">
      <div className="progressFill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function CourseGrid({ courses }) {
  return (
    <section className="panel">
      <h2 className="panelTitle">Courses</h2>

      <div className="courseGrid">
        {courses.map((c) => (
          <a
            key={c.id}
            className="courseCard"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              // later: route to course page
              alert(`Navigate to course: ${c.name}`);
            }}
          >
            <div className="courseName">{c.name}</div>
            <div className="muted">{c.professor}</div>
            <div className="muted">{c.semester}</div>

            <div className="row">
              <div>GPA: {c.gpa.toFixed(1)}</div>
              <div className="muted">{Math.round(c.completion * 100)}%</div>
            </div>

            <ProgressBar value={c.completion} />
          </a>
        ))}
      </div>
    </section>
  );
}