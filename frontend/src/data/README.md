# Mock Data

This directory centralizes all mock data used by the frontend while the backend endpoints are still being wired up. Storing the fixtures in one place keeps components in sync and makes it easy to swap them out for live API responses later.

- `courses.json` – sample course list for dashboard and course detail pages.
- `todos.json` – assignments / to‑do items used across dashboard and calendar views.
- `feedback.json` – recent feedback items for the dashboard panel.
- `inboxThreads.json` – placeholder inbox threads for the inbox page.

Usage: import the JSON you need, e.g. `import courses from "../data/courses.json";`. Once backend data is available, replace these imports with API calls without touching individual components.
