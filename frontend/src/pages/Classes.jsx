import { useNavigate } from "react-router-dom";

function CourseCard({ course, onClick }) {
  return (
    <button className="classCard classCardClickable" onClick={() => onClick(course.id)}>
      <div className="classCardTop">
        <div>
          <div className="courseName">{course.name}</div>
          <div className="muted">{course.professor}</div>
        </div>
        <div className="classGrade">{course.grade ?? "—"}%</div>
      </div>
      <div className="classCardFooter">
        <span className="classCardCta">View course →</span>
      </div>
    </button>
  );
}

export default function ClassesPage({ courses }) {
  const navigate = useNavigate();
  return (
    <div className="classesGrid">
      {courses.map((c) => (
        <CourseCard key={c.id} course={c} onClick={(id) => navigate(`/courses/${id}`)} />
      ))}
    </div>
  );
}
