import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiUrl } from "../lib/api.js";

const TABS = ["Home", "Syllabus", "Assignments", "Grades"];

/**
 * formatDue — Formats an ISO date string for display.
 */
function formatDue(dueAt) {
  if (!dueAt) return "No due date";
  return new Date(dueAt).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * useAssignments — fetches assignments for a course using the JWT from AuthContext.
 */
function useAssignments(courseId, token) {
  const requestKey = token && courseId ? `${courseId}:${token}` : null;
  const [result, setResult] = useState({
    requestKey: null,
    assignments: [],
  });

  useEffect(() => {
    if (!requestKey) {
      return;
    }

    let ignore = false;

    fetch(apiUrl(`/courses/${courseId}/assignments`), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load assignments: ${response.status}`);
        }

        return response.json();
      })
      .then((data) => {
        if (ignore) return;
        setResult({
          requestKey,
          assignments: Array.isArray(data) ? data : [],
        });
      })
      .catch(() => {
        if (ignore) return;
        setResult({
          requestKey,
          assignments: [],
        });
      });

    return () => {
      ignore = true;
    };
  }, [courseId, requestKey, token]);

  return {
    assignments: result.requestKey === requestKey ? result.assignments : [],
    loading: Boolean(requestKey) && result.requestKey !== requestKey,
  };
}

/**
 * HomeTab — Welcome banner with course info.
 */
function HomeTab({ course }) {
  return (
    <section className="panel courseHero">
      <p className="courseHeroEyebrow">
        {course.code} · {course.semester}
      </p>
      <h2 className="courseHeroTitle">Welcome to {course.name}</h2>
      <p className="courseHeroInstructor">Instructor: {course.professor}</p>
      <p className="muted" style={{ marginTop: "1rem" }}>
        This is the home page for {course.name}. Use the tabs above to view your
        syllabus, assignments, and grades.
      </p>
    </section>
  );
}

/**
 * SyllabusTab — Placeholder until syllabus upload is built.
 */
function SyllabusTab({ course }) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <h3 className="panelTitle">Syllabus</h3>
      </div>
      <p className="muted">
        The syllabus for {course.name} has not been uploaded yet. Check back
        later or contact {course.professor} directly.
      </p>
    </section>
  );
}
/**
 * AssignmentsTab — Lists all non-exam assignments for the course.
 */
function AssignmentsTab({ assignments, loading }) {
  if (loading) return <p className="muted">Loading assignments...</p>;

  const nonExams = assignments.filter((a) => a.assignmentType !== "exam");

  return (
    <section className="panel">
      <div className="panelHeader">
        <h3 className="panelTitle">Assignments</h3>
        <span className="panelHint">{nonExams.length} items</span>
      </div>
      {nonExams.length === 0 ? (
        <div className="emptyState">No assignments for this course.</div>
      ) : (
        <ul className="agendaList">
          {nonExams.map((a) => (
            <li key={a.id} className="agendaRow">
              <div className="agendaIcon"></div>
              <div>
                <div className="agendaTitle">{a.title}</div>
                <div className="agendaMeta">
                  {a.pointsPossible} pts · Due {formatDue(a.dueAt)}
                </div>
              </div>
              {a.grade && (
                <span
                  className="badge"
                  style={{
                    background: "#f0fff0",
                    borderColor: "#b2f5b2",
                    color: "#1a6e1a",
                  }}
                >
                  {a.grade}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * GradesTab — Shows overall grade and graded assignments.
 */
function GradesTab({ assignments, loading }) {
  if (loading) return <p className="muted">Loading grades...</p>;

  const graded = assignments.filter((a) => a.grade != null);
  const totalEarned = graded.reduce((sum, a) => sum + (a.score ?? 0), 0);
  const totalPossible = graded.reduce((sum, a) => sum + a.pointsPossible, 0);
  const overall =
    totalPossible > 0 ? ((totalEarned / totalPossible) * 100).toFixed(1) : null;

  return (
    <div className="panelStack">
      <section className="panel">
        <div className="panelHeader">
          <h3 className="panelTitle">Overall Grade</h3>
          {overall && <span className="classGrade">{overall}%</span>}
        </div>
        {!overall && <p className="muted">No graded assignments yet.</p>}
      </section>

      <section className="panel">
        <div className="panelHeader">
          <h3 className="panelTitle">Graded Work</h3>
          <span className="panelHint">{graded.length} graded</span>
        </div>
        {graded.length === 0 ? (
          <div className="emptyState">No graded assignments yet.</div>
        ) : (
          <ul className="agendaList">
            {graded.map((a) => (
              <li key={a.id} className="agendaRow">
                <div className="agendaIcon"></div>
                <div>
                  <div className="agendaTitle">{a.title}</div>
                  <div className="agendaMeta">
                    {a.score} / {a.pointsPossible} pts
                    {a.graderComment ? ` · "${a.graderComment}"` : ""}
                  </div>
                </div>
                <span
                  className="badge"
                  style={{
                    background: "#f0fff0",
                    borderColor: "#b2f5b2",
                    color: "#1a6e1a",
                  }}
                >
                  {a.grade}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/**
 * CoursePage — Main export. Renders tab bar and active tab content.
 */
export default function CoursePage({ course }) {
  const [activeTab, setActiveTab] = useState("Home");
  const navigate = useNavigate();
  const { user } = useAuth();
  const { assignments, loading } = useAssignments(course?.id, user?.token);

  if (!course) {
    return (
      <section className="panel heroPanel">
        <h2 className="panelTitle">Course not found</h2>
        <p className="muted">Pick a course from the classes page.</p>
        <button className="courseBackBtn" onClick={() => navigate("/classes")}>
          Back to Classes
        </button>
      </section>
    );
  }

  return (
    <div className="panelStack">
      <button className="courseBackBtn" onClick={() => navigate("/classes")}>
        Back to Classes
      </button>

      <div className="courseTabsWrap">
        <nav className="courseTabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={`courseTab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === "Home" && <HomeTab course={course} />}
      {activeTab === "Syllabus" && <SyllabusTab course={course} />}
      {activeTab === "Assignments" && (
        <AssignmentsTab assignments={assignments} loading={loading} />
      )}
      {activeTab === "Grades" && (
        <GradesTab assignments={assignments} loading={loading} />
      )}
    </div>
  );
}
