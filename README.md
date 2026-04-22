# Canvas+ — Specification Document

## Team Name

**Canvas Crew**

---

## Check out [CANVAS+](http://cs506x33.cs.wisc.edu)

Make sure your machine is on the [UW network](https://kb.wisc.edu/ns/90370)!

### Running in development (without Docker)

**Prerequisites:** MySQL running and accessible, SSH tunnel if using the course server DB.

**1. Start the SSH tunnel** (if your MySQL is on the course server):

```bash
ssh <your-username>@cs506x33@cs.wisc.edu
```

**2. Start the backend:**

```bash
cd canvas
./gradlew bootRun
```

Backend runs at `http://localhost:8080`

**3. Start the frontend:**

```bash
cd frontend
npm install              # first time only
npm run dev
```

Frontend runs at `http://localhost:5173`

**Test accounts** (password: `password`):

| Email                      | Role    |
| -------------------------- | ------- |
| `ethan.brooks@canvas.com`  | student |
| `maya.patel@canvas.com`    | student |
| `james.hartley@canvas.com` | teacher |
| `alice.morgan@canvas.com`  | admin   |

Or register a new account at `/register`.

---

## Project Abstract

This project redesigns the Canvas user interface to improve usability, accessibility, and student engagement. Enhancements focus on refining existing features (Inbox, Calendar, To-Do List) and introducing customizable UI components that allow users to personalize their experience.

The system is implemented using React + Vite (frontend), Spring Boot (backend), and MySQL (database). Academic data is retrieved dynamically from the Canvas LMS API, while user authentication and preference data are stored in MySQL.

---

## Customer

The primary customer is an undergraduate student at UW–Madison who uses Canvas to manage coursework, deadlines, grades, communication, and exams. The system is designed to improve organization, clarity, and accessibility while reducing cognitive load during busy academic schedules.

---

## Current Feature Status

### Authentication

- JWT-based login and registration (`/login`, `/register`)
- Protected routes — unauthenticated users are redirected to login
- Session persists across page refreshes via localStorage

### User Preferences (fully persistent)

- Preferences saved per user account in MySQL
- Applied immediately on login across any device or browser
- Available settings:
  - **Dark mode** — dark color scheme
  - **Warm theme** — amber-tinted color palette
  - **High contrast UI** — increased border and text contrast
  - **Dyslexia-friendly font** — OpenDyslexic font stack
  - **Accent color** — custom hex color applied across nav, buttons, progress bars, and interactive elements

### Dashboard

- Loads real course data from Canvas API via backend
- Course cards with progress indicators
- To-do list and exam panels

### Inbox

- Conversation list and message threading
- Filter by course and read/unread status
- Compose new messages

### Calendar

- Mini calendar with assignment due date indicators
- Agenda view for selected day

### Classes

- Per-course grade and assignment overview

---

## Technology Stack

```mermaid
flowchart LR

subgraph Frontend
  A[React + Vite]
end

subgraph Backend
  B[Spring Boot]
end

subgraph Database
  C[(MySQL)]
end

subgraph External
  D[Canvas LMS API]
end

A -->|HTTP + JWT| B
B --> C
B -->|REST Calls| D
```

---

## Database Design

```mermaid
erDiagram

    users ||--|| user_preferences : has
    users ||--o{ enrollments : enrolled_in
    courses ||--o{ enrollments : contains
    courses ||--o{ assignments : has
    assignments ||--o{ submissions : receives
    users ||--o{ submissions : submits
    courses ||--o{ discussions : has
    conversations ||--o{ messages : contains
    users ||--o{ conversation_participants : participates_in

    users {
        int id PK
        string first_name
        string last_name
        string email
        string password_hash
        enum role
    }

    user_preferences {
        int id PK
        int user_id FK
        string accent_color
        boolean warm_theme
        boolean dark_theme
        boolean dyslexia_font
        boolean high_contrast_ui
    }

    courses {
        int id PK
        string name
        string course_code
        string semester
        enum status
    }
```

---

## Sequence Diagram — Dashboard Load

```mermaid
sequenceDiagram

participant Student
participant React
participant SpringBoot
participant CanvasAPI
participant MySQL

Student ->> React: Open Dashboard
React ->> SpringBoot: GET /courses (JWT)

SpringBoot ->> CanvasAPI: GET /api/v1/courses
CanvasAPI -->> SpringBoot: Course Data

SpringBoot -->> React: Course JSON

React ->> SpringBoot: GET /api/v1/preferences/{userId} (JWT)
SpringBoot ->> MySQL: SELECT user_preferences WHERE user_id = ?
MySQL -->> SpringBoot: Saved preferences
SpringBoot -->> React: Preferences JSON

React -->> Student: Render dashboard with saved theme + live courses
```

---

## Sequence Diagram — Save Preferences

```mermaid
sequenceDiagram

participant Student
participant React
participant SpringBoot
participant MySQL

Student ->> React: Toggle dark mode, click Save
React ->> SpringBoot: POST /api/v1/preferences (JWT, first time)
React ->> SpringBoot: PUT /api/v1/preferences/{userId} (JWT, subsequent)
SpringBoot ->> MySQL: INSERT or UPDATE user_preferences
MySQL -->> SpringBoot: Saved row
SpringBoot -->> React: Updated PreferencesDTO
React -->> Student: Theme applies instantly, no page reload
```

---

## API Endpoints

| Method | Path                           | Description               | Auth   |
| ------ | ------------------------------ | ------------------------- | ------ |
| POST   | `/api/v1/auth/register`        | Register new user         | Public |
| POST   | `/api/v1/auth/login`           | Login, returns JWT        | Public |
| GET    | `/api/v1/preferences/{userId}` | Get saved preferences     | JWT    |
| POST   | `/api/v1/preferences`          | Create preferences        | JWT    |
| PUT    | `/api/v1/preferences/{userId}` | Update preferences        | JWT    |
| DELETE | `/api/v1/preferences/{userId}` | Reset preferences         | JWT    |
| GET    | `/courses`                     | Get user's Canvas courses | JWT    |
| GET    | `/api/v1/inbox`                | Get inbox messages        | JWT    |

---

## Test Coverage

### Backend (JUnit + Mockito)

- `PreferencesServiceTest` — 8 tests covering all CRUD operations and 404 cases
- `PreferencesControllerTest` — 9 integration tests covering HTTP status codes
- `AuthenticationServiceTest` — 5 tests covering register/login flows

### Frontend (Vitest + React Testing Library)

- `Preferences.test.jsx` — 23 tests covering render, load, toggle, save, and error states
- `AppTheme.test.jsx` — 8 tests covering theme class application from preferences
- `App.test.jsx` — 4 tests covering routing and navigation
- `Header.test.jsx` — 4 tests covering nav links and utility buttons
  Run backend tests: `./gradlew test`

Run frontend tests: `npm run test -- --run`

---

## Standards & Conventions

See:

[Style Guide & Conventions](STYLE.md)
