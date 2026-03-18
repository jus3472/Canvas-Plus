package com.t33.canvas.controller;

import com.t33.canvas.dto.PreferencesDTO;
import com.t33.canvas.service.PreferencesService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller exposing the /api/v1/preferences endpoint.
 *
 * Provides a full CRUD interface for user preferences:
 *   GET    /api/v1/preferences/{userId}  → fetch preferences
 *   POST   /api/v1/preferences           → create preferences
 *   PUT    /api/v1/preferences/{userId}  → update preferences
 *   DELETE /api/v1/preferences/{userId}  → delete preferences
 *
 * This class is intentionally thin — it delegates all business logic
 * to PreferencesService and only handles HTTP concerns (request mapping,
 * response codes, and body serialization).
 *
 * HTTP status codes returned:
 *   200 OK          → successful GET, POST, PUT
 *   204 No Content  → successful DELETE
 *   404 Not Found   → userId does not have a preferences row
 *   400 Bad Request → request body is missing or malformed
 */
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/v1/preferences")
public class PreferencesController {

    private final PreferencesService preferencesService;

    /**
     * Constructor injection of the service layer.
     * Spring automatically provides the PreferencesService bean at startup.
     */
    public PreferencesController(PreferencesService preferencesService) {
        this.preferencesService = preferencesService;
    }

    /**
     * GET /api/v1/preferences/{userId}
     *
     * Fetches the stored preferences for a specific user.
     * Called by Preferences.jsx on initial page load to populate the UI state.
     *
     * @param userId the ID of the user from the URL path
     * @return 200 OK with the user's preferences, or 404 if not found
     */
    @GetMapping("/{userId}")
    public ResponseEntity<PreferencesDTO> getPreferences(@PathVariable Integer userId) {
        return ResponseEntity.ok(preferencesService.getPreferences(userId));
    }

    /**
     * POST /api/v1/preferences
     *
     * Creates a new preferences row for a user.
     * Called by Preferences.jsx when the user saves preferences for the first time
     * and no existing row is found for their userId.
     *
     * @param dto the preferences data from the request body
     * @return 200 OK with the created preferences echoed back
     */
    @PostMapping
    public ResponseEntity<PreferencesDTO> createPreferences(@RequestBody PreferencesDTO dto) {
        return ResponseEntity.ok(preferencesService.createPreferences(dto));
    }

    /**
     * PUT /api/v1/preferences/{userId}
     *
     * Updates an existing preferences row for a user.
     * Called by Preferences.jsx when the user clicks Save and a preferences
     * row already exists for their userId.
     *
     * @param userId the ID of the user from the URL path
     * @param dto    the updated preferences data from the request body
     * @return 200 OK with the updated preferences, or 404 if not found
     */
    @PutMapping("/{userId}")
    public ResponseEntity<PreferencesDTO> updatePreferences(
            @PathVariable Integer userId,
            @RequestBody PreferencesDTO dto) {
        return ResponseEntity.ok(preferencesService.updatePreferences(userId, dto));
    }

    /**
     * DELETE /api/v1/preferences/{userId}
     *
     * Deletes the preferences row for a user, resetting them to defaults.
     *
     * @param userId the ID of the user from the URL path
     * @return 204 No Content on success, or 404 if not found
     */
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deletePreferences(@PathVariable Integer userId) {
        preferencesService.deletePreferences(userId);
        return ResponseEntity.noContent().build();
    }
}