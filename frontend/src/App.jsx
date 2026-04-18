/**
 * App.jsx
 *
 * This file is the main root component for the frontend app.
 * It does a few important jobs:
 * - imports the main pages
 * - imports the mock data
 * - defines the routes for the app
 * - creates the shared app shell with the Header at the top
 *
 * Think of this file as the "traffic controller" for the React app.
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
 
// Static mock data — used as fallback and for todos/feedback/exams
// which are not yet fetched from the backend
import todos from "./data/todos.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";
 
const API_URL = "http://localhost:8080/api/v1/preferences";
 
const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
];
 
/**
 * ProtectedRoute
 *
 * Wraps any route that requires authentication.
 * If the user is not logged in, they are redirected to /login.
 */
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
 
/**
 * useCourses
 *
 * Fetches courses from the real backend API.
 * Added by teammate — keeps course data live from the server.
 */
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
        setCourses(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);
 
  return { courses, loading, error };
}
 
/**
 * CourseRoute
 *
 * Reads courseId from the URL and finds the matching course
 * from the courses list passed down from AppShell.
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
 * PreferencesLoader
 *
 * Fetches saved preferences on login and pushes them up to App via setters.
 * Must be a separate component (not inside App directly) because useAuth()
 * requires a parent AuthProvider in the tree — App itself renders AuthProvider,
 * so App cannot call useAuth(). This component lives inside AuthProvider.
 * Renders nothing — purely a side-effect component.
 */
function PreferencesLoader({ setDarkTheme, setWarmTheme, setHighContrastUi, setDyslexiaFont, setAccentColor }) {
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
  }, [user]);
 
  return null;
}
 
/**
 * AppShell
 *
 * Main layout wrapper. Uses the real useCourses() hook to fetch
 * live course data from the backend. Also receives theme flags and
 * the onPreferencesChange callback from App.
 */
function AppShell({ darkTheme, warmTheme, highContrastUi, dyslexiaFont, accentColor, onPreferencesChange }) {
  const navigate = useNavigate();
  const goToCourse = (id) => navigate(`/courses/${id}`);
 
  // Fetch real courses from the backend
  const { courses, loading, error } = useCourses();
 
  const { user } = useAuth();
  const studentName = user ? `${user.firstName} ${user.lastName}` : "";
 
  const calendar = <MiniCalendar todos={todos} />;
  const semester = courses?.[0]?.semester ?? "Spring 2026";
 
  if (loading) return <p className="muted">Loading...</p>;
  if (error && error !== "not_logged_in") return <p className="muted">Error: {error}</p>;
 
  return (
    <div
      className={`app ${darkTheme ? "dark" : ""} ${warmTheme ? "warm" : ""} ${highContrastUi ? "high-contrast" : ""} ${dyslexiaFont ? "dyslexia" : ""}`}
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
 * App
 *
 * Owns the theme state. PreferencesLoader (inside AuthProvider) fetches
 * saved preferences on login. handlePreferencesChange lets PreferencesPage
 * update themes instantly after a save — no page reload needed.
 *
 * Note: useAuth() is NOT called here — App renders AuthProvider, so there
 * is no provider above App yet. useAuth() lives in PreferencesLoader,
 * AppShell, and ProtectedRoute instead, all of which are inside AuthProvider.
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
      {/* PreferencesLoader lives inside AuthProvider so useAuth() works */}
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
