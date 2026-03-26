package com.t33.canvas.dto;

import java.util.List;

/**
 * Full DTO returned when the user opens a specific message.
 *
 * Includes the message body plus extra metadata that is not needed
 * in the inbox list view.
 */
public record InboxMessageDetailDTO(
        String id,
        String course,
        String mailbox,
        String sender,
        String subject,
        String timestamp,
        boolean read,
        List<String> participants,
        String body) {
}