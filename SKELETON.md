## Frontend

We will be using React (Vite) to develop a UI to improve the user experience from the student perspective. This manifests in multiple features:

- **Dashboard (Homepage):** A centralized homepage that surfaces upcoming deadlines, recent grades, announcements, and exam dates so students don't have to navigate multiple Canvas pages.
- **Assignments Checklist:** A consolidated, filterable list of all upcoming and overdue assignments across all enrolled courses, with due dates, point values, and submission status.
- **Improved Calendar:** A richer calendar view that displays assignments, exams, and deadlines visually, with a mini calendar strip and a day-level agenda view.
- **Grade Viewer:** A per-course grade breakdown showing assignment scores, grader comments, and overall course completion in one place.
- **Exam Layout:** A dedicated view for upcoming exams and their dates, separate from the general assignment list so high-stakes deadlines are never buried.
- **Improved Inbox:** A redesigned inbox with conversation threading, course filtering, read/unread status, and an easier compose flow.
- **Customization & Accessibility:** Customizable accent color, dark mode, warm theme, high contrast UI, and a dyslexia-friendly font — all saved to the user's profile and applied across sessions and devices. Color blindness accessibility support is also planned.
- **Social / Friends System:** A social layer for the classroom context — find classmates in shared courses, send friend requests, and communicate more easily with other students.
## Backend

We will proxy the Canvas LMS API using Java (Spring Boot). The backend handles all communication with Canvas so the frontend never calls Canvas directly. Authentication is JWT-based — users register and log in through our backend, which issues tokens used to authorize all subsequent requests.

## Database

We will use MySQL for the database. It stores:

- **Users** — account credentials and profile information
- **User preferences** — customization settings (accent color, dark mode, warm theme, high contrast, dyslexia font) and class priority settings, scoped per user and persisted across sessions and devices
- **Academic data** — courses, enrollments, assignments, submissions, and conversations, seeded from Canvas and used to serve the dashboard, grades, inbox, and to-do features without hitting Canvas on every request
