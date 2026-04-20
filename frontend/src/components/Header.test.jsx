import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Header from "./Header.jsx";

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => ({
    user: { id: 4, firstName: "Justin", lastName: "Jiang" },
    logout: vi.fn(),
  }),
}));

const routes = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", showInNav: true },
  { to: "/classes", label: "Classes", icon: "📚", showInNav: true },
  { to: "/calendar", label: "Calendar", icon: "🗓️", showInNav: true },
  { to: "/preferences", label: "Preferences", icon: "⚙️", showInNav: false },
  { to: "/inbox", label: "Inbox", icon: "💬", showInNav: false },
  { to: "/profile", label: "Profile", icon: "👤", showInNav: false },
];

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderHeader(initialEntries) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Header
        studentName="Justin Jiang"
        semester="Spring 2026"
        routes={routes}
      />
      <Routes>
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Header", () => {
  it("renders the visible navigation links and header details", () => {
    renderHeader(["/dashboard"]);

    expect(screen.getByText("Spring 2026")).toBeInTheDocument();
    expect(screen.getByText("Justin Jiang")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Dashboard" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /classes/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /calendar/i })).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /preferences/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /inbox/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /profile/i }),
    ).not.toBeInTheDocument();
  });

  it("uses the matching route label for nested paths and keeps the nav link active", () => {
    renderHeader(["/calendar/week"]);

    expect(
      screen.getByRole("heading", { name: "Calendar" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /calendar/i })).toHaveClass(
      "active",
    );
  });

  it("falls back to Dashboard when the current path does not match a route", () => {
    renderHeader(["/unknown"]);

    expect(
      screen.getByRole("heading", { name: "Dashboard" }),
    ).toBeInTheDocument();
  });

  it("navigates with the utility buttons", () => {
    renderHeader(["/dashboard"]);

    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/preferences");

    fireEvent.click(screen.getByRole("button", { name: "Inbox" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/inbox");

    fireEvent.click(screen.getByRole("button", { name: "Profile" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/profile");
  });
});
