/**
 * App.jsx
 *
 * This file wires the main app together.
 * It handles auth-aware routing, loads courses for the signed-in user,
 * applies saved theme preferences, and keeps the profile page in the shell.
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

/**
 * This array is the single source of truth for the header navigation.
 * Some pages stay hidden from the main nav because they open from icon buttons.
 */
const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
  { to: "/profile", label: "Profile", icon: "👤", showInNav: false },
];

/**
 * Read the saved auth object without crashing if localStorage is empty or invalid.
 */
function readStoredAuth() {
  try {
    const stored = localStorage.getItem("canvas_auth");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Keep signed-out users on the login page until auth is available.
 */
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

/**
 * Show a small fallback page when the route does not exist.
 */
function NotFound() {
  return (
    <section className="panel heroPanel">
      <h2 className="panelTitle">Page not found</h2>
      <p className="muted">Use the navigation above to return to the dashboard.</p>
    </section>
  );
}

/**
 * Load courses with the saved JWT token so each signed-in user sees their own data.
 */
function useCourses() {
  const token = readStoredAuth()?.token ?? null;
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(token));
  const [error, setError] = useState(() => (token ? null : "not_logged_in"));

  useEffect(() => {
    if (!token) return;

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
  }, [token]);

  return { courses, loading, error };
}

/**
 * Read the course id from the URL and pass the matching course into CoursePage.
 */
function CourseRoute({ courses }) {
  const { courseId } = useParams();
  const course = useMemo(
    () => courses.find((c) => String(c.id) === courseId),
    [courses, courseId]
  );
  return <CoursePage course={course} todos={todos} />;
}

/**
 * AppShell is the shared layout for all signed-in pages.
 * It keeps the header in place and renders the current route below it.
 */
function AppShell({ darkTheme, warmTheme, highContrastUi, dyslexiaFont }) {
  // Use navigation in one place so dashboard cards can open course pages.
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);

  const { courses, loading, error } = useCourses();
  const { user } = useAuth();

  // Prefer the signed-in user's name, but keep the profile demo as a fallback.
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
      {/* The header stays visible across the signed-in experience. */}
      <Header studentName={studentName} semester={semester} routes={navLinks} />

      {/* Route content renders inside the shared page area. */}
      <main className="page">
        <Routes>
          {/* Send the root path to the dashboard. */}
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

          {/* Calendar page gets the todo list and the mini calendar sidebar. */}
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

/**
 * Wrap the app in AuthProvider so any screen can read auth state.
 * The login and register pages stay public, and the app shell stays protected.
 */
export default function App() {
  const [darkTheme, setDarkTheme] = useState(false);
  const [warmTheme, setWarmTheme] = useState(false);
  const [highContrastUi, setHighContrastUi] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);

  /**
   * Load the saved theme settings for the signed-in user.
   * If there is no stored user yet, leave the default theme values in place.
   */
  useEffect(() => {
    const userId = readStoredAuth()?.id ?? null;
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
