/**
 * App.jsx
 *
 * Main root component for the frontend app.
 * - Fetches courses from the real backend API using the JWT token
 * - Uses AuthContext for login/logout state
 * - Defines all routes including protected ones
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
import LoginPage from "./pages/Login.jsx";
import RegisterPage from "./pages/Register.jsx";
import ClassesPage from "./pages/Classes.jsx";

import todos from "./data/todos.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";

const PREFERENCES_API_URL = "http://localhost:8080/api/v1/preferences";
const COURSES_API_URL = "http://localhost:8080/courses";
const DEFAULT_THEME = {
  darkTheme: false,
  warmTheme: false,
  highContrastUi: false,
  dyslexiaFont: false,
};

const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
];
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function getAuthHeaders(user) {
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
}

function NotFound() {
  return (
    <section className="panel heroPanel">
      <h2 className="panelTitle">Page not found</h2>
      <p className="muted">Use the navigation above to return to the dashboard.</p>
    </section>
  );
}

function useCourses(user) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.token) {
      setCourses([]);
      setError("not_logged_in");
      setLoading(false);
      return;
    }

    let ignore = false;

    setLoading(true);
    setError(null);

    fetch(COURSES_API_URL, {
      headers: getAuthHeaders(user),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (ignore) return;
        setCourses(data);
        setLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [user?.token]);

  return { courses, loading, error };
}

function useThemePreferences(user) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    if (!user?.id || !user?.token) {
      setTheme(DEFAULT_THEME);
      return;
    }

    let ignore = false;

    fetch(`${PREFERENCES_API_URL}/${user.id}`, {
      headers: getAuthHeaders(user),
    })
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (ignore) return;

        if (!data) {
          setTheme(DEFAULT_THEME);
          return;
        }

        setTheme({
          darkTheme: data.darkTheme ?? false,
          warmTheme: data.warmTheme ?? false,
          highContrastUi: data.highContrastUi ?? false,
          dyslexiaFont: data.dyslexiaFont ?? false,
        });
      })
      .catch(() => {
        if (!ignore) {
          setTheme(DEFAULT_THEME);
        }
      });

    return () => {
      ignore = true;
    };
  }, [user?.id, user?.token]);

  return theme;
}

function CourseRoute({ courses }) {
  const { courseId } = useParams();
  const course = useMemo(
    () => courses.find((c) => String(c.id) === courseId),
    [courses, courseId]
  );
  return <CoursePage course={course} />;
}

function AppShell() {
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);

  const { user } = useAuth();
  const { courses, loading, error } = useCourses(user);
  const { darkTheme, warmTheme, highContrastUi, dyslexiaFont } =
    useThemePreferences(user);
  const studentName = user ? `${user.firstName} ${user.lastName}` : "";

  const calendar = <MiniCalendar todos={todos} />;
  const semester = courses?.[0]?.semester ?? "Spring 2026";

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="muted">Error: {error}</p>;

  return (
    <div className={`app ${darkTheme ? "dark" : ""} ${warmTheme ? "warm" : ""} ${highContrastUi ? "high-contrast" : ""} ${dyslexiaFont ? "dyslexia" : ""}`}>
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

          <Route
            path="/courses/:courseId"
            element={<CourseRoute courses={courses} />}
          />

          <Route
            path="/classes"
            element={<ClassesPage courses={courses} />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
