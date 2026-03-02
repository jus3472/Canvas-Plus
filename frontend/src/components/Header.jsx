/**
 * components/Header.jsx — Sticky top navigation bar
 *
 * Props:
 *  - studentName  {string}  Displayed next to the page title 
 *  - routes       {Array}   Nav link config: [{ to, label, icon }]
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

export default function Header({ studentName, routes }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Match the current path to a route label for the dynamic page title
  const activeRoute = routes.find(r => location.pathname.startsWith(r.to));
  const pageTitle = activeRoute?.label ?? "Dashboard";

  return (
    <header className="header">

      {/* ── Left: logo + dynamic page title ── */}
      <div className="headerLeft">
        <img className="logo" src={logo} alt="Canvas" />
        <div>
          <div className="eyebrow">Landing</div>
          <div className="titleRow">
            {/* Title updates automatically as the user navigates */}
            <h1 className="pageTitle">{pageTitle}</h1>
            
            <span className="studentName">{studentName}</span>
          </div>
        </div>
      </div>

      {/* Center: primary navigation */}
      <nav className="nav">
        {routes.map((r) => (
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
        {/* Navigates to the Inbox page */}
        <button
          className="iconBtn"
          aria-label="Inbox"
          title="Inbox"
          onClick={() => navigate("/inbox")}
        >
          💬
        </button>

        {/* Navigates to Preferences (swap for /profile when that page exists) */}
        <button
          className="iconBtn"
          aria-label="Profile"
          title="Profile"
          onClick={() => navigate("/preferences")}
        >
          👤
        </button>
      </div>

    </header>
  );
}