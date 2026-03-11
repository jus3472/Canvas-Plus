package com.t33.canvas.config;

import com.t33.canvas.dto.User;
import com.t33.canvas.repository.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;


@Configuration
@RequiredArgsConstructor
@Slf4j
public class ApplicationConfig {

    private final UserRepo repository;

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            log.info("Loading user details for email: {}", username);
            try {
                User user = repository.findByEmail(username)
                        .orElseThrow(() -> {
                            log.error("User not found for email: {}", username);
                            return new UsernameNotFoundException("User not found");
                        });
                log.info("User found: {}", user.getEmail());
                return user;
            } catch (Exception e) {
                log.error("Error loading user details: {}", e.getMessage());
                throw new UsernameNotFoundException("Error loading user details: " + e.getMessage());
            }
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService());
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
