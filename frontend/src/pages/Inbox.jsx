/**
 * pages/Inbox.jsx — Message threads page
 *
 * Data source:
 *  - Imports inboxThreads.json directly (unlike other pages that receive
 *    data as props). This is fine for the demo but should be refactored
 *    to accept threads as a prop or use a hook for consistency.
 *
 * Shows:
 *  - Hero banner with a "Sprint 2" placeholder note about threaded replies
 *  - List of recent message threads with course, timestamp, and preview
 *  - "Compose" button (no-op in Sprint 1)
 *
 */

import threads from "../data/inboxThreads.json";

/**
 * formatTime - compact timestamp for threads list items
 * e.g. "Feb 24, 10:15AM"
 */
function formatTime(value) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function InboxPage() {
  return (
    <div className="panelStack">

      {/* Hero: page identity*/}
      <section className="panel heroPanel">
        <h2 className="panelTitle">Inbox</h2>
        <p className="muted">
          Messages and announcements stay here. Threaded replies coming in Sprint 2.
        </p>
      </section>

      {/* ── Thread list ── */}
      <section className="panel">
        <div className="panelHeader">
          <h3 className="panelTitle">Recent threads</h3>
          <button className="ghostBtn">Compose</button>
        </div>
        <ul className="threadList">
          {threads.map((t) => (
            <li key={t.id} className="threadItem">

              {/* Thread subject line */}
              <div className="threadTitle">{t.title}</div>

              {/* Course code + last-message timestamp */}
              <div className="threadMeta">
                {t.course} · {formatTime(t.updatedAt)}
              </div>

              {/* Preview of the most recent message in the thread */}
              <div className="threadPreview">{t.lastMessage}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
