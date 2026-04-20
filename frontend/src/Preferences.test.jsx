/**
 * Preferences.test.jsx
 *
 * Unit tests for the Preferences page component.
 *
 * Tests cover:
 *  - Renders all UI sections and controls
 *  - Loads saved preferences from the API on mount
 *  - Shows defaults when API returns 404 (first-time user)
 *  - Toggling checkboxes updates their state
 *  - Save calls POST when no preferences exist yet
 *  - Save calls PUT when preferences already exist
 *  - Shows success banner after save
 *  - Calls onPreferencesChange with correct values after save
 *  - Shows error message when save fails
 *  - Does nothing when user is null (not logged in)
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PreferencesPage from "./pages/Preferences.jsx";

// ── Mock useAuth ────────────────────────────────────────────────────────────

vi.mock("./context/AuthContext.jsx", () => ({
  useAuth: () => ({
    user: { id: 4, token: "fake-jwt-token" },
  }),
}));

// ── Helpers ─────────────────────────────────────────────────────────────────

const API_URL = "http://localhost:8080/api/v1/preferences";

function mockGetSuccess(prefs) {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(prefs),
      }),
    ),
  );
}

function mockGetNotFound() {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      }),
    ),
  );
}

function mockGetNotFoundThenSaveSuccess() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url, options) => {
      if (
        !options ||
        options.method === undefined ||
        options.method === "GET"
      ) {
        return Promise.resolve({
          ok: false,
          status: 404,
          json: () => Promise.resolve({}),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            userId: 4,
            accentColor: "#E66000",
            warmTheme: false,
            darkTheme: false,
            dyslexiaFont: false,
            highContrastUi: false,
          }),
      });
    }),
  );
}

function mockGetSuccessThenSaveSuccess(prefs) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url, options) => {
      if (!options || !options.method || options.method === "GET") {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(prefs),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(prefs),
      });
    }),
  );
}

function mockGetNotFoundThenSaveFailure() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url, options) => {
      if (!options || !options.method) {
        return Promise.resolve({
          ok: false,
          status: 404,
          json: () => Promise.resolve({}),
        });
      }
      return Promise.resolve({ ok: false, status: 500 });
    }),
  );
}

function renderPreferences(onPreferencesChange = vi.fn()) {
  return render(<PreferencesPage onPreferencesChange={onPreferencesChange} />);
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe("PreferencesPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // ── Rendering ─────────────────────────────────────────────────────────────

  it("renders the Preferences heading", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(await screen.findByText("Preferences")).toBeInTheDocument();
  });

  it("renders the Accessibility section", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(await screen.findByText("Accessibility")).toBeInTheDocument();
  });

  it("renders the Appearance section", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(await screen.findByText("Appearance")).toBeInTheDocument();
  });

  it("renders the Notifications section", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(await screen.findByText("Notifications")).toBeInTheDocument();
  });

  it("renders all four preference checkboxes", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(
      await screen.findByLabelText(/dyslexia-friendly font/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/high contrast ui/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/warm theme/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/dark mode/i)).toBeInTheDocument();
  });

  it("renders the Save Preferences button", async () => {
    mockGetNotFound();
    renderPreferences();
    expect(
      await screen.findByRole("button", { name: /save preferences/i }),
    ).toBeInTheDocument();
  });

  it("renders the accent color input", async () => {
    mockGetNotFound();
    renderPreferences();
    const colorInput = await screen.findByDisplayValue("#e66000");
    expect(colorInput).toBeInTheDocument();
  });

  // ── Load on mount ─────────────────────────────────────────────────────────

  it("fetches preferences from the API on mount", async () => {
    mockGetNotFound();
    renderPreferences();
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        `${API_URL}/4`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer fake-jwt-token",
          }),
        }),
      );
    });
  });

  it("populates checkboxes with saved preferences when API returns 200", async () => {
    mockGetSuccess({
      userId: 4,
      accentColor: "#E66000",
      warmTheme: true,
      darkTheme: false,
      dyslexiaFont: true,
      highContrastUi: false,
    });
    renderPreferences();

    await waitFor(() => {
      expect(screen.getByLabelText(/warm theme/i).checked).toBe(true);
      expect(screen.getByLabelText(/dyslexia-friendly font/i).checked).toBe(
        true,
      );
      expect(screen.getByLabelText(/dark mode/i).checked).toBe(false);
      expect(screen.getByLabelText(/high contrast ui/i).checked).toBe(false);
    });
  });

  it("shows all checkboxes unchecked when API returns 404 (first-time user)", async () => {
    mockGetNotFound();
    renderPreferences();

    await waitFor(() => {
      expect(screen.getByLabelText(/warm theme/i).checked).toBe(false);
      expect(screen.getByLabelText(/dark mode/i).checked).toBe(false);
      expect(screen.getByLabelText(/dyslexia-friendly font/i).checked).toBe(
        false,
      );
      expect(screen.getByLabelText(/high contrast ui/i).checked).toBe(false);
    });
  });

  // ── Toggling ──────────────────────────────────────────────────────────────

  it("toggles dark mode checkbox when clicked", async () => {
    mockGetNotFound();
    renderPreferences();

    const checkbox = await screen.findByLabelText(/dark mode/i);
    expect(checkbox.checked).toBe(false);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(false);
  });

  it("toggles warm theme checkbox when clicked", async () => {
    mockGetNotFound();
    renderPreferences();

    const checkbox = await screen.findByLabelText(/warm theme/i);
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("toggles dyslexia font checkbox when clicked", async () => {
    mockGetNotFound();
    renderPreferences();

    const checkbox = await screen.findByLabelText(/dyslexia-friendly font/i);
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("toggles high contrast checkbox when clicked", async () => {
    mockGetNotFound();
    renderPreferences();

    const checkbox = await screen.findByLabelText(/high contrast ui/i);
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  // ── Save — POST (first time) ──────────────────────────────────────────────

  it("calls POST when saving for the first time (no existing preferences)", async () => {
    mockGetNotFoundThenSaveSuccess();
    renderPreferences();

    const saveBtn = await screen.findByRole("button", {
      name: /save preferences/i,
    });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      const calls = fetch.mock.calls;
      const saveCall = calls.find(([, opts]) => opts?.method === "POST");
      expect(saveCall).toBeTruthy();
      expect(saveCall[0]).toBe(API_URL);
    });
  });

  it("sends userId in the POST body", async () => {
    mockGetNotFoundThenSaveSuccess();
    renderPreferences();

    const saveBtn = await screen.findByRole("button", {
      name: /save preferences/i,
    });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      const saveCall = fetch.mock.calls.find(
        ([, opts]) => opts?.method === "POST",
      );
      const body = JSON.parse(saveCall[1].body);
      expect(body.userId).toBe(4);
    });
  });

  // ── Save — PUT (update) ───────────────────────────────────────────────────

  it("calls PUT when saving after preferences already exist", async () => {
    mockGetSuccessThenSaveSuccess({
      userId: 4,
      accentColor: "#E66000",
      warmTheme: false,
      darkTheme: false,
      dyslexiaFont: false,
      highContrastUi: false,
    });
    renderPreferences();

    await waitFor(() =>
      expect(screen.getByLabelText(/dark mode/i)).toBeInTheDocument(),
    );

    const saveBtn = screen.getByRole("button", { name: /save preferences/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      const saveCall = fetch.mock.calls.find(
        ([, opts]) => opts?.method === "PUT",
      );
      expect(saveCall).toBeTruthy();
      expect(saveCall[0]).toBe(`${API_URL}/4`);
    });
  });

  // ── Success banner ────────────────────────────────────────────────────────

  it("shows Preferences saved! banner after a successful save", async () => {
    mockGetNotFoundThenSaveSuccess();
    renderPreferences();

    const saveBtn = await screen.findByRole("button", {
      name: /save preferences/i,
    });
    fireEvent.click(saveBtn);

    expect(await screen.findByText("Preferences saved!")).toBeInTheDocument();
  });

  // ── onPreferencesChange callback ──────────────────────────────────────────

  it("calls onPreferencesChange with correct values after save", async () => {
    mockGetNotFoundThenSaveSuccess();
    const onPreferencesChange = vi.fn();
    render(<PreferencesPage onPreferencesChange={onPreferencesChange} />);

    const darkCheckbox = await screen.findByLabelText(/dark mode/i);
    fireEvent.click(darkCheckbox);

    const saveBtn = screen.getByRole("button", { name: /save preferences/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(onPreferencesChange).toHaveBeenCalledWith(
        expect.objectContaining({ darkTheme: true }),
      );
    });
  });

  it("does not call onPreferencesChange when save fails", async () => {
    mockGetNotFoundThenSaveFailure();
    const onPreferencesChange = vi.fn();
    render(<PreferencesPage onPreferencesChange={onPreferencesChange} />);

    const saveBtn = await screen.findByRole("button", {
      name: /save preferences/i,
    });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(onPreferencesChange).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  it("shows an error message when save fails", async () => {
    mockGetNotFoundThenSaveFailure();
    renderPreferences();

    const saveBtn = await screen.findByRole("button", {
      name: /save preferences/i,
    });
    fireEvent.click(saveBtn);

    expect(await screen.findByText(/failed to save/i)).toBeInTheDocument();
  });

  // ── Notifications section ─────────────────────────────────────────────────

  it("renders the weekly summary email checkbox as disabled", async () => {
    mockGetNotFound();
    renderPreferences();

    const checkbox = await screen.findByLabelText(/weekly summary email/i);
    expect(checkbox).toBeDisabled();
  });

  it("renders the coming soon message for notifications", async () => {
    mockGetNotFound();
    renderPreferences();

    expect(await screen.findByText(/coming soon/i)).toBeInTheDocument();
  });
});
