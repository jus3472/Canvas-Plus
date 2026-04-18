package com.t33.canvas.dto;

public record AuthResponse(
        Integer id,
        String token,
        String firstName,
        String lastName,
        String email,
        String role
) {}
