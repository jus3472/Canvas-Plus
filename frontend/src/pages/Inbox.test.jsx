/* eslint-env browser */
import { render, waitFor } from "@testing-library/react";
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
});
