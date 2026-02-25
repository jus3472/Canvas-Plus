# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

# Dev_README

### Sprint_1

---

title: "Canvas Crew Onboarding"
subtitle: "Walking Skeleton (Sprint 1) — Vite + React + Spring Boot + MySQL + Canvas API"
format: gfm

---

## Project Context

We are UW–Madison CS/ECE 506 building a new Canvas UI because the default Canvas dashboard feels antiquated and lacks useful functionality.

**Goal (Sprint 1, due March 2, 2026):** Deliver a working end-to-end increment:

- React (Vite) Dashboard loads in browser
- Dashboard calls our Spring Boot backend via `/api/...`
- Backend authenticates to Canvas API, fetches data, parses JSON, and serves simplified JSON via a custom endpoint
- MySQL is wired for persistence (at least preferences; optionally tokens)

**Tech Stack**

- Frontend: React + Vite + React Router + React Bootstrap
- Backend: Spring Boot (Java 17 recommended)
- Persistence: MySQL (JPA/Hibernate)
- External: Canvas REST API

---

## How to Use This File in a New Chat

Attach this file and say:

> “Please get our project up to speed and guide us through implementing the walking skeleton. Start with Vite proxy + `/api/health`, then implement Canvas auth + `/api/dashboard/courses`, then connect the frontend dashboard to display real courses. Use MySQL for preferences persistence.”

---

## Expected Repo Structure

```
repo/
  frontend/   (Vite React app)
  backend/    (Spring Boot app)
```

---

## Step-by-Step Tasks (Execution Order)

### A) Frontend Dev Setup (Vite)

#### A1. Add Vite proxy (avoid CORS)

**Deliverable:** `frontend/vite.config.js` proxies `/api` to `http://localhost:8080`.

- All frontend calls should use **relative** URLs: `fetch("/api/...")`
- The proxy will route these calls to the backend during development

#### A2. Standardize ports

**Deliverable:** Frontend on **5173**, backend on **8080**.

---

### B) Backend Baseline (Spring Boot)

#### B1. Add Health Endpoint

**Deliverable:** `GET /api/health` returns:

```json
{ "status": "ok" }
```

**Test:** open `http://localhost:8080/api/health`

#### B2. Canvas configuration via environment variables

**Deliverable:** Backend reads:

- `CANVAS_BASE_URL` (e.g., `https://<school>.instructure.com`)
- `CANVAS_TOKEN` (Personal Access Token for Sprint 1)

and starts without crashing.

Add to backend `application.yml`:

- `canvas.base-url: ${CANVAS_BASE_URL}`
- `canvas.token: ${CANVAS_TOKEN}`

---

### C) Canvas Integration (Backend)

#### C1. Implement CanvasClient

**Deliverable:** Backend calls Canvas endpoint with auth:

- `Authorization: Bearer <token>`
- `GET /api/v1/courses?enrollment_state=active&per_page=50`

Return a parsed list of courses (DTOs).

#### C2. Implement Dashboard endpoint

**Deliverable:** `GET /api/dashboard/courses` returns simplified JSON for the UI:

```json
[{ "id": 123, "title": "CS 506", "code": "CS/ECE 506" }]
```

**Notes:**

- Map Canvas response → our stable response contract
- If Canvas fails, return a clean error response (see D1)

---

### D) Error Handling (Backend)

#### D1. Standard error envelope

**Deliverable:** On failure, backend returns:

```json
{ "message": "human readable message", "traceId": "uuid" }
```

Use `@RestControllerAdvice` to keep errors consistent.

---

### E) MySQL Persistence (Minimal but Real)

#### E1. Connect to MySQL (JPA)

**Deliverable:** Backend boots with MySQL connected using env vars:

- `DB_URL`
- `DB_USER`
- `DB_PASS`

#### E2. Preferences persistence API

**Deliverable:** Preferences stored/retrieved from MySQL.

- `GET /api/preferences` returns:

```json
{ "warmTheme": false, "dyslexiaFont": false, "colorBlindMode": false }
```

- `POST /api/preferences` saves the same object and returns the updated result.

**Sprint 1 identity simplification:** Use a hardcoded `userId = "demo"` (replace later with real auth).

---

### F) Frontend Pages (React)

#### F1. Router + Layout + Navbar

**Deliverable:** Routes exist and render:

- `/dashboard`
- `/calendar`
- `/inbox`
- `/preferences`
- `/courses/:courseId`

Navbar links work.

#### F2. Dashboard page (real data)

**Deliverable:** Dashboard calls:

- `GET /api/dashboard/courses`

and renders course cards with:

- loading state
- error state
- course title + code
- link to `/courses/:id`

#### F3. Preferences page (real persistence)

**Deliverable:** Preferences page loads from:

- `GET /api/preferences`

and saves to:

- `POST /api/preferences`

Confirm persistence by refreshing the page.

#### F4. Inbox + Calendar (skeleton)

**Deliverable:** Pages exist with placeholder UI (optionally calling stub endpoints and handling “Not Implemented” gracefully).

---

## Demo Script (Sprint 1)

**Deliverable:** A repeatable demo:

1. Start MySQL
2. Export `CANVAS_BASE_URL` and `CANVAS_TOKEN`
3. Run backend (`localhost:8080`)
4. Run frontend (`localhost:5173`)
5. Open `/dashboard` and show real course data
6. Open `/preferences`, toggle settings, save, refresh to confirm persistence

---

## Definition of Done (Sprint 1)

- Dashboard loads and shows real Canvas courses via backend
- Backend authenticates to Canvas API and parses JSON
- MySQL persistence works (preferences at minimum)
- README includes run steps and demo script
- Basic error handling and loading states included
