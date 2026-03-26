package com.t33.canvas.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;

/**
 * Repository-level tests for the inbox SQL queries.
 *
 * These tests seed a tiny in-memory schema so the query joins, mailbox
 * mapping, course fallback, and participant aggregation are verified without
 * requiring a MySQL container.
 */
class InboxRepoTest {

    private JdbcTemplate jdbcTemplate;

    private InboxRepo inboxRepo;

    @BeforeEach
    void setUp() {
        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.h2.Driver");
        dataSource.setUrl("jdbc:h2:mem:inboxrepo;MODE=MySQL;DB_CLOSE_DELAY=-1");
        dataSource.setUsername("sa");
        dataSource.setPassword("");

        jdbcTemplate = new JdbcTemplate(dataSource);
        inboxRepo = new InboxRepo(jdbcTemplate);

        jdbcTemplate.execute("DROP TABLE IF EXISTS messages");
        jdbcTemplate.execute("DROP TABLE IF EXISTS conversation_participants");
        jdbcTemplate.execute("DROP TABLE IF EXISTS conversations");
        jdbcTemplate.execute("DROP TABLE IF EXISTS courses");
        jdbcTemplate.execute("DROP TABLE IF EXISTS users");

        jdbcTemplate.execute("""
                CREATE TABLE users (
                    id INT PRIMARY KEY,
                    first_name VARCHAR(100) NOT NULL,
                    last_name VARCHAR(100) NOT NULL,
                    email VARCHAR(255) NOT NULL
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE courses (
                    id INT PRIMARY KEY,
                    name VARCHAR(255),
                    course_code VARCHAR(50)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE conversations (
                    id INT PRIMARY KEY,
                    course_id INT,
                    subject VARCHAR(255)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE conversation_participants (
                    id INT PRIMARY KEY,
                    conversation_id INT NOT NULL,
                    user_id INT NOT NULL,
                    is_read BOOLEAN DEFAULT FALSE
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE messages (
                    id INT PRIMARY KEY,
                    conversation_id INT NOT NULL,
                    sender_id INT NOT NULL,
                    body TEXT NOT NULL,
                    sent_at TIMESTAMP NOT NULL
                )
                """);

        jdbcTemplate.update(
                "INSERT INTO users (id, first_name, last_name, email) VALUES (?, ?, ?, ?)",
                2, "James", "Hartley", "james.hartley@canvas.com");
        jdbcTemplate.update(
                "INSERT INTO users (id, first_name, last_name, email) VALUES (?, ?, ?, ?)",
                4, "Ethan", "Brooks", "ethan.brooks@canvas.com");
        jdbcTemplate.update(
                "INSERT INTO users (id, first_name, last_name, email) VALUES (?, ?, ?, ?)",
                5, "Maya", "Patel", "maya.patel@canvas.com");

        jdbcTemplate.update(
                "INSERT INTO courses (id, name, course_code) VALUES (?, ?, ?)",
                1, "Introduction to Computer Science", "CS101");

        jdbcTemplate.update(
                "INSERT INTO conversations (id, course_id, subject) VALUES (?, ?, ?)",
                10, 1, "Question about Hello World Lab");
        jdbcTemplate.update(
                "INSERT INTO conversations (id, course_id, subject) VALUES (?, ?, ?)",
                11, null, "General campus note");

        jdbcTemplate.update(
                "INSERT INTO conversation_participants (id, conversation_id, user_id, is_read) VALUES (?, ?, ?, ?)",
                1, 10, 4, false);
        jdbcTemplate.update(
                "INSERT INTO conversation_participants (id, conversation_id, user_id, is_read) VALUES (?, ?, ?, ?)",
                2, 10, 2, true);
        jdbcTemplate.update(
                "INSERT INTO conversation_participants (id, conversation_id, user_id, is_read) VALUES (?, ?, ?, ?)",
                3, 11, 4, false);
        jdbcTemplate.update(
                "INSERT INTO conversation_participants (id, conversation_id, user_id, is_read) VALUES (?, ?, ?, ?)",
                4, 11, 2, true);
        jdbcTemplate.update(
                "INSERT INTO conversation_participants (id, conversation_id, user_id, is_read) VALUES (?, ?, ?, ?)",
                5, 11, 5, true);

        jdbcTemplate.update(
                "INSERT INTO messages (id, conversation_id, sender_id, body, sent_at) VALUES (?, ?, ?, ?, ?)",
                101, 10, 4, "Hi Dr. Hartley, can you confirm the upload?", "2025-09-08 15:30:00");
        jdbcTemplate.update(
                "INSERT INTO messages (id, conversation_id, sender_id, body, sent_at) VALUES (?, ?, ?, ?, ?)",
                102, 10, 2, "Yes, your submission looks good.", "2025-09-08 16:45:00");
        jdbcTemplate.update(
                "INSERT INTO messages (id, conversation_id, sender_id, body, sent_at) VALUES (?, ?, ?, ?, ?)",
                103, 11, 2, "Campus will close early on Friday.", "2025-09-09 10:00:00");
    }

    @Test
    void getInboxHeaders_returnsMessagesNewestFirst_withMailboxAndCourseMapping() {
        List<InboxMessageHeaderDTO> headers = inboxRepo.getInboxHeaders(4);

        assertEquals(3, headers.size());

        InboxMessageHeaderDTO newestMessage = headers.get(0);
        assertEquals("103", newestMessage.id());
        assertEquals("General", newestMessage.course());
        assertEquals("inbox", newestMessage.mailbox());
        assertEquals("James Hartley", newestMessage.sender());
        assertFalse(newestMessage.read());

        InboxMessageHeaderDTO sentMessage = headers.get(2);
        assertEquals("101", sentMessage.id());
        assertEquals("sent", sentMessage.mailbox());
        assertTrue(sentMessage.read());
    }

    @Test
    void getMessageById_returnsDetailIncludingParticipantsAndFormattedCourse() {
        Optional<InboxMessageDetailDTO> detail = inboxRepo.getMessageById(4, 102L);

        assertTrue(detail.isPresent());
        assertEquals("102", detail.get().id());
        assertEquals("CS101 — Introduction to Computer Science", detail.get().course());
        assertEquals("inbox", detail.get().mailbox());
        assertEquals("James Hartley", detail.get().sender());
        assertEquals("Question about Hello World Lab", detail.get().subject());
        assertEquals("2025-09-08T16:45", detail.get().timestamp());
        assertEquals(List.of("Ethan Brooks", "James Hartley"), detail.get().participants());
        assertEquals("Yes, your submission looks good.", detail.get().body());
    }

    @Test
    void getMessageById_returnsEmptyWhenUserIsNotConversationParticipant() {
        Optional<InboxMessageDetailDTO> detail = inboxRepo.getMessageById(5, 102L);

        assertTrue(detail.isEmpty());
    }
}
