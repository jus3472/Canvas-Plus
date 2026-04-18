package com.t33.canvas.dto;

public record AuthResponse(
    String token,
    String firstName,
    String lastName,
    String email,
    String role,
    Integer id
) {}
