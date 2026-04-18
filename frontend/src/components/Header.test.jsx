// These imports let us render the component, click buttons,
// and look for things on the screen.
import { fireEvent, render, screen } from "@testing-library/react";

// These are the basic Vitest testing tools.
import { describe, expect, it, vi } from "vitest";

// MemoryRouter gives us fake routing for tests.
// Route and Routes let us define simple test routes.
// useLocation lets us read the current path.
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";


// This is the real Header component we are testing.
import Header from "./Header.jsx";

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => ({
    user: { id: 4, firstName: "Justin", lastName: "Jiang" },
    logout: vi.fn(),
  }),
}));

// This route list matches the kind of data Header expects from App.
// Some routes are visible in the center nav,
// and some are hidden because they are accessed with icon buttons instead.
const routes = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
  { to: "/profile", label: "Profile", icon: "👤", showInNav: false },
];

// This tiny helper component shows the current URL path on the screen.
// We use it to confirm that clicking Header buttons changes the route.
function LocationDisplay() {
  const location = useLocation();

  return <div data-testid="location">{location.pathname}</div>;
}

// This helper renders Header inside a MemoryRouter.
// It also adds a simple catch-all route that shows the current location.
function renderHeader(initialEntries) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Header studentName="Justin Jiang" semester="Spring 2026" routes={routes} />
      <Routes>
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  );
}

// Group all Header tests together.
describe("Header", () => {
  // Test that Header shows the visible nav links
  // and the main header details.
  it("renders the visible navigation links and header details", () => {
    renderHeader(["/dashboard"]);

    // Check the semester, student name, and page title.
    expect(screen.getByText("Spring 2026")).toBeInTheDocument();
    expect(screen.getByText("Justin Jiang")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();

    // These routes should appear in the center nav.
    expect(screen.getByRole("link", { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /classes/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /calendar/i })).toBeInTheDocument();

    // These routes should NOT appear in the center nav,
    // because they are icon-only routes.
    expect(screen.queryByRole("link", { name: /preferences/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /inbox/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /profile/i })).not.toBeInTheDocument();
  });

  // Test that nested URLs still map to the correct page title
  // and active navigation link.
  it("uses the matching route label for nested paths and keeps the nav link active", () => {
    renderHeader(["/calendar/week"]);

    // Even though the path is nested, the title should still say "Calendar".
    expect(screen.getByRole("heading", { name: "Calendar" })).toBeInTheDocument();

    // The Calendar nav link should be marked as active.
    expect(screen.getByRole("link", { name: /calendar/i })).toHaveClass("active");
  });

  // Test the fallback behavior when the current route does not match anything.
  it("falls back to Dashboard when the current path does not match a route", () => {
    renderHeader(["/unknown"]);

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  });

  // Test that the utility icon buttons navigate correctly.
  it("navigates with the utility buttons", () => {
    renderHeader(["/dashboard"]);

    // Click Preferences button and make sure the route changes.
    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/preferences");

    // Click Inbox button and make sure the route changes again.
    fireEvent.click(screen.getByRole("button", { name: "Inbox" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/inbox");

    fireEvent.click(screen.getByRole("button", { name: "Profile" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/profile");
  });
});
