/**
 * Header.jsx
 *
 * This file creates the top navigation bar that stays at the top of the page.
 * It shows:
 * - the Canvas logo
 * - the current semester
 * - the current page title
 * - the student's name
 * - the center navigation tabs
 * - the utility icon buttons on the right
 *
 * This component is used in App.jsx and appears on every page.
 */

import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/canvas-logo.png";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Header
 *
 * This is a React component that draws the full top header.
 *
 * Props:
 * - studentName: the name shown next to the page title
 * - semester: the semester shown above the page title
 * - routes: the list of route objects used to build the navigation
 *
 * We use props here so this component can stay flexible and reusable.
 */
export default function Header({ studentName, semester, routes }) {
  /**
   * useLocation gives us information about the current URL.
   * We use it to figure out which page the user is currently on.
   */
  const location = useLocation();

  /**
   * useNavigate lets us move the user to another page in code
   * when they click one of the icon buttons.
   */
  const navigate = useNavigate();
  const { logout } = useAuth();

  /**
   * This looks through all routes and finds the first one
   * whose path matches the current page URL.
   *
   * Example:
   * If the current path is "/dashboard",
   * it finds the Dashboard route object.
   *
   * We use that route to decide what page title to show on the left.
   */
  const activeRoute = routes.find((r) => location.pathname.startsWith(r.to));

  /**
   * If we found a matching route, use its label as the title.
   * If not, fall back to "Dashboard" so the app still shows something reasonable.
   */
  const pageTitle = activeRoute?.label ?? "Dashboard";

  /**
   * Not every route should appear in the center navigation.
   *
   * Inbox, Preferences, and Profile still exist as pages,
   * but we intentionally hide them from the center tab list
   * because we want them to be accessed from the right-side icon buttons instead.
   *
   * So this line creates a smaller list that only includes routes
   * where showInNav is not false.
   */
  const navRoutes = routes.filter((r) => r.showInNav !== false);

  return (
    <header className="header">
      {/* 
        Left side of the header:
        - logo
        - semester
        - page title
        - student name
      */}
      <div className="headerLeft">
        {/* The Canvas logo image */}
        <img className="logo" src={logo} alt="Canvas" />

        <div>
          {/* 
            This shows the semester above the page title.
            We only show it if a semester value was actually passed in.
          */}
          {semester ? <div className="eyebrow">{semester}</div> : null}

          {/* 
            This row contains the current page title and student name.
            The title changes automatically when the user changes pages.
          */}
          <div className="titleRow">
            <h1 className="pageTitle">{pageTitle}</h1>

            <span className="studentName">{studentName}</span>
          </div>
        </div>
      </div>

      {/* 
        Center section of the header:
        this is the main navigation bar.
        
        We only show routes that are meant to be visible in the middle.
      */}
      <nav className="nav">
        {navRoutes.map((r) => (
          <NavLink
            key={r.to}
            to={r.to}
            /**
             * NavLink gives us an "isActive" value automatically.
             * If the current page matches this link,
             * we add the "active" class so the CSS can style it differently.
             */
            className={({ isActive }) =>
              ["navLink", isActive ? "active" : ""].filter(Boolean).join(" ")
            }
          >
            {/* Small icon keeps the nav quick to scan. */}
            {/* The emoji/icon for the nav item */}
            <span className="navIcon" aria-hidden>
              {r.icon}
            </span>

            {/* The text label for the nav item */}
            <span>{r.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* 
        Right side of the header:
        utility buttons that act like shortcuts.
      */}
      <div className="headerRight">
        {/* 
          Preferences button:
          sends the user to /preferences when clicked.
          These right-side buttons are for utility pages
          that should stay available from anywhere in the app.
        */}
        <button
          className="iconBtn"
          aria-label="Preferences"
          title="Preferences"
          onClick={() => navigate("/preferences")}
        >
          ⚙️
        </button>

        {/* 
          Inbox button:
          sends the user to /inbox when clicked.
          This is now the only entry point to the Inbox page from the header.
        */}
        <button
          className="iconBtn"
          aria-label="Inbox"
          title="Inbox"
          onClick={() => navigate("/inbox")}
        >
          💬
        </button>

        {/*
          Logout button:
          clears the auth session and sends the user back to /login.
        */}
        <button
          className="iconBtn"
          aria-label="Sign out"
          title="Sign out"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          🚪
        </button>

        {/* 
          Profile button:
          sends the user to /profile when clicked.
          This is the main shortcut to the new profile page.
        */}
        <button
          className="iconBtn"
          aria-label="Profile"
          title="Profile"
          onClick={() => navigate("/profile")}
        >
          👤
        </button>

        {/*
          Logout button:
          clears the auth session and sends the user back to /login.
        */}
        <button
          className="iconBtn"
          aria-label="Sign out"
          title="Sign out"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          🚪
        </button>
      </div>
    </header>
  );
}
