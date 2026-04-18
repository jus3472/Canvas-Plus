/**
 * AppTheme.test.jsx
 *
 * Tests for the theme preference work in App.jsx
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
 */

import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

// ── Mock all child components ───────────────────────────────────────────────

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

vi.mock("./context/AuthContext.jsx", () => ({
  AuthProvider: ({ children }) => <>{children}</>,
  useAuth: () => ({
    user: {
      id: 4,
      token: "test-token",
      firstName: "Ethan",
      lastName: "Brooks",
    },
    logout: vi.fn(),
    saveUser: vi.fn(),
  }),
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

function renderApp() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>
  );
}

function mockFetchWithPreferences(prefs) {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(prefs),
      })
    )
  );
}

function mockFetchWithFailure() {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: false,
      })
    )
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("App — theme preference classes", () => {

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("applies no theme classes when all preferences are false", async () => {
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    const root = document.querySelector(".app");
    expect(root).toBeInTheDocument();
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.classList.contains("warm")).toBe(false);
    expect(root.classList.contains("high-contrast")).toBe(false);
    expect(root.classList.contains("dyslexia")).toBe(false);
  });

  it("applies the dark class when darkTheme preference is true", async () => {
    mockFetchWithPreferences({
      darkTheme: true,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("dark")).toBe(true);
    });
  });

  it("applies the warm class when warmTheme preference is true", async () => {
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: true,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("warm")).toBe(true);
    });
  });

  it("applies the high-contrast class when highContrastUi preference is true", async () => {
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: true,
      dyslexiaFont: false,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("high-contrast")).toBe(true);
    });
  });

  it("applies the dyslexia class when dyslexiaFont preference is true", async () => {
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: true,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    await waitFor(() => {
      expect(document.querySelector(".app").classList.contains("dyslexia")).toBe(true);
    });
  });

  it("applies multiple theme classes when multiple preferences are true", async () => {
    mockFetchWithPreferences({
      darkTheme: true,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: true,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    await waitFor(() => {
      const root = document.querySelector(".app");
      expect(root.classList.contains("dark")).toBe(true);
      expect(root.classList.contains("dyslexia")).toBe(true);
      expect(root.classList.contains("warm")).toBe(false);
      expect(root.classList.contains("high-contrast")).toBe(false);
    });
  });

  it("applies no theme classes and does not crash when fetch fails", async () => {
    mockFetchWithFailure();

    renderApp();
    await screen.findByTestId("dashboard-page");

    const root = document.querySelector(".app");
    expect(root).toBeInTheDocument();
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.classList.contains("warm")).toBe(false);
    expect(root.classList.contains("high-contrast")).toBe(false);
    expect(root.classList.contains("dyslexia")).toBe(false);
  });

  it("calls fetch on mount with the preferences API URL", async () => {
    mockFetchWithPreferences({
      darkTheme: false,
      warmTheme: false,
      highContrastUi: false,
      dyslexiaFont: false,
    });

    renderApp();
    await screen.findByTestId("dashboard-page");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/preferences/"),
      expect.anything()
    );
  });
});