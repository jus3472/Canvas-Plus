/**
    * pages/Preferences.jsx — User accessibility and notification settings
    *
    * On mount, fetches saved preferences from the backend via GET.
    * On Save, sends PUT if preferences already exist or POST if not.
    *
    * Preference keys (match user_preferences DB columns):
    *  - warmTheme       Toggle warm accent colors
    *  - darkTheme       Toggle dark mode
    *  - dyslexiaFont    Switch to a dyslexia-friendly font stack
    *  - highContrastUi  Enable high contrast UI mode
    *  - accentColor     Hex color code for UI accent color
    *
    */

   import { useState, useEffect } from "react";
   import { useAuth } from "../context/AuthContext.jsx";

   const API_URL = "http://localhost:8080/api/v1/preferences";

   export default function PreferencesPage() {
     const { user } = useAuth();
     const userId = user?.id;

     const [prefs, setPrefs] = useState({
       warmTheme: false,
       darkTheme: false,
       dyslexiaFont: false,
       highContrastUi: false,
       accentColor: "#E66000",
     });

     // Tracks whether a preferences row already exists for this user.
     // Determines whether Save sends POST (create) or PUT (update).
     const [prefsExist, setPrefsExist] = useState(false);

     // Status message shown after saving
     const [saveStatus, setSaveStatus] = useState("");

     /**
     * On mount, fetch the user's saved preferences from the backend.
     * If found (200), populate state and mark prefsExist = true.
     * If not found (404), keep defaults and mark prefsExist = false.
     */
     useEffect(() => {
       if (!userId || !user?.token) return;

       fetch(`${API_URL}/${userId}`, {
         headers: { Authorization: `Bearer ${user.token}` },
       })
         .then((res) => {
           if (res.status === 404) {
             setPrefsExist(false);
             return null;
           }
           if (!res.ok) throw new Error("Failed to load preferences");
           setPrefsExist(true);
           return res.json();
         })
         .then((data) => {
           if (data) {
             setPrefs({
               warmTheme: data.warmTheme ?? false,
               darkTheme: data.darkTheme ?? false,
               dyslexiaFont: data.dyslexiaFont ?? false,
               highContrastUi: data.highContrastUi ?? false,
               accentColor: data.accentColor ?? "#E66000",
             });
           }
         })
         .catch((err) => console.error("Error loading preferences:", err));
     }, [userId, user?.token]);

     // Immutably flips a single boolean preference by key
     const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

     /**
     * Saves preferences to the backend.
     * Sends POST if no row exists yet, PUT if one already does.
     * Updates prefsExist to true after a successful POST.
     */
     const handleSave = () => {
       if (!userId || !user?.token) {
         setSaveStatus("Could not determine the current user.");
         return;
       }

       const method = prefsExist ? "PUT" : "POST";
       const url = prefsExist ? `${API_URL}/${userId}` : API_URL;

       fetch(url, {
         method,
         headers: {
           Authorization: `Bearer ${user.token}`,
           "Content-Type": "application/json",
         },
         body: JSON.stringify({
           userId,
           accentColor: prefs.accentColor,
           warmTheme: prefs.warmTheme,
           darkTheme: prefs.darkTheme,
           dyslexiaFont: prefs.dyslexiaFont,
           highContrastUi: prefs.highContrastUi,
         }),
       })
         .then((res) => {
           if (!res.ok) throw new Error("Failed to save preferences");
           return res.json();
         })
         .then(() => {
           setPrefsExist(true);
           setSaveStatus("Preferences saved!");
           setTimeout(() => setSaveStatus(""), 3000);
         })
         .catch((err) => {
           console.error("Error saving preferences:", err);
           setSaveStatus("Failed to save. Please try again.");
         });
     };

     return (
       <div className="panelStack">

         {/* Hero */}
         <section className="panel heroPanel">
           <h2 className="panelTitle">Preferences</h2>
           <p className="muted">
             Your settings are saved to your profile and persist across sessions and devices.
           </p>
         </section>

         {/* Accessibility */}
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
                 checked={prefs.highContrastUi}
                 onChange={() => toggle("highContrastUi")}
               />
               High contrast UI
             </label>
             <p className="muted">Increase contrast for better visibility.</p>
           </div>
         </section>

         {/* Appearance */}
         <section className="panel">
           <h3 className="panelTitle">Appearance</h3>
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
           <div className="prefRow">
             <label>
               <input
                 type="checkbox"
                 checked={prefs.darkTheme}
                 onChange={() => toggle("darkTheme")}
               />
               Dark mode
             </label>
             <p className="muted">Switch to a dark color scheme.</p>
           </div>
           <div className="prefRow">
             <label>
               Accent color&nbsp;
               <input
                 type="color"
                 value={prefs.accentColor}
                 onChange={(e) => setPrefs((p) => ({ ...p, accentColor: e.target.value }))}
               />
             </label>
             <p className="muted">Choose a custom accent color for the UI.</p>
           </div>
         </section>

         {/* Notifications */}
         <section className="panel">
           <h3 className="panelTitle">Notifications</h3>
           <div className="prefRow">
             <label>
               <input
                 type="checkbox"
                 checked={false}
                 disabled
               />
               Weekly summary email
             </label>
             <p className="muted">Coming soon — notification preferences will be wired soon.</p>
           </div>
         </section>

         {/* Save */}
         <section className="panel">
           <button className="ghostBtn" onClick={handleSave}>
             Save Preferences
           </button>
           {saveStatus && <p className="muted">{saveStatus}</p>}
         </section>

       </div>
     );
   }
