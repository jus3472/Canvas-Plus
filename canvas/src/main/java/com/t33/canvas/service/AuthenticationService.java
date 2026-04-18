package com.t33.canvas.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.t33.canvas.dto.AuthResponse;
import com.t33.canvas.dto.LoginRequest;
import com.t33.canvas.dto.RegisterRequest;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.UserRepo;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthenticationService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Registering user with email: {}", request.email());

        if (userRepo.existsByEmail(request.email())) {
            throw new IllegalStateException("Email already registered");
        }

        var user = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .role(Role.student)
                .build();

        var savedUser = userRepo.save(user);
        log.info("User registered successfully: {}", savedUser.getEmail());

        var token = jwtService.generateToken(savedUser);
        return new AuthResponse(
                savedUser.getId(),
                token,
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getEmail(),
                savedUser.getRole().name());
    }

    public AuthResponse login(LoginRequest request) {
        log.info("Authenticating user with email: {}", request.email());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email(),
                        request.password()
                )
        );

        var user = userRepo.findByEmail(request.email())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        var token = jwtService.generateToken(user);
        log.info("User authenticated successfully: {}", user.getEmail());
        return new AuthResponse(
                user.getId(),
                token,
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().name());
    }
}
