import threads from "../data/inboxThreads.json";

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
      <section className="panel heroPanel">
        <h2 className="panelTitle">Inbox</h2>
        <p className="muted">
          Messages and announcements stay here. Threaded replies coming in Sprint 2.
        </p>
      </section>

      <section className="panel">
        <div className="panelHeader">
          <h3 className="panelTitle">Recent threads</h3>
          <button className="ghostBtn">Compose</button>
        </div>
        <ul className="threadList">
          {threads.map((t) => (
            <li key={t.id} className="threadItem">
              <div className="threadTitle">{t.title}</div>
              <div className="threadMeta">
                {t.course} · {formatTime(t.updatedAt)}
              </div>
              <div className="threadPreview">{t.lastMessage}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
