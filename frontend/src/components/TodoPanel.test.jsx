import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import TodoPanel from "./TodoPanel.jsx";

const { mockTodos } = vi.hoisted(() => ({
  mockTodos: [
    {
      id: "quiz4",
      courseId: 1,
      title: "Quiz 4",
      courseCode: "SP26 PHILOS101 (001)",
      points: "10 Points",
      dueAt: "2026-02-25T23:00:00",
      status: "upcoming",
      icon: "🚀",
    },
    {
      id: "weekly-post",
      courseId: 2,
      title: "Weekly Post 7",
      courseCode: "SP26 ENGL (001)",
      points: "5 Points",
      dueAt: "2026-02-27T12:00:00",
      status: "upcoming",
      icon: "💬",
    },
    {
      id: "project-check",
      courseId: 1,
      title: "Project Check-in",
      courseCode: "SP26 CS 2336 (001)",
      points: "20 Points",
      dueAt: "2026-02-24T23:59:00",
      status: "upcoming",
      icon: "📌",
    },
    {
      id: "hw5",
      courseId: 2,
      title: "Homework 5: Integration Practice",
      courseCode: "SP26 MATH 2414 (002)",
      points: "15 Points",
      dueAt: "2026-02-23T17:00:00",
      status: "overdue",
      icon: "✏️",
    },
  ],
}));

vi.mock("../context/AppDataContext.jsx", () => ({
  useAppData: () => ({ todos: mockTodos }),
}));

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderTodoPanel() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/dashboard" element={<TodoPanel />} />
        <Route path="/courses/:id" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("TodoPanel", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.stubGlobal("requestAnimationFrame", (callback) => {
      callback(0);
      return 0;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it(
    "navigates to the matching course page when a todo card is clicked",
    async () => {
      renderTodoPanel();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Open Homework 5: Integration Practice/i,
        }),
      );

      expect(await screen.findByTestId("location")).toHaveTextContent(
        "/courses/2",
      );
    },
  );

  it(
    "dismisses a todo without navigating and keeps it dismissed for the session",
    async () => {
      vi.useFakeTimers();

      const view = renderTodoPanel();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Dismiss Homework 5: Integration Practice/i,
        }),
      );

      act(() => {
        vi.advanceTimersByTime(220);
      });

      expect(
        screen.queryByText("Homework 5: Integration Practice"),
      ).not.toBeInTheDocument();

      expect(
        window.sessionStorage.getItem("dashboard-dismissed-todos"),
      ).toContain("hw5");

      view.unmount();
      renderTodoPanel();

      expect(
        screen.queryByText("Homework 5: Integration Practice"),
      ).not.toBeInTheDocument();
    },
  );
});
