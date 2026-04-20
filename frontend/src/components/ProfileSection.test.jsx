/**
 * ProfileSection.test.jsx
 *
 * These tests cover the main profile features we added:
 * - the profile identity content
 * - the new detail fields
 * - the link behavior
 *
 * The goal is to keep the tests small and readable
 * so someone new to the project can explain them out loud.
 */

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import profile from "../data/profile.json";
import ProfileSection from "./ProfileSection.jsx";

describe("ProfileSection", () => {
  it("shows the basic profile content", () => {
    // Render the profile card with the same demo data the app uses.
    render(<ProfileSection profile={profile} />);

    // The card should show the user's name and biography.
    expect(
      screen.getByRole("heading", { name: profile.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(profile.biography)).toBeInTheDocument();

    // The image should keep a clear accessible name for screen readers.
    expect(
      screen.getByRole("img", { name: `${profile.name} profile photo` }),
    ).toBeInTheDocument();
  });

  it("shows the new profile details", () => {
    render(<ProfileSection profile={profile} />);

    // Group the detail checks inside the labeled details area.
    const details = screen.getByLabelText(`${profile.name} profile details`);

    // Each new field should have both a label and the matching value.
    expect(within(details).getByText("Pronouns")).toBeInTheDocument();
    expect(within(details).getByText(profile.pronouns)).toBeInTheDocument();

    expect(within(details).getByText("Time zone")).toBeInTheDocument();
    expect(within(details).getByText(profile.timeZone)).toBeInTheDocument();

    expect(within(details).getByText("Language")).toBeInTheDocument();
    expect(within(details).getByText(profile.language)).toBeInTheDocument();

    expect(within(details).getByText("Notifications")).toBeInTheDocument();
    expect(
      within(details).getByText(profile.notifications),
    ).toBeInTheDocument();
  });

  it("renders the profile links with the right behavior", () => {
    render(<ProfileSection profile={profile} />);

    // Email should stay in the same tab because it uses a mailto link.
    const emailLink = screen.getByRole("link", { name: "Email" });
    expect(emailLink).toHaveAttribute(
      "href",
      "mailto:justin.jiang@example.edu",
    );
    expect(emailLink).not.toHaveAttribute("target");

    // External links should open in a new tab for a smoother user flow.
    const githubLink = screen.getByRole("link", { name: "GitHub" });
    expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/justinjiang",
    );
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noreferrer");

    const linkedInLink = screen.getByRole("link", { name: "LinkedIn" });
    expect(linkedInLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/justinjiang/",
    );
    expect(linkedInLink).toHaveAttribute("target", "_blank");
    expect(linkedInLink).toHaveAttribute("rel", "noreferrer");
  });
});
