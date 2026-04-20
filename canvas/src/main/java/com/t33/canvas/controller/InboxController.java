package com.t33.canvas.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;
import com.t33.canvas.service.InboxService;

/**
 * Inbox API controller.
 *
 * Endpoints:
 * - GET /api/v1/inbox
 * - GET /api/v1/messages/{id}
 *
 * CrossOrigin is kept here so the React app can talk to the backend directly
 * during development if needed, even without the Vite proxy.
 */
@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "http://localhost:5173")
public class InboxController {

    private final InboxService inboxService;

    public InboxController(InboxService inboxService) {
        this.inboxService = inboxService;
    }

    /**
     * Returns lightweight message headers for the inbox list.
     */
    @GetMapping("/inbox")
    public List<InboxMessageHeaderDTO> inbox(
            Principal principal,
            @RequestHeader(name = "X-Demo-User", defaultValue = "ethan.brooks@canvas.com") String userId) {
        return inboxService.getInboxHeaders(resolveInboxUser(principal, userId));
    }

    /**
     * Returns the full detail for a single message.
     */
    @GetMapping("/messages/{id}")
    public ResponseEntity<InboxMessageDetailDTO> messageById(
            @PathVariable String id,
            Principal principal,
            @RequestHeader(name = "X-Demo-User", defaultValue = "ethan.brooks@canvas.com") String userId) {
        return inboxService.getMessageById(resolveInboxUser(principal, userId), id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private String resolveInboxUser(Principal principal, String fallbackUserId) {
        if (principal != null
                && principal.getName() != null
                && !principal.getName().isBlank()
                && !"anonymousUser".equalsIgnoreCase(principal.getName())) {
            return principal.getName();
        }

        return fallbackUserId;
    }
}
