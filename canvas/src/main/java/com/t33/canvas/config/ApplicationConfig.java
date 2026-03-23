package com.t33.canvas.config;

import com.t33.canvas.model.User;
import com.t33.canvas.repository.UserRepo;
import com.t33.canvas.service.UserDetailsServiceImpl;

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

/**
 * ApplicationConfig is a configuration class that defines beans related to authentication and user details service. 
 * It includes the UserDetailsService bean for loading user details from the database, the AuthenticationProvider 
 * bean for handling authentication, the AuthenticationManager bean for managing authentication processes, 
 * and the PasswordEncoder bean for encoding passwords using BCrypt. This configuration is essential for 
 * setting up the authentication mechanism in the application.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class ApplicationConfig {

    private final UserDetailsServiceImpl userDetailsService;

    /**
     * Defines the AuthenticationProvider bean for handling authentication.    
     * It uses a DaoAuthenticationProvider that is configured with the UserDetailsService and PasswordEncoder beans.
     * @return the configured AuthenticationProvider
     */
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    /**
     * Defines the AuthenticationManager bean for managing authentication processes. 
     * It retrieves the AuthenticationManager from the AuthenticationConfiguration.
     * @param config the AuthenticationConfiguration used to retrieve the AuthenticationManager
     * @return the configured AuthenticationManager
     * @throws Exception if an error occurs while retrieving the AuthenticationManager
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * Defines the PasswordEncoder bean for encoding passwords using BCrypt. 
     * @return the configured PasswordEncoder
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
