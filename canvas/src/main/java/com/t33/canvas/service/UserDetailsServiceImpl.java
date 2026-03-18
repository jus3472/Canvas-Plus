package com.t33.canvas.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.t33.canvas.repository.UserRepo;

import lombok.RequiredArgsConstructor;

/** 
 * UserDetailsServiceImpl is a service that implements Spring Security's UserDetailsService interface.
 * It is responsible for loading user-specific data during the authentication process.
*/
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepo userRepository;

    /**
     * Loads the user by their email (username) from the database.
     * @throws UsernameNotFoundException if the user with the given email is not found in the database
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }
}
