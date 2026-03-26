/**
 * App.jsx
 *
 * Main root component for the frontend app.
 * - Fetches courses from the backend API using the JWT token
 * - Uses AuthContext for login/logout state
 * - Defines protected routes plus login/register routes
 * - Keeps the profile page wired into the main app shell
 */

import { useMemo, useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Header from "./components/Header.jsx";
import MiniCalendar from "./components/MiniCalendar.jsx";
import DashboardPage from "./pages/Dashboard.jsx";
import CalendarPage from "./pages/Calendar.jsx";
import InboxPage from "./pages/Inbox.jsx";
import PreferencesPage from "./pages/Preferences.jsx";
import CoursePage from "./pages/Course.jsx";
import ProfilePage from "./pages/Profile.jsx";
import LoginPage from "./pages/Login.jsx";
import RegisterPage from "./pages/Register.jsx";
import ClassesPage from "./pages/Classes.jsx";

import todos from "./data/todos.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";
import profile from "./data/profile.json";

const API_URL = "http://localhost:8080/api/v1/preferences";

const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
  { to: "/profile", label: "Profile", icon: "👤", showInNav: false },
];

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function NotFound() {
  return (
    <section className="panel heroPanel">
      <h2 className="panelTitle">Page not found</h2>
      <p className="muted">Use the navigation above to return to the dashboard.</p>
    </section>
  );
}

function useCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("canvas_auth");
    const token = stored ? JSON.parse(stored)?.token : null;

    if (!token) {
      setError("not_logged_in");
      setLoading(false);
      return;
    }

    fetch("http://localhost:8080/courses", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setCourses(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return { courses, loading, error };
}

function CourseRoute({ courses }) {
  const { courseId } = useParams();
  const course = useMemo(
    () => courses.find((c) => String(c.id) === courseId),
    [courses, courseId]
  );
  return <CoursePage course={course} todos={todos} />;
}

function AppShell({ darkTheme, warmTheme, highContrastUi, dyslexiaFont }) {
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);

  const { courses, loading, error } = useCourses();
  const { user } = useAuth();
  const studentName = user ? `${user.firstName} ${user.lastName}` : profile.name;

  const calendar = <MiniCalendar todos={todos} />;
  const semester = courses?.[0]?.semester ?? "Spring 2026";

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="muted">Error: {error}</p>;

  return (
    <div
      className={`app ${darkTheme ? "dark" : ""} ${warmTheme ? "warm" : ""} ${
        highContrastUi ? "high-contrast" : ""
      } ${dyslexiaFont ? "dyslexia" : ""}`}
    >
      <Header studentName={studentName} semester={semester} routes={navLinks} />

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

          <Route
            path="/calendar"
            element={<CalendarPage todos={todos} calendarComponent={calendar} />}
          />

          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/preferences" element={<PreferencesPage />} />
          <Route path="/profile" element={<ProfilePage profile={profile} />} />

          <Route
            path="/courses/:courseId"
            element={<CourseRoute courses={courses} />}
          />

          <Route
            path="/classes"
            element={<ClassesPage courses={courses} todos={todos} exams={exams} />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const [darkTheme, setDarkTheme] = useState(false);
  const [warmTheme, setWarmTheme] = useState(false);
  const [highContrastUi, setHighContrastUi] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("canvas_auth");
    const userId = stored ? JSON.parse(stored)?.id : null;
    if (!userId) return;

    fetch(`${API_URL}/${userId}`)
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data) {
          setDarkTheme(data.darkTheme ?? false);
          setWarmTheme(data.warmTheme ?? false);
          setHighContrastUi(data.highContrastUi ?? false);
          setDyslexiaFont(data.dyslexiaFont ?? false);
        }
      })
      .catch((err) => console.error("Failed to load preferences:", err));
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppShell
                darkTheme={darkTheme}
                warmTheme={warmTheme}
                highContrastUi={highContrastUi}
                dyslexiaFont={dyslexiaFont}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
