package com.t33.canvas.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.Timestamp;
import java.time.Instant;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.t33.canvas.controller.ToDoController;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.UserRepo;
import com.t33.canvas.service.ToDoService;

/**
 * Integration test: controller → service → repo → H2 database.
 *
 * Seeds a tiny schema for courses, enrollments, assignments and users,
 * then exercises the /api/v1/todos endpoint end-to-end.
 */
@SpringBootTest
@TestPropertySource(locations = "classpath:application-test.properties")
class ToDoControllerTest {

    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private ToDoService toDoService;

    @BeforeEach
    void setUpSchema() {
        mockMvc = MockMvcBuilders.standaloneSetup(new ToDoController(toDoService)).build();

        jdbcTemplate.execute("DROP TABLE IF EXISTS assignments CASCADE");
        jdbcTemplate.execute("DROP TABLE IF EXISTS enrollments CASCADE");
        jdbcTemplate.execute("DROP TABLE IF EXISTS courses CASCADE");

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
                    role VARCHAR(10) NOT NULL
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

        // Ensure user exists for resolver and capture generated id
        Integer userId = userRepo.findByEmail("ethan.brooks@canvas.com")
                .map(User::getId)
                .orElseGet(() -> userRepo.save(User.builder()
                        .firstName("Ethan")
                        .lastName("Brooks")
                        .email("ethan.brooks@canvas.com")
                        .password("pw")
                        .role(Role.student)
                        .build()).getId());

        jdbcTemplate.update("INSERT INTO enrollments (id, user_id, course_id, role) VALUES (1, ?, 1, 'student')", userId);
        jdbcTemplate.update(
                "INSERT INTO assignments (id, course_id, title, points_possible, due_at, is_published) VALUES (?, ?, ?, ?, ?, ?)",
                501, 1, "Integration Lab", 75, Timestamp.from(Instant.parse("2099-02-01T12:00:00Z")), true);
    }

    @Test
    void getTodos_returnsListFromDatabase() throws Exception {
        mockMvc.perform(get("/api/v1/todos")
                        .header("X-Demo-User", "ethan.brooks@canvas.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("501"))
                .andExpect(jsonPath("$[0].title").value("Integration Lab"))
                .andExpect(jsonPath("$[0].courseCode").value("CS101 — Intro CS"))
                .andExpect(jsonPath("$[0].points").value("75 Points"))
                .andExpect(jsonPath("$[0].status").value("upcoming"));
    }
}
