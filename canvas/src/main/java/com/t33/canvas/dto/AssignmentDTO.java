package com.t33.canvas.dto;

public record AssignmentDTO(
    long id,
    String title,
    String assignmentType,
    String icon,
    double pointsPossible,
    String dueAt,
    Double score,
    String grade,
    String graderComment
) {}
