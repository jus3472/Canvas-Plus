package com.t33.canvas.controller;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;
import com.t33.canvas.service.InboxService;

/**
 * Controller tests for the inbox endpoints.
 *
 * These tests verify the HTTP contract only: route mapping, JSON shape,
 * optional detail handling, and the default demo-user header behavior.
 */
@ExtendWith(MockitoExtension.class)
class InboxControllerTest {

    @Mock
    private InboxService inboxService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new InboxController(inboxService))
                .build();
    }

    @Test
    void inbox_returnsHeaders_usingExplicitDemoHeader() throws Exception {
        when(inboxService.getInboxHeaders("jordan.kim@canvas.com")).thenReturn(List.of(
                new InboxMessageHeaderDTO(
                        "102",
                        "WEB202 — Web Development Fundamentals",
                        "inbox",
                        "James Hartley",
                        "Midterm grade concern",
                        "2025-10-12T11:30",
                        false)));

        mockMvc.perform(get("/api/v1/inbox")
                        .header("X-Demo-User", "jordan.kim@canvas.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("102"))
                .andExpect(jsonPath("$[0].course").value("WEB202 — Web Development Fundamentals"))
                .andExpect(jsonPath("$[0].mailbox").value("inbox"))
                .andExpect(jsonPath("$[0].sender").value("James Hartley"))
                .andExpect(jsonPath("$[0].read").value(false));

        verify(inboxService).getInboxHeaders("jordan.kim@canvas.com");
    }

    @Test
    void inbox_usesDefaultSeededDemoUserWhenHeaderMissing() throws Exception {
        when(inboxService.getInboxHeaders("ethan.brooks@canvas.com")).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/inbox"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        verify(inboxService).getInboxHeaders("ethan.brooks@canvas.com");
    }

    @Test
    void inbox_prefersAuthenticatedPrincipalOverDemoHeader() throws Exception {
        when(inboxService.getInboxHeaders("jordan.kim@canvas.com")).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/inbox")
                        .principal(new TestingAuthenticationToken("jordan.kim@canvas.com", null))
                        .header("X-Demo-User", "ethan.brooks@canvas.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        verify(inboxService).getInboxHeaders("jordan.kim@canvas.com");
    }

    @Test
    void messageById_returnsDetailWhenPresent() throws Exception {
        when(inboxService.getMessageById("ethan.brooks@canvas.com", "102")).thenReturn(Optional.of(
                new InboxMessageDetailDTO(
                        "102",
                        "CS101 — Introduction to Computer Science",
                        "inbox",
                        "James Hartley",
                        "Question about Hello World Lab",
                        "2025-09-08T16:45",
                        false,
                        List.of("Ethan Brooks", "James Hartley"),
                        "Yes, your submission looks good.")));

        mockMvc.perform(get("/api/v1/messages/102")
                        .header("X-Demo-User", "ethan.brooks@canvas.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("102"))
                .andExpect(jsonPath("$.participants[0]").value("Ethan Brooks"))
                .andExpect(jsonPath("$.body").value("Yes, your submission looks good."));

        verify(inboxService).getMessageById("ethan.brooks@canvas.com", "102");
    }

    @Test
    void messageById_prefersAuthenticatedPrincipalOverDemoHeader() throws Exception {
        when(inboxService.getMessageById("jordan.kim@canvas.com", "102")).thenReturn(Optional.of(
                new InboxMessageDetailDTO(
                        "102",
                        "WEB202 — Web Development Fundamentals",
                        "inbox",
                        "James Hartley",
                        "Midterm grade concern",
                        "2025-10-12T11:30",
                        false,
                        List.of("James Hartley", "Jordan Kim"),
                        "Come by office hours on Thursday.")));

        mockMvc.perform(get("/api/v1/messages/102")
                        .principal(new TestingAuthenticationToken("jordan.kim@canvas.com", null))
                        .header("X-Demo-User", "ethan.brooks@canvas.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("102"))
                .andExpect(jsonPath("$.participants[1]").value("Jordan Kim"));

        verify(inboxService).getMessageById("jordan.kim@canvas.com", "102");
    }

    @Test
    void messageById_returns404WhenMissing() throws Exception {
        when(inboxService.getMessageById("ethan.brooks@canvas.com", "999")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/messages/999")
                        .header("X-Demo-User", "ethan.brooks@canvas.com"))
                .andExpect(status().isNotFound());
    }
}
