package com.t33.canvas.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.t33.canvas.model.User;

/**
 * UserRepo is a repository interface for managing User entities in the database.
 */
@Repository
@Transactional
public interface UserRepo extends JpaRepository<User, Integer> {

    /**
     * Finds a user by their email (username) in the database.
     * @param email the email of the user to find
     * @return an Optional containing the user if found, or empty if not found
     */
    @Transactional(readOnly = true)
    Optional<User> findByEmail(String email);
    
    /**
     * Checks if a user with the given email (username) exists in the database.
     * @param email the email of the user to check for existence
     * @return true if a user with the given email exists, false otherwise
     */
    @Transactional(readOnly = true)
    boolean existsByEmail(String email);
}
