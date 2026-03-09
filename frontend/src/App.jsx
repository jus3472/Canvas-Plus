/**
 * App.jsx - root application component
 * 
 * Defines all client-side routes via React Router v6.
 * Loads mock data from /data/*.json and passes it down as props.
 * Houses the AppShell layout (Header + routed <main>)
 */

import { useMemo } from "react";
import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header.jsx";
import MiniCalendar from "./components/MiniCalendar.jsx";
import DashboardPage from "./pages/Dashboard.jsx";
import CalendarPage from "./pages/Calendar.jsx";
import InboxPage from "./pages/Inbox.jsx";
import PreferencesPage from "./pages/Preferences.jsx";
import CoursePage from "./pages/Course.jsx";

// Mock data
import courses from "./data/courses.json";
import todos from "./data/todos.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";
import ClassesPage from "./pages/Classes.jsx";

// single source for header nav links + page title mapping
// NOTE: Inbox + Preferences remain here for page-title detection,
// but are hidden from the center nav via `showInNav: false`.
const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },

  // Hidden from top-middle tabs; accessible via header icon buttons (top-right)
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
];

// 404 fallback
function NotFound() {
  return (
    <section className="panel heroPanel">
      <h2 className="panelTitle">Page not found</h2>
      <p className="muted">Use the navigation above to return to the dashboard.</p>
    </section>
  );
}

/**
 * CourseRoute - resolves the :courseId URL param to a course object
 */
function CourseRoute() {
  const { courseId } = useParams();
  // find matching course
  const course = useMemo(() => courses.find((c) => String(c.id) === courseId), [courseId]);
  return <CoursePage course={course} todos={todos} />;
}

/**
 * AppShell - top-level layout wrapper
 * @returns 
 */
function AppShell() {
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);
  const calendar = <MiniCalendar todos={todos} />;

  // Derive a single semester label for the header (matches current mock data)
  const semester = courses?.[0]?.semester ?? "Spring 2026";

  return (
    <div className="app">
      <Header studentName="Justin Jiang" semester={semester} routes={navLinks} />

      <main className="page">
        <Routes>
          {/* Default redirect from "/" -> "/dashboard" */}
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
          {/* Calendar receieves a pre-build MiniCalendar so layour can be controlled at this level*/}
          <Route
            path="/calendar"
            element={<CalendarPage todos={todos} calendarComponent={calendar} />}
          />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/preferences" element={<PreferencesPage />} />

          {/* Dynamic course detail route - :courseId matched in CourseRoute*/}
          <Route path="/courses/:courseId" element={<CourseRoute />} />
          <Route path="*" element={<NotFound />} />
          <Route
            path="/classes"
            element={<ClassesPage courses={courses} todos={todos} exams={exams} />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <AppShell />;
}