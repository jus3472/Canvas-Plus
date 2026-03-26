package com.t33.canvas.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.InboxRepo;
import com.t33.canvas.repository.UserRepo;

/**
 * Unit tests for InboxService.
 *
 * These tests focus on user resolution and request validation so the service
 * keeps routing inbox calls to the database layer consistently.
 */
@ExtendWith(MockitoExtension.class)
class InboxServiceTest {

    @Mock
    private InboxRepo inboxRepo;

    @Mock
    private UserRepo userRepo;

    @InjectMocks
    private InboxService inboxService;

    @Test
    void getInboxHeaders_resolvesDemoAliasToSeededUser() {
        User demoUser = user(4, "ethan.brooks@canvas.com");
        List<InboxMessageHeaderDTO> expected = List.of(
                new InboxMessageHeaderDTO(
                        "102",
                        "CS101 — Introduction to Computer Science",
                        "inbox",
                        "James Hartley",
                        "Question about Hello World Lab",
                        "2025-09-08T16:45",
                        false));

        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(demoUser));
        when(inboxRepo.getInboxHeaders(4)).thenReturn(expected);

        List<InboxMessageHeaderDTO> actual = inboxService.getInboxHeaders("demo");

        assertEquals(expected, actual);
        verify(inboxRepo).getInboxHeaders(4);
    }

    @Test
    void getMessageById_resolvesNumericUserIdAndParsesMessageId() {
        User existingUser = user(6, "jordan.kim@canvas.com");
        InboxMessageDetailDTO expected = new InboxMessageDetailDTO(
                "200",
                "WEB202 — Web Development Fundamentals",
                "inbox",
                "James Hartley",
                "Midterm grade concern",
                "2025-10-12T11:30",
                false,
                List.of("James Hartley", "Jordan Kim"),
                "Come by office hours on Thursday.");

        when(userRepo.findById(6)).thenReturn(Optional.of(existingUser));
        when(inboxRepo.getMessageById(6, 200L)).thenReturn(Optional.of(expected));

        Optional<InboxMessageDetailDTO> actual = inboxService.getMessageById("6", "200");

        assertTrue(actual.isPresent());
        assertEquals(expected, actual.get());
        verify(inboxRepo).getMessageById(6, 200L);
    }

    @Test
    void getInboxHeaders_throws404WhenUserCannotBeResolved() {
        when(userRepo.findByEmail("missing@canvas.com")).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> inboxService.getInboxHeaders("missing@canvas.com"));

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void getMessageById_throws400WhenMessageIdIsNotNumeric() {
        User demoUser = user(4, "ethan.brooks@canvas.com");
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(demoUser));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> inboxService.getMessageById("demo", "msg-1"));

        assertEquals(400, exception.getStatusCode().value());
    }

    private User user(int id, String email) {
        return User.builder()
                .id(id)
                .firstName("Test")
                .lastName("User")
                .email(email)
                .password("encoded")
                .role(Role.student)
                .build();
    }
}
