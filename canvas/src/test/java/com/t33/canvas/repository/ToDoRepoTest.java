package com.t33.canvas.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import com.t33.canvas.dto.TodoDTO;

/**
 * Repository-level tests for ToDoRepo using an in-memory H2 schema.
 *
 * Verifies the SQL joins, point formatting, ISO timestamp formatting,
 * and overdue/upcoming status derivation.
 */
class ToDoRepoTest {

    private ToDoRepo toDoRepo;
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void setUp() {
        DriverManagerDataSource ds = new DriverManagerDataSource();
        ds.setDriverClassName("org.h2.Driver");
        ds.setUrl("jdbc:h2:mem:todorepo;MODE=MySQL;DB_CLOSE_DELAY=-1");
        ds.setUsername("sa");
        ds.setPassword("");

        jdbcTemplate = new JdbcTemplate(ds);
        toDoRepo = new ToDoRepo(jdbcTemplate);

        jdbcTemplate.execute("DROP TABLE IF EXISTS assignments");
        jdbcTemplate.execute("DROP TABLE IF EXISTS enrollments");
        jdbcTemplate.execute("DROP TABLE IF EXISTS courses");

        jdbcTemplate.execute("""
                CREATE TABLE courses (
                    id INT PRIMARY KEY,
                    name VARCHAR(255),
                    course_code VARCHAR(50)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE enrollments (
                    id INT PRIMARY KEY,
                    user_id INT NOT NULL,
                    course_id INT NOT NULL,
                    role ENUM('student','teacher') NOT NULL
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE assignments (
                    id INT PRIMARY KEY,
                    course_id INT NOT NULL,
                    title VARCHAR(255),
                    points_possible DECIMAL(6,2),
                    due_at TIMESTAMP,
                    is_published BOOLEAN DEFAULT TRUE
                )
                """);

        jdbcTemplate.update("INSERT INTO courses (id, name, course_code) VALUES (1, 'Intro CS', 'CS101')");
        jdbcTemplate.update("INSERT INTO courses (id, name, course_code) VALUES (2, 'Web Dev', 'WEB202')");

        jdbcTemplate.update("INSERT INTO enrollments (id, user_id, course_id, role) VALUES (1, 42, 1, 'student')");
        jdbcTemplate.update("INSERT INTO enrollments (id, user_id, course_id, role) VALUES (2, 42, 2, 'student')");

        jdbcTemplate.update(
                "INSERT INTO assignments (id, course_id, title, points_possible, due_at, is_published) VALUES (?, ?, ?, ?, ?, ?)",
                100, 1, "Overdue Lab", 50, Timestamp.from(Instant.parse("2000-01-01T10:00:00Z")), true);
        jdbcTemplate.update(
                "INSERT INTO assignments (id, course_id, title, points_possible, due_at, is_published) VALUES (?, ?, ?, ?, ?, ?)",
                200, 2, "Future Project", 200, Timestamp.from(Instant.parse("2099-01-01T10:00:00Z")), true);
    }

    @Test
    void getTodos_mapsRowsAndDerivesStatus() {
        List<TodoDTO> todos = toDoRepo.getTodos(42);

        assertEquals(2, todos.size());

        TodoDTO first = todos.get(0);
        assertEquals("100", first.id());
        assertEquals("CS101 — Intro CS", first.courseCode());
        assertEquals("50 Points", first.points());
        assertEquals("overdue", first.status());
        assertTrue(first.dueAt().startsWith("2000-01-01T10:00"));

        TodoDTO second = todos.get(1);
        assertEquals("200", second.id());
        assertEquals("WEB202 — Web Dev", second.courseCode());
        assertEquals("200 Points", second.points());
        assertEquals("upcoming", second.status());
        assertTrue(second.dueAt().startsWith("2099-01-01T10:00"));
    }

    @Test
    void getTodos_excludesUnenrolledCourses() {
        // user 99 not enrolled
        List<TodoDTO> todos = toDoRepo.getTodos(99);
        assertTrue(todos.isEmpty());
    }
}
