/**
 * components/Header.jsx — Sticky top navigation bar
 *
 * Props:
 *  - studentName  {string}  Displayed next to the page title
 *  - semester     {string}  Displayed above the page title (replaces "Landing")
 *  - routes       {Array}   Nav link config: [{ to, label, icon, showInNav? }]
 *
 * Layout (3-column CSS grid):
 *  [logo + title]  |  [nav links]  |  [icon buttons]
 *
 * Uses React Router's <NavLink> so the active route gets the "active" class
 * automatically — no manual tracking needed.
 *
 */

import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/canvas-logo.png";

export default function Header({ studentName, semester, routes }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Match the current path to a route label for the dynamic page title
  // NOTE: routes may include items hidden from the center nav (showInNav: false)
  const activeRoute = routes.find((r) => location.pathname.startsWith(r.to));
  const pageTitle = activeRoute?.label ?? "Dashboard";

  // Only show tabs that are intended for the center navigation
  const navRoutes = routes.filter((r) => r.showInNav !== false);

  return (
    <header className="header">
      {/* ── Left: logo + semester + dynamic page title ── */}
      <div className="headerLeft">
        <img className="logo" src={logo} alt="Canvas" />
        <div>
          {/* Replaces the old "Landing" label */}
          {semester ? <div className="eyebrow">{semester}</div> : null}

          <div className="titleRow">
            {/* Title updates automatically as the user navigates */}
            <h1 className="pageTitle">{pageTitle}</h1>

            <span className="studentName">{studentName}</span>
          </div>
        </div>
      </div>

      {/* Center: primary navigation */}
      <nav className="nav">
        {navRoutes.map((r) => (
          <NavLink
            key={r.to}
            to={r.to}
            className={({ isActive }) =>
              ["navLink", isActive ? "active" : ""].filter(Boolean).join(" ")
            }
          >
            <span className="navIcon" aria-hidden>
              {r.icon}
            </span>
            <span>{r.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Right: utility icon buttons */}
      <div className="headerRight">
        {/* Preferences icon */}
        <button
          className="iconBtn"
          aria-label="Preferences"
          title="Preferences"
          onClick={() => navigate("/preferences")}
        >
          ⚙️
        </button>

        {/* Inbox icon (only entry point; tab removed from center nav) */}
        <button
          className="iconBtn"
          aria-label="Inbox"
          title="Inbox"
          onClick={() => navigate("/inbox")}
        >
          💬
        </button>

        {/* Profile icon (kept for future profile page; currently no-op) */}
        <button
          className="iconBtn"
          aria-label="Profile (Coming soon)"
          title="Profile (Coming soon)"
          onClick={() => {}}
        >
          👤
        </button>
      </div>
    </header>
  );
}