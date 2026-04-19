# Specification Document

## Team Name

**Canvas Crew**

---

## Run a build on your machine!

    - docker compose build
    - docker compose up

**Then,** check out [Canvas+](http://localhost:4173/)

## Project Abstract

This project aims to redesign the Canvas user interface to improve usability, accessibility, and student engagement. Enhancements will focus on refining existing features (Inbox, Calendar, and To-Do List) and introducing customizable UI components that allow users to personalize their experience.

The system will be implemented using React (frontend), Spring Boot (backend), and MySQL (database). Academic data will be retrieved dynamically from the Canvas LMS API, while user customization and preference data will be stored locally.

---

## Customer

The primary customer is an undergraduate student at UW–Madison who uses Canvas to manage coursework, deadlines, grades, communication, and exams. The system is designed to improve organization, clarity, and accessibility while reducing cognitive load during busy academic schedules.

---

# Specification

## Technology Stack

```mermaid
flowchart LR

subgraph Frontend
A[React Application]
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

A -->|HTTP Requests| B
B --> C
B -->|REST Calls| D
```

## Database Design

The database stores only UI customization and preference data. Academic records remain in Canvas and are retrieved through API calls.

```mermaid
erDiagram

    User ||--|| DashboardSettings : customizes

    User {
        int user_id PK
        string canvas_user_id
        string email
    }

    DashboardSettings {
        int settings_id PK
        int user_id FK
        string theme
        string layout_config
        boolean notifications_enabled
        datetime last_updated
    }
```

## Sequence Diagram

The following diagram shows the system flow when a student loads their dashboard and retrieves enhanced academic data.

```mermaid
sequenceDiagram

participant Student
participant React
participant SpringBoot
participant CanvasAPI
participant MySQL

Student ->> React: Open Dashboard
React->> SpringBoot: GET /api/dashboard

SpringBoot ->> CanvasAPI: GET /courses
CanvasAPI -->> SpringBoot: Course Data

SpringBoot ->> CanvasAPI: GET /planner/items
CanvasAPI -->> SpringBoot: Task & Exam Data

SpringBoot ->> CanvasAPI: GET /assignments
CanvasAPI -->> SpringBoot: Assignment & Grade Data

SpringBoot ->> MySQL: Retrieve User Preferences
MySQL -->> SpringBoot: Layout & Theme Settings

SpringBoot -->> React: Aggregated Dashboard JSON
React-->> Student: Render Custom Dashboard
```

---

## Standards & Conventions

See:

[Style Guide & Conventions](STYLE.md)
