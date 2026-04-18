package com.t33.canvas.dto;

public record CourseDTO(
    long id,
    String name,
    String code,
    String professor,
    String semester,
    double grade,
    double completion
) {} 
