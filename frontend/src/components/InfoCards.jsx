import { useMemo, useState } from "react";
import cards from "../data/infoCards.json";

function InfoCard({ title, summary, detail, delay = 0 }) {
  const [open, setOpen] = useState(false);
  return (
    <article
      className={`infoCard ${open ? "open" : ""}`}
      onClick={() => setOpen((v) => !v)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
    >
      <div className="infoCardHeader">
        <div>
          <div className="infoCardTitle">{title}</div>
          <div className="infoCardSummary">{summary}</div>
        </div>
        <div className="infoCardChevron" aria-hidden>
          {open ? "▴" : "▾"}
        </div>
      </div>

      {open && <div className="infoCardDetail">{detail}</div>}
    </article>
  );
}

export default function InfoCards() {
  const items = useMemo(() => cards ?? [], []);
  return (
    <section className="panel infoCards">
      <h2 className="panelTitle">Highlights</h2>
      <div className="infoCardStack">
        {items.map((c) => (
          <InfoCard key={c.id} {...c} />
        ))}
      </div>
    </section>
  );
}
