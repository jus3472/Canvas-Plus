import { useNavigate } from "react-router-dom";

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

function CourseCard({ course, todos, exams, onClick }) {
  const courseTodos = todos.filter((t) => t.courseId === course.id);
  const courseExams = exams.filter((e) => e.courseId === course.id);
  const upcoming = [
    ...courseTodos.map((t) => ({ ...t, type: "hw" })),
    ...courseExams.map((e) => ({ ...e, type: "exam", dueAt: e.date })),
  ]
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))
    .slice(0, 3);

  return (
    <button
      className="classCard classCardClickable"
      onClick={() => onClick(course.id)}
    >
      <div className="classCardTop">
        <div>
          <div className="courseName">{course.name}</div>
          <div className="muted">{course.professor}</div>
        </div>
        <div className="classGrade">{course.grade ?? "—"}%</div>
      </div>

      {upcoming.length > 0 && (
        <ul className="classUpcomingList">
          {upcoming.map((item) => (
            <li key={item.id} className="classUpcomingItem">
              <span className="classUpcomingIcon">
                {item.type === "exam" ? "🧪" : (item.icon ?? "📝")}
              </span>
              <span className="classUpcomingTitle">
                {item.title ?? item.name}
              </span>
              <span className="classUpcomingDate">
                {formatDate(item.dueAt)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {upcoming.length === 0 && (
        <div className="emptyState">Nothing coming up 🎉</div>
      )}

      <div className="classCardFooter">
        <span className="classCardCta">View course →</span>
      </div>
    </button>
  );
}

export default function ClassesPage({ courses, todos = [], exams = [] }) {
  const navigate = useNavigate();

  return (
    <div className="classesGrid">
      {courses.map((c) => (
        <CourseCard
          key={c.id}
          course={c}
          todos={todos}
          exams={exams}
          onClick={(id) => navigate(`/courses/${id}`)}
        />
      ))}
    </div>
  );
}
