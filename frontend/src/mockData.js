export const courses = [
  {
    id: 1,
    name: "CS 2336 — Computer Science II",
    professor: "Dr. Nguyen",
    semester: "Spring 2026",
    gpa: 3.7,
    completion: 0.62,
  },
  {
    id: 2,
    name: "MATH 2414 — Calculus II",
    professor: "Prof. Patel",
    semester: "Spring 2026",
    gpa: 3.2,
    completion: 0.48,
  },
  {
    id: 3,
    name: "HIST 1302 — U.S. History",
    professor: "Dr. Alvarez",
    semester: "Spring 2026",
    gpa: 3.9,
    completion: 0.71,
  },
];

export const todos = [
  {
    id: "a1",
    courseId: 1,
    title: "Project Check-in",
    dueAt: "2026-02-24T23:59:00",
    status: "upcoming", // upcoming | overdue | submitted
  },
  {
    id: "a2",
    courseId: 2,
    title: "Homework 5: Integration Practice",
    dueAt: "2026-02-23T17:00:00",
    status: "overdue",
  },
  {
    id: "a3",
    courseId: 3,
    title: "Reading Response (Chapter 12)",
    dueAt: "2026-02-26T10:00:00",
    status: "upcoming",
  },
  {
    id: "a4",
    courseId: 1,
    title: "Quiz 2",
    dueAt: "2026-02-28T20:00:00",
    status: "upcoming",
  },
];