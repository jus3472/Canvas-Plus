/**
 * AppTheme.test.jsx
 *
 * Tests for the theme preference work in App.jsx.
 */

import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

vi.mock("./context/AuthContext.jsx", () => ({
  AuthProvider: ({ children }) => <>{children}</>,
  useAuth: () => ({
    user: {
      id: 4,
      token: "theme-token",
      firstName: "Ethan",
      lastName: "Brooks",
      email: "ethan.brooks@canvas.com",
      role: "student",
    },
    logout: vi.fn(),
    saveUser: vi.fn(),
  }),
}));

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

vi.mock("./pages/Profile.jsx", () => ({
  default: () => <section data-testid="profile-page">Profile</section>,
}));

function renderApp() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>,
  );
}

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
    }),
  );
}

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
    }),
  );
}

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
      expect(document.querySelector(".app").classList.contains("dark")).toBe(
        true,
      );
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
      expect(document.querySelector(".app").classList.contains("warm")).toBe(
        true,
      );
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
      expect(
        document.querySelector(".app").classList.contains("high-contrast"),
      ).toBe(true);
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
      expect(
        document.querySelector(".app").classList.contains("dyslexia"),
      ).toBe(true);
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
      "http://localhost:8080/api/v1/preferences/4",
      {
        headers: { Authorization: "Bearer theme-token" },
      },
    );
  });
});
