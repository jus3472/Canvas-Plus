/**
 * pages/Profile.jsx
 *
 * This page is intentionally thin.
 * Its job is just to place the profile section inside the app's
 * normal page spacing and panel stack layout.
 *
 * Keeping the page small makes the profile UI easier to reuse later
 * if the team wants to show the same section somewhere else.
 */

import ProfileSection from "../components/ProfileSection.jsx";

/**
 * ProfilePage
 *
 * Props:
 * - profile: the profile data object from profile.json
 */
export default function ProfilePage({ profile }) {
  return (
    <div className="panelStack">
      {/* 
        For now the page only shows one profile card.
        That keeps the page focused and makes it feel like
        the other simple pages in this project.
      */}
      <ProfileSection profile={profile} />
    </div>
  );
}
