import { NavLink } from "react-router-dom";
import logo from "../assets/canvas-logo.png";

export default function Header({ studentName, routes }) {
  return (
    <header className="header">
      <div className="headerLeft">
        <img className="logo" src={logo} alt="Canvas" />
        <div>
          <div className="eyebrow">Landing</div>
          <div className="titleRow">
            <h1 className="pageTitle">Dashboard</h1>
            <span className="studentName">{studentName}</span>
          </div>
        </div>
      </div>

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

      <div className="headerRight">
        <button className="iconBtn" aria-label="Inbox">💬</button>
        <button className="iconBtn" aria-label="Profile">👤</button>
      </div>
    </header>
  );
}
