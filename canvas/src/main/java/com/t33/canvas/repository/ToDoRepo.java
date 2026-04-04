package com.t33.canvas.repository;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.t33.canvas.dto.TodoDTO;

/**
 * Database-backed repository for to-do items.
 *
 * Builds each to-do from the assignments a student is enrolled in,
 * using due dates to derive \"upcoming\" vs. \"overdue\" status.
 */
@Repository
@Transactional(readOnly = true)
public class ToDoRepo {

    private static final String TODOS_SQL = """
            SELECT
                a.id,
                a.course_id,
                a.title,
                c.course_code,
                c.name AS course_name,
                a.points_possible,
                a.due_at
            FROM assignments a
            JOIN courses c ON c.id = a.course_id
            JOIN enrollments e ON e.course_id = a.course_id
            WHERE e.user_id = ? AND e.role = 'student' AND a.is_published = TRUE
            ORDER BY a.due_at ASC, a.id ASC
            """;

    private final JdbcTemplate jdbcTemplate;

    public ToDoRepo(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<TodoDTO> getTodos(int userId) {
        return jdbcTemplate.query(TODOS_SQL, (rs, rowNum) -> mapRow(rs), userId);
    }

    private TodoDTO mapRow(ResultSet rs) throws SQLException {
        Timestamp dueAt = rs.getTimestamp("due_at");
        return new TodoDTO(
                String.valueOf(rs.getLong("id")),
                rs.getLong("course_id"),
                rs.getString("title"),
                formatCourseLabel(rs.getString("course_code"), rs.getString("course_name")),
                formatPoints(rs.getBigDecimal("points_possible")),
                toIso(dueAt),
                deriveStatus(dueAt));
    }

    private String formatCourseLabel(String courseCode, String courseName) {
        boolean hasCode = courseCode != null && !courseCode.isBlank();
        boolean hasName = courseName != null && !courseName.isBlank();

        if (hasCode && hasName) {
            return courseCode + " — " + courseName;
        }
        if (hasCode) {
            return courseCode;
        }
        if (hasName) {
            return courseName;
        }
        return "Course";
    }

    private String formatPoints(BigDecimal points) {
        if (points == null) {
            return "";
        }
        BigDecimal cleaned = points.stripTrailingZeros();
        return cleaned.toPlainString() + " Points";
    }

    private String toIso(Timestamp timestamp) {
        return timestamp == null ? "" : timestamp.toLocalDateTime().toString();
    }

    private String deriveStatus(Timestamp dueAt) {
        if (dueAt == null) {
            return "upcoming";
        }
        return dueAt.toInstant().isBefore(Instant.now()) ? "overdue" : "upcoming";
    }
}
