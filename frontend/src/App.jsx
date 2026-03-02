import { useMemo } from "react";
import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header.jsx";
import MiniCalendar from "./components/MiniCalendar.jsx";
import DashboardPage from "./pages/Dashboard.jsx";
import CalendarPage from "./pages/Calendar.jsx";
import InboxPage from "./pages/Inbox.jsx";
import PreferencesPage from "./pages/Preferences.jsx";
import CoursePage from "./pages/Course.jsx";
import courses from "./data/courses.json";
import todos from "./data/todos.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";
import ClassesPage from "./pages/Classes.jsx";

const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/classes", label: "Classes", icon: "📚" },
  { to: "/calendar", label: "Calendar", icon: "🗓️" },
  { to: "/inbox", label: "Inbox", icon: "💬" },
  { to: "/preferences", label: "Preferences", icon: "⚙️" }
];

function NotFound() {
  return (
    <section className="panel heroPanel">
      <h2 className="panelTitle">Page not found</h2>
      <p className="muted">Use the navigation above to return to the dashboard.</p>
    </section>
  );
}

function CourseRoute() {
  const { courseId } = useParams();
  const course = useMemo(() => courses.find((c) => String(c.id) === courseId), [courseId]);
  return <CoursePage course={course} todos={todos} />;
}

function AppShell() {
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);
  const calendar = <MiniCalendar todos={todos} />;

  return (
    <div className="app">
      <Header studentName="Justin Jiang" routes={navLinks} />

      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                courses={courses}
                todos={todos}
                feedback={feedback}
                onSelectCourse={goToCourse}
		exams={exams}
              />
            }
          />
          <Route path="/calendar" element={<CalendarPage todos={todos} calendarComponent={calendar} />} />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/preferences" element={<PreferencesPage />} />
          <Route path="/courses/:courseId" element={<CourseRoute />} />
          <Route path="*" element={<NotFound />} />
	  <Route path="/classes" element={<ClassesPage courses={courses} todos={todos} exams={exams} />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <AppShell />;
}
