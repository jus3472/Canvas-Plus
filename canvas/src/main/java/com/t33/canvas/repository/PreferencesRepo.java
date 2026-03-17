package com.t33.canvas.repository;

import com.t33.canvas.model.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * Spring Data JPA repository for the UserPreferences entity.
 *
 * Extends JpaRepository to inherit standard CRUD operations:
 *   - save()       → INSERT or UPDATE
 *   - findById()   → SELECT by primary key
 *   - delete()     → DELETE
 *   - findAll()    → SELECT all rows
 *
 * The custom findByUserId method is automatically implemented by
 * Spring Data JPA based on its name — no SQL required. It queries
 * the user_id column and returns an Optional so the caller can
 * handle the case where no preferences exist for that user.
 */
@Repository
public interface PreferencesRepo extends JpaRepository<UserPreferences, Integer> {

    /**
     * Finds a user's preferences row by their user ID.
     *
     * @param userId the ID of the user to look up
     * @return an Optional containing the preferences if found, or empty if not
     */
    Optional<UserPreferences> findByUserId(Integer userId);
}