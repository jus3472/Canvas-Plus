import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import courses from "./data/courses.json";
import todos from "./data/todos.json";
import App from "./App.jsx";

const { headerSpy, dashboardSpy, calendarSpy, courseSpy } = vi.hoisted(() => ({
  headerSpy: vi.fn(),
  dashboardSpy: vi.fn(),
  calendarSpy: vi.fn(),
  courseSpy: vi.fn(),
}));

vi.mock("./context/AuthContext.jsx", () => ({
  AuthProvider: ({ children }) => <>{children}</>,
  useAuth: () => ({
    user: {
      id: 4,
      token: "test-token",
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
  default: (props) => {
    headerSpy(props);
    return <div data-testid="header-mock">{props.studentName}</div>;
  },
}));

vi.mock("./components/MiniCalendar.jsx", () => ({
  default: () => <div data-testid="mini-calendar">Mini calendar</div>,
}));

vi.mock("./pages/Dashboard.jsx", () => ({
  default: (props) => {
    dashboardSpy(props);
    return (
      <section data-testid="dashboard-page">
        <button onClick={() => props.onSelectCourse(2)}>Open course</button>
      </section>
    );
  },
}));

vi.mock("./pages/Calendar.jsx", () => ({
  default: (props) => {
    calendarSpy(props);
    return <section data-testid="calendar-page">{props.calendarComponent}</section>;
  },
}));

vi.mock("./pages/Inbox.jsx", () => ({
  default: () => <section data-testid="inbox-page">Inbox page</section>,
}));

vi.mock("./pages/Preferences.jsx", () => ({
  default: () => <section data-testid="preferences-page">Preferences page</section>,
}));

vi.mock("./pages/Profile.jsx", () => ({
  default: () => <section data-testid="profile-page">Profile page</section>,
}));

vi.mock("./pages/Course.jsx", () => ({
  default: (props) => {
    courseSpy(props);
    return <section data-testid="course-page">{props.course?.name ?? "Missing course"}</section>;
  },
}));

vi.mock("./pages/Classes.jsx", () => ({
  default: () => <section data-testid="classes-page">Classes page</section>,
}));

// Return real course data for /courses, and a 404 for preferences.
// This keeps the app routes testable without needing a live backend.
function mockAppFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (String(url).includes("/courses")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(courses),
        });
      }

      return Promise.resolve({ ok: false, status: 404 });
    })
  );
}

mockAppFetch();

function renderApp(initialEntries) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAppFetch();
  });

  it("redirects the root path to the dashboard and passes header props", async () => {
    renderApp(["/"]);

    expect(await screen.findByTestId("dashboard-page")).toBeInTheDocument();

    const headerProps = headerSpy.mock.lastCall[0];

    // FIX: studentName now comes from the mocked auth user (Ethan Brooks)
    expect(headerProps.studentName).toBe("Ethan Brooks");
    expect(headerProps.semester).toBe("Spring 2026");
    expect(headerProps.routes.map((route) => route.to)).toEqual([
      "/dashboard",
      "/classes",
      "/calendar",
      "/preferences",
      "/inbox",
      "/profile",
    ]);
  });

  it("navigates from the dashboard to the selected course route", async () => {
    renderApp(["/dashboard"]);

    fireEvent.click(await screen.findByRole("button", { name: "Open course" }));

    expect(await screen.findByTestId("course-page")).toHaveTextContent(courses[1].name);

    const courseProps = courseSpy.mock.lastCall[0];
    expect(courseProps.course.id).toBe(2);
    expect(courseProps.todos).toEqual(todos);
  });

  it("passes the shared mini calendar into the calendar page route", async () => {
    renderApp(["/calendar"]);

    expect(await screen.findByTestId("calendar-page")).toBeInTheDocument();
    expect(screen.getByTestId("mini-calendar")).toBeInTheDocument();

    const calendarProps = calendarSpy.mock.lastCall[0];
    expect(calendarProps.todos).toEqual(todos);
  });

  it("renders the not found page for unknown routes", async () => {
    renderApp(["/missing"]);

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(
      screen.getByText("Use the navigation above to return to the dashboard.")
    ).toBeInTheDocument();
  });
});
