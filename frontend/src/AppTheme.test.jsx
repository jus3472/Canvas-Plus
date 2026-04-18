/**
 * AppTheme.test.jsx
 *
 * Tests for the  theme preference work in App.jsx
 *
 * App.jsx was updated to:
 * - Fetch user preferences from the backend on mount
 * - Apply CSS theme classes to the root div based on saved preferences:
 *   - darkTheme      → "dark" class
 *   - warmTheme      → "warm" class
 *   - highContrastUi → "high-contrast" class
 *   - dyslexiaFont   → "dyslexia" class
 *
 * These tests verify that the correct classes are applied to the root div
 * based on the fetched preferences, and that the fetch is called correctly.
 *
 */

import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

function seedAuthenticatedUser() {
  localStorage.setItem(
    "canvas_auth",
    JSON.stringify({
      id: 4,
      token: "theme-token",
      firstName: "Ethan",
      lastName: "Brooks",
      email: "ethan.brooks@canvas.com",
      role: "student",
    })
  );
}

// ── Mock all child components ───────────────────────────────────────────────
// We mock all pages and components so this test file focuses purely
// on App-level theme class behavior, not the rendering of child pages.

vi.mock("./components/Header.jsx", () => ({
  default: (props) => <div data-testid="header-mock">{props.studentName}</div>,
}));

vi.mock("./components/MiniCalendar.jsx", () => ({
  default: () => <div data-testid="mini-calendar">Mini calendar</div>,
}));

vi.mock("./pages/Dashboard.jsx", () => ({
  default: () => <section data-testid="dashboard-page">Dashboard</section>,
}));

vi.mock("./pages/Calendar.jsx", () => ({
  default: () => <section data-testid="calendar-page">Calendar</section>,
}));

vi.mock("./pages/Inbox.jsx", () => ({
  default: () => <section data-testid="inbox-page">Inbox</section>,
}));

vi.mock("./pages/Preferences.jsx", () => ({
  default: () => <section data-testid="preferences-page">Preferences</section>,
}));

vi.mock("./pages/Course.jsx", () => ({
  default: () => <section data-testid="course-page">Course</section>,
}));

vi.mock("./pages/Classes.jsx", () => ({
  default: () => <section data-testid="classes-page">Classes</section>,
}));

// ── Helper ──────────────────────────────────────────────────────────────────

/**
 * Renders App inside a MemoryRouter starting at /dashboard.
 * All theme tests start at /dashboard since that is the default landing page.
 */
function renderApp() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>
  );
}

/**
 * Creates a mock fetch response that returns the given preferences object.
 * Used to simulate the backend preferences API response.
 */
function mockFetchWithPreferences(prefs) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (url === "http://localhost:8080/courses") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      if (url === "http://localhost:8080/api/v1/preferences/4") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(prefs),
        });
      }

      return Promise.reject(new Error(`Unexpected fetch URL: ${url}`));
    })
  );
}

/**
 * Creates a mock fetch response that simulates a failed API call (404).
 * Used to verify the app falls back to default values gracefully.
 */
function mockFetchWithFailure() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (url === "http://localhost:8080/courses") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      if (url === "http://localhost:8080/api/v1/preferences/4") {
        return Promise.resolve({
          ok: false,
        });
      }

      return Promise.reject(new Error(`Unexpected fetch URL: ${url}`));
    })
  );
}

// ── Tests ───────────────────────────────────────────────────────────────────

describe("App — theme preference classes", () => {

  // Clear mocks before each test so one test does not affect another
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    seedAuthenticatedUser();
  });

  /**
   * When all preferences are false, no theme classes should be applied.
   * The root div should only have the base "app" class.
   */
  it("applies no theme classes when all preferences are false", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert — root div has "app" class but no theme classes
    const root = document.querySelector(".app");
    expect(root).toBeInTheDocument();
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.classList.contains("warm")).toBe(false);
    expect(root.classList.contains("high-contrast")).toBe(false);
    expect(root.classList.contains("dyslexia")).toBe(false);
  });

  /**
   * When darkTheme is true, the root div should have the "dark" class.
   */
  it("applies the dark class when darkTheme preference is true", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: true,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert
    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("dark")).toBe(true);
    });
  });

  /**
   * When warmTheme is true, the root div should have the "warm" class.
   */
  it("applies the warm class when warmTheme preference is true", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: true,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert
    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("warm")).toBe(true);
    });
  });

  /**
   * When highContrastUi is true, the root div should have the "high-contrast" class.
   */
  it("applies the high-contrast class when highContrastUi preference is true", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: true,
      dyslexiaFont: false,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert
    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("high-contrast")).toBe(true);
    });
  });

  /**
   * When dyslexiaFont is true, the root div should have the "dyslexia" class.
   */
  it("applies the dyslexia class when dyslexiaFont preference is true", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: true,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert
    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("dyslexia")).toBe(true);
    });
  });

  /**
   * Multiple themes can be active simultaneously.
   * For example, a user could have both dark mode and dyslexia font enabled.
   */
  it("applies multiple theme classes when multiple preferences are true", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: true,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: true,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert — both classes applied
    await waitFor(() => {
      const root = document.querySelector(".app");
      expect(root.classList.contains("dark")).toBe(true);
      expect(root.classList.contains("dyslexia")).toBe(true);
      expect(root.classList.contains("warm")).toBe(false);
      expect(root.classList.contains("high-contrast")).toBe(false);
    });
  });

  /**
   * When the fetch fails (e.g. backend is down), no theme classes should be
   * applied and the app should still render normally without crashing.
   */
  it("applies no theme classes and does not crash when fetch fails", async () => {
    // Arrange
    mockFetchWithFailure();

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert — app renders, no theme classes applied
    const root = document.querySelector(".app");
    expect(root).toBeInTheDocument();
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.classList.contains("warm")).toBe(false);
    expect(root.classList.contains("high-contrast")).toBe(false);
    expect(root.classList.contains("dyslexia")).toBe(false);
  });

  /**
   * The fetch should be called on mount with the correct preferences URL.
   * This verifies App is actually trying to load preferences from the backend.
   */
  it("calls fetch on mount with the preferences API URL", async () => {
    // Arrange
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    // Act
    renderApp();
    await screen.findByTestId("dashboard-page");

    // Assert — fetch was called with the preferences endpoint
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/preferences/4",
      {
        headers: { Authorization: "Bearer theme-token" },
      }
    );
  });
});
