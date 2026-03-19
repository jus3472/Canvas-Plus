package com.t33.canvas.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;

/**
 * Database-backed inbox queries.
 *
 * The inbox UI is message-based, so this repository returns one DTO per
 * message while still using conversation membership to scope access.
 */
@Repository
@Transactional(readOnly = true)
public class InboxRepo {

    private static final String HEADER_SQL = """
            SELECT
                m.id AS message_id,
                m.conversation_id,
                c.course_code,
                c.name AS course_name,
                CASE WHEN m.sender_id = ? THEN 'sent' ELSE 'inbox' END AS mailbox,
                CONCAT(sender.first_name, ' ', sender.last_name) AS sender_name,
                conv.subject,
                m.sent_at,
                CASE WHEN m.sender_id = ? THEN TRUE ELSE cp.is_read END AS is_read
            FROM messages m
            JOIN conversations conv ON conv.id = m.conversation_id
            JOIN conversation_participants cp
              ON cp.conversation_id = conv.id
             AND cp.user_id = ?
            JOIN users sender ON sender.id = m.sender_id
            LEFT JOIN courses c ON c.id = conv.course_id
            ORDER BY m.sent_at DESC, m.id DESC
            """;

    private static final String DETAIL_SQL = """
            SELECT
                m.id AS message_id,
                m.conversation_id,
                c.course_code,
                c.name AS course_name,
                CASE WHEN m.sender_id = ? THEN 'sent' ELSE 'inbox' END AS mailbox,
                CONCAT(sender.first_name, ' ', sender.last_name) AS sender_name,
                conv.subject,
                m.sent_at,
                CASE WHEN m.sender_id = ? THEN TRUE ELSE cp.is_read END AS is_read,
                m.body
            FROM messages m
            JOIN conversations conv ON conv.id = m.conversation_id
            JOIN conversation_participants cp
              ON cp.conversation_id = conv.id
             AND cp.user_id = ?
            JOIN users sender ON sender.id = m.sender_id
            LEFT JOIN courses c ON c.id = conv.course_id
            WHERE m.id = ?
            """;

    private static final String PARTICIPANTS_SQL = """
            SELECT CONCAT(u.first_name, ' ', u.last_name) AS participant_name
            FROM conversation_participants cp
            JOIN users u ON u.id = cp.user_id
            WHERE cp.conversation_id = ?
            ORDER BY u.first_name, u.last_name
            """;

    private final JdbcTemplate jdbcTemplate;

    public InboxRepo(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<InboxMessageHeaderDTO> getInboxHeaders(int userId) {
        return jdbcTemplate.query(
                HEADER_SQL,
                (rs, rowNum) -> toHeaderDTO(userId, rs),
                userId, userId, userId);
    }

    public Optional<InboxMessageDetailDTO> getMessageById(int userId, long messageId) {
        return jdbcTemplate.query(
                DETAIL_SQL,
                (rs, rowNum) -> toDetailDTO(userId, rs),
                userId, userId, userId, messageId).stream().findFirst();
    }

    private InboxMessageHeaderDTO toHeaderDTO(int userId, ResultSet rs) throws SQLException {
        return new InboxMessageHeaderDTO(
                String.valueOf(rs.getLong("message_id")),
                formatCourseLabel(rs.getString("course_code"), rs.getString("course_name")),
                rs.getString("mailbox"),
                rs.getString("sender_name"),
                rs.getString("subject"),
                toIsoTimestamp(rs.getTimestamp("sent_at")),
                isReadForCurrentUser(userId, rs));
    }

    private InboxMessageDetailDTO toDetailDTO(int userId, ResultSet rs) throws SQLException {
        long conversationId = rs.getLong("conversation_id");

        return new InboxMessageDetailDTO(
                String.valueOf(rs.getLong("message_id")),
                formatCourseLabel(rs.getString("course_code"), rs.getString("course_name")),
                rs.getString("mailbox"),
                rs.getString("sender_name"),
                rs.getString("subject"),
                toIsoTimestamp(rs.getTimestamp("sent_at")),
                isReadForCurrentUser(userId, rs),
                getParticipants(conversationId),
                rs.getString("body"));
    }

    private List<String> getParticipants(long conversationId) {
        return jdbcTemplate.query(
                PARTICIPANTS_SQL,
                (rs, rowNum) -> rs.getString("participant_name"),
                conversationId);
    }

    private boolean isReadForCurrentUser(int userId, ResultSet rs) throws SQLException {
        return "sent".equals(rs.getString("mailbox")) || rs.getBoolean("is_read");
    }

    private String toIsoTimestamp(Timestamp timestamp) {
        return timestamp == null ? "" : timestamp.toLocalDateTime().toString();
    }

    private String formatCourseLabel(String courseCode, String courseName) {
        boolean hasCode = courseCode != null && !courseCode.isBlank();
        boolean hasName = courseName != null && !courseName.isBlank();

        if (hasCode && hasName) {
            return courseCode + " — " + courseName;
        }

        if (hasName) {
            return courseName;
        }

        if (hasCode) {
            return courseCode;
        }

        return "General";
    }
}
