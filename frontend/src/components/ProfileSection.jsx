/**
 * ProfileSection.jsx
 *
 * This component renders the main profile card.
 * It is intentionally simple:
 * - photo on the left
 * - text on the right
 * - a short row of links at the bottom
 *
 * The goal is to match the other dashboard panels,
 * so this component uses the same shared panel classes
 * that the rest of the app already uses.
 */

import profilePhoto from "../assets/profile-photo.svg";

/**
 * ProfileSection
 *
 * Props:
 * - profile: an object with
 *   - name
 *   - pronouns
 *   - timeZone
 *   - language
 *   - notifications
 *   - biography
 *   - links
 *
 * The actual text content comes from profile.json.
 * This component only controls how that data is displayed.
 *
 * The details area now includes:
 * - pronouns
 * - time zone
 * - language
 * - notification preferences
 */
export default function ProfileSection({ profile }) {
  // These labeled details sit between the bio and the links.
  // Keeping them in one array makes the markup easier to extend later.
  const profileDetails = [
    { label: "Pronouns", value: profile.pronouns },
    { label: "Time zone", value: profile.timeZone },
    { label: "Language", value: profile.language },
    { label: "Notifications", value: profile.notifications },
  ];

  return (
    <section className="panel heroPanel profileSection">
      {/* 
        The profile photo is a local demo asset for now.
        We keep it in its own frame so it matches the soft card style
        used across the rest of the frontend.
      */}
      <div className="profilePhotoFrame">
        <img
          className="profilePhoto"
          src={profilePhoto}
          alt={`${profile.name} profile photo`}
        />
      </div>

      <div className="profileContent">
        {/* 
          These are the core profile fields.
          The name acts like the section heading,
          and the biography gives a quick summary underneath it.
        */}
        <h2 className="panelTitle profileName">{profile.name}</h2>
        <p className="muted profileBio">{profile.biography}</p>

        {/* 
          This small grid shows the extra profile facts the user asked for.
          Each item has a short label and a plain-text value.
          That makes the section easy to scan without turning it into a form.
        */}
        <div
          className="profileMetaGrid"
          aria-label={`${profile.name} profile details`}
        >
          {profileDetails.map((detail) => (
            <div key={detail.label} className="profileMetaItem">
              <div className="profileMetaLabel">{detail.label}</div>
              <div className="profileMetaValue">{detail.value}</div>
            </div>
          ))}
        </div>

        {/* 
          Render each profile link as a pill-shaped action.
          This keeps the links visually consistent with the rest of the app,
          where small actions usually look like buttons or chips.
        */}
        <div className="profileLinks" aria-label={`${profile.name} links`}>
          {profile.links.map((link) => {
            // Full websites open in a new tab. Mail links stay in the same tab.
            const isExternal = link.url.startsWith("http");

            return (
              <a
                key={link.label}
                className="profileLink"
                href={link.url}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer" : undefined}
              >
                {/* Use a short label so the links stay easy to scan. */}
                {link.label}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
