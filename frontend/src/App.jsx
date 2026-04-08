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

// Mock data
import courses from "./data/courses.json";
import feedback from "./data/feedback.json";
import exams from "./data/exams.json";
import ClassesPage from "./pages/Classes.jsx";
import AOS from "aos";
import { useAppData } from "./context/AppDataContext.jsx";

// TODO: replace with real auth
const USER_ID = 4;
const API_URL = "http://localhost:8080/api/v1/preferences";

/**
 * navLinks
 *
 * This array is the single source of truth for the header navigation.
 * Each object describes one route:
 * - to: the URL path
 * - label: the text shown to the user
 * - icon: the emoji/icon shown beside the label
 * - showInNav: whether this route should appear in the center navigation
 *
 * Inbox and Preferences are still real routes,
 * but they are hidden from the center nav because they are accessed
 * through the icon buttons on the right side of the header instead.
 */
const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },

  // Hidden from the top-middle navigation tabs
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

/**
 * NotFound
 *
 * This small component is shown if the user visits a route
 * that does not exist in the app.
 *
 * Example:
 * If someone types a bad URL, this page appears instead of crashing.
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
 * CourseRoute
 *
 * This helper component is used for the dynamic route "/courses/:courseId".
 *
 * When the user visits something like "/courses/2",
 * React Router gives us the "2" as a route parameter.
 *
 * We then search the courses data to find the matching course object,
 * and pass that course into CoursePage.
 */
function CourseRoute() {
  /**
   * useParams reads values from the URL.
   * Here, it grabs the courseId from the route.
   */
  const { courseId } = useParams();
  const { todos } = useAppData();

  /**
   * useMemo remembers the result of this search unless courseId changes.
   * This is a small performance improvement and also keeps the logic clean.
   *
   * We convert c.id to a string because URL parameters are strings,
   * and our course IDs in the JSON are numbers.
   */
  const course = useMemo(() => courses.find((c) => String(c.id) === courseId), [courseId]);

  /**
   * Pass the found course and the todo list into CoursePage.
   */
  return <CoursePage course={course} todos={todos} />;
}

/**
 * AppShell
 *
 * This is the main layout wrapper for the app.
 * It places the Header at the top and the currently selected page below it.
 *
 * This is also where we define the app's routing.
 */
function AppShell({ darkTheme, warmTheme, highContrastUi, dyslexiaFont }) {
  const { todos } = useAppData();

  // init AOS once
  useMemo(() => {
    AOS.init({ duration: 600, once: true, offset: 80 });
    return null;
  }, []);


  /**
   * useNavigate lets us programmatically change pages.
   * We use it here to move to a course page when a course card is clicked.
   */
  const navigate = useNavigate();

  /**
   * This helper function takes a course ID
   * and sends the user to that course's detail page.
   */
  const goToCourse = (id) => navigate(`/courses/${id}`);

  /**
   * We create the MiniCalendar element once here
   * and pass it down into the Calendar page.
   *
   * This lets us control the layout at this level,
   * instead of rebuilding it inside CalendarPage.
   */
  const calendar = <MiniCalendar />;

  /**
   * We pull the semester from the first course in the courses data.
   * Since the mock data all uses the same semester,
   * this is a simple way to get a semester label for the header.
   *
   * If something ever goes wrong and courses is empty,
   * we fall back to "Spring 2026".
   */
  const semester = courses?.[0]?.semester ?? "Spring 2026";

  const { user } = useAuth();
  const studentName = user ? `${user.firstName} ${user.lastName}` : "";

  return (
    <div className={`app ${darkTheme ? "dark" : ""} ${warmTheme ? "warm" : ""} ${highContrastUi ? "high-contrast" : ""} ${dyslexiaFont ? "dyslexia" : ""}`}>
      {/*
        The header appears on every page.
        We pass in:
        - studentName (pulled from the logged-in user)
        - semester
        - routes
      */}
      <Header studentName={studentName} semester={semester} routes={navLinks} />

      {/*
        The main page area where routed pages are displayed.
      */}
      <main className="page">
        <Routes>
          {/*
            If the user visits "/", automatically send them to "/dashboard".
            "replace" means this redirect does not add an extra history entry.
          */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard page */}
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                courses={courses}
                feedback={feedback}
                onSelectCourse={goToCourse}
                exams={exams}
              />
            }
          />

          {/*
            Calendar page
            We pass in the todo data and the prebuilt MiniCalendar component.
          */}
          <Route
            path="/calendar"
            element={<CalendarPage calendarComponent={calendar} />}
          />

          {/* Inbox page */}
          <Route path="/inbox" element={<InboxPage />} />

          {/* Preferences page */}
          <Route path="/preferences" element={<PreferencesPage />} />

          {/*
            Dynamic course route:
            example: /courses/1 or /courses/2
          */}
          <Route path="/courses/:courseId" element={<CourseRoute />} />

          {/* Classes page */}
          <Route
            path="/classes"
            element={<ClassesPage courses={courses} exams={exams} />}
          />

          {/* Catch-all route for anything unknown */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

/**
 * App
 *
 * Wraps the entire app in AuthProvider so any component can access
 * auth state. Routes are split into:
 * - /login and /register: public, no header
 * - everything else: protected behind ProtectedRoute, renders AppShell
 */
export default function App() {
  const [darkTheme, setDarkTheme] = useState(false);
  const [warmTheme, setWarmTheme] = useState(false);
  const [highContrastUi, setHighContrastUi] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/${USER_ID}`)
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

