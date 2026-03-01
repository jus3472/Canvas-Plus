package com.t33.canvas.dto;

public record TodoDTO(
    String id,
    Long courseId,
    String title,
    String courseCode,
    String points,
    String dueAt,
    String status
) {}
