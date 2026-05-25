/* global global */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider } from "../context/AuthContext.jsx";
import InboxPage from "./Inbox.jsx";

const originalFetch = global.fetch;

describe("InboxPage", () => {
  beforeEach(() => {
    localStorage.setItem(
      "canvas_auth",
      JSON.stringify({
        token: "test-token",
        firstName: "Jordan",
        lastName: "Kim",
        email: "jordan.kim@canvas.com",
        role: "student",
      }),
    );

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    global.fetch = originalFetch;
  });

  it("requests inbox data for the logged-in user", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <InboxPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/v1/inbox", {
        headers: {
          Authorization: "Bearer test-token",
          "X-Demo-User": "jordan.kim@canvas.com",
        },
      });
    });
  });

  it("lets the default selected message be deleted without an extra click", async () => {
    global.fetch = vi.fn((url) => {
      if (url === "/api/v1/inbox") {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: "message-1",
              course: "CS 506",
              mailbox: "inbox",
              sender: "Teacher",
              subject: "Project update",
              timestamp: "2026-05-24T10:00:00.000Z",
              read: false,
            },
          ],
        });
      }

      if (url === "/api/v1/messages/message-1") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: "message-1",
            course: "CS 506",
            mailbox: "inbox",
            sender: "Teacher",
            subject: "Project update",
            timestamp: "2026-05-24T10:00:00.000Z",
            participants: ["Teacher", "Jordan Kim"],
            body: "Please check the latest spec.",
          }),
        });
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <InboxPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Project update" });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByText("Project update")).not.toBeInTheDocument();
    });
  });
});
