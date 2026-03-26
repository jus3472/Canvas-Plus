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
 *   - biography
 *   - links
 *
 * The actual text content comes from profile.json.
 * This component only controls how that data is displayed.
 */
export default function ProfileSection({ profile }) {
  return (
    <section className="panel heroPanel profileSection">
      {/* 
        The profile photo is a local demo asset for now.
        We keep it in its own frame so it matches the soft card style
        used across the rest of the frontend.
      */}
      <div className="profilePhotoFrame">
        <img className="profilePhoto" src={profilePhoto} alt={`${profile.name} profile photo`} />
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
