/**
 * App.jsx
 *
 * This file wires the main app together.
 * It keeps auth-protected routing in one place, loads theme preferences,
 * fetches live course data, and keeps the profile page in the app shell.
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
 * This array is the shared route list for the header.
 * Some pages stay hidden from the center nav because they open from icon buttons.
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
 * Fetch courses from the backend for the signed-in user.
 * If the request fails, keep the app usable and fall back to an empty list.
 */
function useCourses() {
  const { user } = useAuth();
  const token = user?.token ?? null;
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(token));
  const error = token ? null : "not_logged_in";

  useEffect(() => {
    if (!token) {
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
        console.error("Failed to load courses:", err);
        setCourses([]);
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
 * Load saved preferences after login and push them into App state.
 * This lives inside AuthProvider because it needs useAuth().
 */
function PreferencesLoader({
  setDarkTheme,
  setWarmTheme,
  setHighContrastUi,
  setDyslexiaFont,
  setAccentColor,
}) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    fetch(`${API_URL}/${user.id}`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((res) => (!res.ok ? null : res.json()))
      .then((data) => {
        if (data) {
          setDarkTheme(data.darkTheme ?? false);
          setWarmTheme(data.warmTheme ?? false);
          setHighContrastUi(data.highContrastUi ?? false);
          setDyslexiaFont(data.dyslexiaFont ?? false);
          setAccentColor(data.accentColor ?? "#E66000");
        }
      })
      .catch((err) => console.error("Failed to load preferences:", err));
  }, [user, setAccentColor, setDarkTheme, setDyslexiaFont, setHighContrastUi, setWarmTheme]);

  return null;
}

/**
 * AppShell is the shared layout for signed-in pages.
 * It keeps the header in place and renders the current route below it.
 */
function AppShell({
  darkTheme,
  warmTheme,
  highContrastUi,
  dyslexiaFont,
  accentColor,
  onPreferencesChange,
}) {
  const navigate = useNavigate();
  const { courses, loading, error } = useCourses();
  const { user } = useAuth();

  const goToCourse = (id) => navigate(`/courses/${id}`);
  const studentName = user ? `${user.firstName} ${user.lastName}` : profile.name;
  const calendar = <MiniCalendar todos={todos} />;
  const semester = courses?.[0]?.semester ?? "Spring 2026";

  if (loading) return <p className="muted">Loading...</p>;
  if (error && error !== "not_logged_in") return <p className="muted">Error: {error}</p>;

  return (
    <div
      className={`app ${darkTheme ? "dark" : ""} ${warmTheme ? "warm" : ""} ${
        highContrastUi ? "high-contrast" : ""
      } ${dyslexiaFont ? "dyslexia" : ""}`}
      style={{ "--accent": accentColor }}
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
          <Route
            path="/preferences"
            element={<PreferencesPage onPreferencesChange={onPreferencesChange} />}
          />
          <Route path="/profile" element={<ProfilePage profile={profile} />} />
          <Route path="/courses/:courseId" element={<CourseRoute courses={courses} />} />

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
 * Own the theme state for the whole app.
 * PreferencesLoader hydrates it from the backend, and PreferencesPage updates it after saves.
 */
export default function App() {
  const [darkTheme, setDarkTheme] = useState(false);
  const [warmTheme, setWarmTheme] = useState(false);
  const [highContrastUi, setHighContrastUi] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [accentColor, setAccentColor] = useState("#E66000");

  function handlePreferencesChange(prefs) {
    setDarkTheme(prefs.darkTheme ?? false);
    setWarmTheme(prefs.warmTheme ?? false);
    setHighContrastUi(prefs.highContrastUi ?? false);
    setDyslexiaFont(prefs.dyslexiaFont ?? false);
    setAccentColor(prefs.accentColor ?? "#E66000");
  }

  return (
    <AuthProvider>
      <PreferencesLoader
        setDarkTheme={setDarkTheme}
        setWarmTheme={setWarmTheme}
        setHighContrastUi={setHighContrastUi}
        setDyslexiaFont={setDyslexiaFont}
        setAccentColor={setAccentColor}
      />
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
                accentColor={accentColor}
                onPreferencesChange={handlePreferencesChange}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
