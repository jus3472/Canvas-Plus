import { useState } from "react";

export default function PreferencesPage() {
  const [prefs, setPrefs] = useState({
    warmTheme: false,
    dyslexiaFont: false,
    colorBlindMode: false,
    weeklyDigest: true,
  });

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="panelStack">
      <section className="panel heroPanel">
        <h2 className="panelTitle">Preferences</h2>
        <p className="muted">
          These settings will persist once the backend endpoints are wired. For now they
          update locally to show the intended UI flow.
        </p>
      </section>

      <section className="panel">
        <h3 className="panelTitle">Accessibility</h3>
        <div className="prefRow">
          <label>
            <input
              type="checkbox"
              checked={prefs.dyslexiaFont}
              onChange={() => toggle("dyslexiaFont")}
            />
            Dyslexia-friendly font
          </label>
          <p className="muted">Use an open-dyslexic friendly stack.</p>
        </div>
        <div className="prefRow">
          <label>
            <input
              type="checkbox"
              checked={prefs.colorBlindMode}
              onChange={() => toggle("colorBlindMode")}
            />
            Color-blind safe palette
          </label>
          <p className="muted">Re-map semantic colors to a deuteranopia-safe set.</p>
        </div>
      </section>

      <section className="panel">
        <h3 className="panelTitle">Notifications</h3>
        <div className="prefRow">
          <label>
            <input
              type="checkbox"
              checked={prefs.weeklyDigest}
              onChange={() => toggle("weeklyDigest")}
            />
            Weekly summary email
          </label>
          <p className="muted">Send a Monday digest of due dates and new grades.</p>
        </div>
        <div className="prefRow">
          <label>
            <input
              type="checkbox"
              checked={prefs.warmTheme}
              onChange={() => toggle("warmTheme")}
            />
            Warm theme
          </label>
          <p className="muted">Switch card accents to a warmer tone.</p>
        </div>
      </section>
    </div>
  );
}
