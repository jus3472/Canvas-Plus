// This setup file runs before the frontend tests.
// It adds helpful DOM matchers like "toBeInTheDocument"
// so the tests read more like plain English.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Clear the rendered DOM after every test.
// This keeps one test from leaking elements into the next one.
afterEach(() => {
  cleanup();
});
