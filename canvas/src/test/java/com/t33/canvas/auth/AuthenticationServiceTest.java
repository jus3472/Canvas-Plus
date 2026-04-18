package com.t33.canvas.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.t33.canvas.dto.AuthResponse;
import com.t33.canvas.dto.LoginRequest;
import com.t33.canvas.dto.RegisterRequest;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.UserRepo;
import com.t33.canvas.service.AuthenticationService;
import com.t33.canvas.service.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    @Mock 
    private UserRepo userRepo;
    @Mock 
    private PasswordEncoder passwordEncoder;
    @Mock 
    private JwtService jwtService;
    @Mock 
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthenticationService authService;

    private User mockUser;

    @BeforeEach
    void setUp() {
        mockUser = User.builder()
                .id(1)
                .firstName("Reeth")
                .lastName("Guha")
                .email("reeth@canvas.com")
                .password("encodedPassword")
                .role(Role.student)
                .build();
    }

    // ── Register ────────────────────────────────────────────────

    @Test
    void register_success_returnsToken() {
        RegisterRequest request = new RegisterRequest(
                "Reeth", 
                "Guha", 
                "reeth@canvas.com", 
                "password123"
        );

        when(userRepo.existsByEmail(request.email())).thenReturn(false);
        when(passwordEncoder.encode(request.password())).thenReturn("encodedPassword");
        when(userRepo.save(any(User.class))).thenReturn(mockUser);
        when(jwtService.generateToken(any(User.class))).thenReturn("mock.jwt.token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mock.jwt.token", response.token());
        assertEquals(1, response.id());
        verify(userRepo).save(any(User.class));
    }

    @Test
    void register_duplicateEmail_throwsException() {
        RegisterRequest request = new RegisterRequest(
                "Reeth", 
                "Guha", 
                "reeth@canvas.com", 
                "password123"
        );

        when(userRepo.existsByEmail(request.email())).thenReturn(true);

        assertThrows(IllegalStateException.class, () -> authService.register(request));
        verify(userRepo, never()).save(any());
    }

    @Test
    void register_savesAsStudent() {
        RegisterRequest request = new RegisterRequest(
                "Reeth", 
                "Guha", 
                "reeth@canvas.com", 
                "password123"
        );

        when(userRepo.existsByEmail(any())).thenReturn(false);
        when(passwordEncoder.encode(any())).thenReturn("encodedPassword");
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateToken(any())).thenReturn("token");

        authService.register(request);

        verify(userRepo).save(argThat(user -> user.getRole() == Role.student));
    }

    @Test
    void register_passwordIsEncoded() {
        RegisterRequest request = new RegisterRequest(
                "Reeth", 
                "Guha", 
                "reeth@canvas.com", 
                "password123"
        );

        when(userRepo.existsByEmail(any())).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateToken(any())).thenReturn("token");

        authService.register(request);

        verify(userRepo).save(argThat(user ->
                user.getPassword().equals("encodedPassword")
        ));
    }

    @Test
    void register_rawPasswordNeverSaved() {
        RegisterRequest request = new RegisterRequest(
                "Reeth", 
                "Guha", 
                "reeth@canvas.com", 
                "password123"
        );

        when(userRepo.existsByEmail(any())).thenReturn(false);
        when(passwordEncoder.encode(any())).thenReturn("encodedPassword");
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateToken(any())).thenReturn("token");

        authService.register(request);

        verify(userRepo).save(argThat(user ->
                !user.getPassword().equals("password123")
        ));
    }

    // ── Login ────────────────────────────────────────────────────

    @Test
    void login_success_returnsToken() {
        LoginRequest request = new LoginRequest(
            "reeth@canvas.com", 
            "password123");

        when(userRepo.findByEmail(request.email())).thenReturn(Optional.of(mockUser));
        when(jwtService.generateToken(mockUser)).thenReturn("mock.jwt.token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock.jwt.token", response.token());
        assertEquals(1, response.id());
    }

    @Test
    void login_badCredentials_throwsException() {
        LoginRequest request = new LoginRequest(
            "reeth@canvas.com", 
            "wrongpassword");

        doThrow(new BadCredentialsException("Bad credentials"))
                .when(authenticationManager)
                .authenticate(any(UsernamePasswordAuthenticationToken.class));

        assertThrows(BadCredentialsException.class, () -> authService.login(request));
        verify(jwtService, never()).generateToken(any());
    }

    @Test
    void login_userNotFound_throwsException() {
        LoginRequest request = new LoginRequest(
            "ghost@canvas.com", 
            "password123");

        when(userRepo.findByEmail(request.email())).thenReturn(Optional.empty());

        assertThrows(IllegalStateException.class, () -> authService.login(request));
        verify(jwtService, never()).generateToken(any());
    }

    @Test
    void printBcryptHash() {
        // Run this once to get the correct hash for "password", then paste it into mockdata.sql
        String hash = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("password");
        System.out.println("BCrypt hash for 'password': " + hash);
    }

    @Test
    void login_callsAuthenticationManager() {
        LoginRequest request = new LoginRequest(
            "reeth@canvas.com", 
            "password123");

        when(userRepo.findByEmail(any())).thenReturn(Optional.of(mockUser));
        when(jwtService.generateToken(any())).thenReturn("token");

        authService.login(request);

        verify(authenticationManager).authenticate(
                argThat(auth ->
                        auth.getPrincipal().equals("reeth@canvas.com") &&
                        auth.getCredentials().equals("password123")
                )
        );
    }
}
