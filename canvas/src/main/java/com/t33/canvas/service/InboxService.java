package com.t33.canvas.service;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.t33.canvas.dto.InboxMessageDetailDTO;
import com.t33.canvas.dto.InboxMessageHeaderDTO;
import com.t33.canvas.repository.InboxRepo;
import com.t33.canvas.repository.UserRepo;

/**
 * Inbox application service.
 *
 * The React inbox already talks to backend endpoints; this service now resolves
 * the requested demo user and delegates to database queries instead of loading
 * static JSON fixtures.
 */
@Service
public class InboxService {

    private static final String DEFAULT_DEMO_USER = "ethan.brooks@canvas.com";

    private final InboxRepo inboxRepo;
    private final UserRepo userRepo;

    public InboxService(InboxRepo inboxRepo, UserRepo userRepo) {
        this.inboxRepo = inboxRepo;
        this.userRepo = userRepo;
    }

    public List<InboxMessageHeaderDTO> getInboxHeaders(String userId) {
        return inboxRepo.getInboxHeaders(resolveUserId(userId));
    }

    public Optional<InboxMessageDetailDTO> getMessageById(String userId, String messageId) {
        return inboxRepo.getMessageById(resolveUserId(userId), parseMessageId(messageId));
    }

    private int resolveUserId(String requestedUser) {
        String normalizedUser = requestedUser == null || requestedUser.isBlank()
                ? DEFAULT_DEMO_USER
                : requestedUser.trim();

        if ("demo".equalsIgnoreCase(normalizedUser)) {
            normalizedUser = DEFAULT_DEMO_USER;
        }

        if (normalizedUser.chars().allMatch(Character::isDigit)) {
            int parsedUserId = Integer.parseInt(normalizedUser);

            return userRepo.findById(parsedUserId)
                    .map(user -> user.getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Unknown inbox user: " + requestedUser));
        }

        return userRepo.findByEmail(normalizedUser)
                .map(user -> user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Unknown inbox user: " + requestedUser));
    }

    private long parseMessageId(String messageId) {
        try {
            return Long.parseLong(messageId);
        } catch (NumberFormatException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid inbox message id: " + messageId,
                    exception);
        }
    }
}
