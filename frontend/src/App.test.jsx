// These imports give us the tools we need to render components,
// click buttons, and check what appears on the screen.
import { fireEvent, render, screen } from "@testing-library/react";

// These come from Vitest, which is the test runner.
// We use them to group tests, make expectations, and create mocks.
import { beforeEach, describe, expect, it, vi } from "vitest";

// MemoryRouter lets us fake navigation in tests without using the real browser.
import { MemoryRouter } from "react-router-dom";

// We import this mock data because some tests compare the rendered result
// to the real course and todo data used by the app.
import courses from "./data/courses.json";
import todos from "./data/todos.json";

// This is the real App component we are testing.
import App from "./App.jsx";

// These are spy functions.
// A spy is a function that lets us track how something was called.
// We use these to inspect props passed into mocked child components.
const { headerSpy, dashboardSpy, calendarSpy, courseSpy } = vi.hoisted(() => ({
  headerSpy: vi.fn(),
  dashboardSpy: vi.fn(),
  calendarSpy: vi.fn(),
  courseSpy: vi.fn(),
}));

// Mock the Header component.
// Instead of rendering the real Header, this fake version runs.
// It records the props passed into Header, then shows a simple placeholder.
vi.mock("./components/Header.jsx", () => ({
  default: (props) => {
    headerSpy(props);
    return <div data-testid="header-mock">{props.studentName}</div>;
  },
}));

// Mock the MiniCalendar component.
// We only need a simple placeholder here because we are testing App behavior,
// not MiniCalendar behavior.
vi.mock("./components/MiniCalendar.jsx", () => ({
  default: () => <div data-testid="mini-calendar">Mini calendar</div>,
}));

// Mock the Dashboard page.
// This fake dashboard stores the props that App passed in,
// and gives us a button we can click to simulate opening a course.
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

// Mock the Calendar page.
// This lets us check that App passes the shared calendar component correctly.
vi.mock("./pages/Calendar.jsx", () => ({
  default: (props) => {
    calendarSpy(props);
    return <section data-testid="calendar-page">{props.calendarComponent}</section>;
  },
}));

// Mock the Inbox page with a simple placeholder.
vi.mock("./pages/Inbox.jsx", () => ({
  default: () => <section data-testid="inbox-page">Inbox page</section>,
}));

// Mock the Preferences page with a simple placeholder.
vi.mock("./pages/Preferences.jsx", () => ({
  default: () => <section data-testid="preferences-page">Preferences page</section>,
}));

// Mock the Course page.
// This helps us verify that App sends the correct course and todos to the page.
vi.mock("./pages/Course.jsx", () => ({
  default: (props) => {
    courseSpy(props);
    return <section data-testid="course-page">{props.course?.name ?? "Missing course"}</section>;
  },
}));

// Mock the Classes page with a simple placeholder.
vi.mock("./pages/Classes.jsx", () => ({
  default: () => <section data-testid="classes-page">Classes page</section>,
}));

// This helper function renders the App inside a MemoryRouter.
// initialEntries is the starting URL path, like "/dashboard" or "/calendar".
function renderApp(initialEntries) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

function mockAuthenticatedSession() {
  localStorage.setItem(
    "canvas_auth",
    JSON.stringify({
      id: 42,
      token: "test-token",
      firstName: "Justin",
      lastName: "Jiang",
      email: "justin@example.com",
      role: "student",
    })
  );
}

function mockAppFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (url === "http://localhost:8080/courses") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(courses),
        });
      }

      if (String(url).includes("/api/v1/preferences/42")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              darkTheme: false,
              warmTheme: false,
              highContrastUi: false,
              dyslexiaFont: false,
            }),
        });
      }

      return Promise.reject(new Error(`Unexpected fetch URL: ${url}`));
    })
  );
}

// Group all App tests together.
describe("App", () => {
  // Before each test, clear all previous mock data
  // so one test does not affect another.
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockAuthenticatedSession();
    mockAppFetch();
  });

  // Test that visiting "/" sends the user to the dashboard
  // and that Header gets the right props.
  it("redirects the root path to the dashboard and passes header props", async () => {
    renderApp(["/"]);

    // Wait until the dashboard page appears.
    expect(await screen.findByTestId("dashboard-page")).toBeInTheDocument();

    // Read the props that were passed into the mocked Header.
    const headerProps = headerSpy.mock.lastCall[0];

    // Check that App sent the correct values into Header.
    expect(headerProps.studentName).toBe("Justin Jiang");
    expect(headerProps.semester).toBe("Spring 2026");
    expect(headerProps.routes.map((route) => route.to)).toEqual([
      "/dashboard",
      "/classes",
      "/calendar",
      "/preferences",
      "/inbox",
    ]);
  });

  // Test that clicking the dashboard's "Open course" button
  // navigates to the correct course page.
  it("navigates from the dashboard to the selected course route", async () => {
    renderApp(["/dashboard"]);

    // Simulate clicking the button on the mocked Dashboard page.
    fireEvent.click(await screen.findByRole("button", { name: "Open course" }));

    // Check that the course page appears and shows the expected course name.
    expect(await screen.findByTestId("course-page")).toHaveTextContent(courses[1].name);

    // Also check that the Course page received the correct props.
    const courseProps = courseSpy.mock.lastCall[0];
    expect(courseProps.course.id).toBe(2);
  });

  // Test that the Calendar route receives the shared MiniCalendar component
  // and the todo list.
  it("passes the shared mini calendar into the calendar page route", async () => {
    renderApp(["/calendar"]);

    // Check that the Calendar page appears.
    expect(await screen.findByTestId("calendar-page")).toBeInTheDocument();

    // Check that the mocked MiniCalendar is being shown inside it.
    expect(screen.getByTestId("mini-calendar")).toBeInTheDocument();

    // Check that Calendar page got the todo data.
    const calendarProps = calendarSpy.mock.lastCall[0];
    expect(calendarProps.todos).toEqual(todos);
  });

  // Test that an unknown route shows the "Page not found" screen.
  it("renders the not found page for unknown routes", async () => {
    renderApp(["/missing"]);

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(
      screen.getByText("Use the navigation above to return to the dashboard.")
    ).toBeInTheDocument();
  });
});
