package com.t33.canvas.config;

import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import lombok.RequiredArgsConstructor;

/**
 * SecurityConfig is a configuration class that sets up Spring Security for the
 * application.
 * It defines the security filter chain, which includes disabling CSRF,
 * configuring CORS, setting up
 * authorization rules for different endpoints, and adding the JWT
 * authentication filter to the security filter chain.
 *
 * Important inbox-related change:
 * - GET /api/v1/inbox is public for demo/testing
 * - GET /api/v1/messages/** is public for demo/testing
 * - CORS is enabled so the React frontend on localhost:5173 can call the
 * backend
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    /**
     * Defines the security filter chain for the application. It configures HTTP
     * security by disabling CSRF, setting up CORS,
     * defining authorization rules for endpoints, configuring session management to
     * be stateless, and adding the JWT authentication
     * filter before the UsernamePasswordAuthenticationFilter in the filter chain.
     *
     * Public routes:
     * - POST /api/v1/auth/register
     * - POST /api/v1/auth/login
     * - GET /api/v1/inbox
     * - GET /api/v1/messages/**
     * - OPTIONS /** for browser preflight requests
     *
     * Everything else still requires authentication.
     *
     * @param http the HttpSecurity object used to configure security settings
     * @return the configured SecurityFilterChain
     * @throws Exception if an error occurs while configuring the security filter
     *                   chain
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())

                // Enable CORS so the React frontend can call the backend during development
                .cors(withDefaults())

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/register").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/login").permitAll()

                        // Inbox endpoints are public for the current demo flow
                        .requestMatchers(HttpMethod.GET, "/api/v1/inbox").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/messages/**").permitAll()
                        // To-do list endpoints are public for the demo
                        .requestMatchers(HttpMethod.GET, "/api/v1/todos").permitAll()
                        .requestMatchers(HttpMethod.GET, "/todo").permitAll()

                        // Allow browser preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        .anyRequest().authenticated())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider)
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

}
