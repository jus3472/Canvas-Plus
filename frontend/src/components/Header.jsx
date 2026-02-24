import logo from "../assets/canvas-logo.png";

export default function Header({ studentName }) {
  return (
    <header className="header">
      <div className="headerLeft">
        <img className="logo" src={logo} alt="Canvas" />
        <div className="studentName">{studentName}</div>
      </div>

      <div className="headerRight">
        <button className="iconBtn" aria-label="Inbox">📥</button>
        <button className="iconBtn" aria-label="Profile">👤</button>
      </div>
    </header>
  );
}