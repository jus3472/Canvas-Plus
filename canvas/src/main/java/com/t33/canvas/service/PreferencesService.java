package com.t33.canvas.service;

import com.t33.canvas.dto.PreferencesDTO;
import com.t33.canvas.model.UserPreferences;
import com.t33.canvas.repository.PreferencesRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Service layer for user preferences business logic.
 *
 * Acts as the intermediary between PreferencesController and PreferencesRepo.
 * All DB access goes through this class — the controller never touches the
 * repository directly. This separation makes the business logic independently
 * testable without needing a running web server.
 *
 * All methods throw a 404 ResponseStatusException if the requested user's
 * preferences row does not exist, which Spring automatically converts to
 * an HTTP 404 Not Found response.
 */
@Service
public class PreferencesService {

    private final PreferencesRepo preferencesRepo;

    /**
     * Constructor injection — Spring automatically provides the PreferencesRepo
     * bean. Constructor injection is preferred over @Autowired because it makes
     * dependencies explicit and easier to mock in tests.
     */
    public PreferencesService(PreferencesRepo preferencesRepo) {
        this.preferencesRepo = preferencesRepo;
    }

    /**
     * Retrieves the preferences for a given user.
     *
     * @param userId the ID of the user whose preferences to fetch
     * @return a PreferencesDTO with the user's current settings
     * @throws ResponseStatusException 404 if no preferences row exists for this user
     */
    public PreferencesDTO getPreferences(Integer userId) {
        UserPreferences prefs = preferencesRepo.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Preferences not found for user " + userId));
        return toDTO(prefs);
    }

    /**
     * Creates a new preferences row for a user.
     *
     * Called on first save when no preferences row exists yet (POST).
     * Maps all fields from the DTO onto a new UserPreferences entity
     * and persists it to the database.
     *
     * @param dto the preferences data sent by the frontend
     * @return a PreferencesDTO reflecting the saved state
     */
    public PreferencesDTO createPreferences(PreferencesDTO dto) {
        UserPreferences prefs = new UserPreferences();
        prefs.setUserId(dto.userId());
        prefs.setAccentColor(dto.accentColor());
        prefs.setWarmTheme(dto.warmTheme());
        prefs.setDarkTheme(dto.darkTheme());
        prefs.setDyslexiaFont(dto.dyslexiaFont());
        prefs.setHighContrastUi(dto.highContrastUi());
        return toDTO(preferencesRepo.save(prefs));
    }

    /**
     * Updates an existing preferences row for a user.
     *
     * Called when the user clicks Save and a preferences row already exists (PUT).
     * Fetches the existing row, applies all updated fields, and saves it back.
     * Note: userId itself is not updated — it is the lookup key, not an editable field.
     *
     * @param userId the ID of the user whose preferences to update
     * @param dto    the updated preferences data sent by the frontend
     * @return a PreferencesDTO reflecting the updated state
     * @throws ResponseStatusException 404 if no preferences row exists for this user
     */
    public PreferencesDTO updatePreferences(Integer userId, PreferencesDTO dto) {
        UserPreferences prefs = preferencesRepo.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Preferences not found for user " + userId));
        prefs.setAccentColor(dto.accentColor());
        prefs.setWarmTheme(dto.warmTheme());
        prefs.setDarkTheme(dto.darkTheme());
        prefs.setDyslexiaFont(dto.dyslexiaFont());
        prefs.setHighContrastUi(dto.highContrastUi());
        return toDTO(preferencesRepo.save(prefs));
    }

    /**
     * Deletes the preferences row for a given user.
     *
     * @param userId the ID of the user whose preferences to delete
     * @throws ResponseStatusException 404 if no preferences row exists for this user
     */
    public void deletePreferences(Integer userId) {
        UserPreferences prefs = preferencesRepo.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Preferences not found for user " + userId));
        preferencesRepo.delete(prefs);
    }

    /**
     * Converts a UserPreferences entity to a PreferencesDTO.
     *
     * Private helper used by all public methods to keep the entity-to-DTO
     * mapping in one place. If a new field is added to the entity, it only
     * needs to be added here once rather than in every method.
     *
     * @param prefs the entity to convert
     * @return a PreferencesDTO with values copied from the entity
     */
    private PreferencesDTO toDTO(UserPreferences prefs) {
        return new PreferencesDTO(
                prefs.getUserId(),
                prefs.getAccentColor(),
                prefs.getWarmTheme(),
                prefs.getDarkTheme(),
                prefs.getDyslexiaFont(),
                prefs.getHighContrastUi()
        );
    }
}