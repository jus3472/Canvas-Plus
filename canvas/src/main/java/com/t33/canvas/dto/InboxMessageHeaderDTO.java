package com.t33.canvas.dto;

/**
 * Lightweight DTO used by the inbox list view.
 *
 * This is intentionally small so the frontend can render a list of messages
 * without loading the full body for every item.
 */
public record InboxMessageHeaderDTO(
        String id,
        String course,
        String mailbox,
        String sender,
        String subject,
        String timestamp,
        boolean read) {
}