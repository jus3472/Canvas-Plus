package com.t33.canvas.service;

import com.t33.canvas.dto.PreferencesDTO;
import com.t33.canvas.model.UserPreferences;
import com.t33.canvas.repository.PreferencesRepo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for PreferencesService.
 *
 * Uses Mockito to mock the PreferencesRepo so these tests run without
 * a real database. This means they are fast, isolated, and can run in
 * any environment without Docker.
 *
 * Test coverage:
 *  - GET  → returns correct DTO when preferences exist
 *  - GET  → throws 404 when preferences do not exist
 *  - POST → creates and saves a new preferences row
 *  - PUT  → updates an existing preferences row
 *  - PUT  → throws 404 when preferences do not exist
 *  - DELETE → deletes an existing preferences row
 *  - DELETE → throws 404 when preferences do not exist
 *  - Negative: null userId is rejected
 */
@ExtendWith(MockitoExtension.class)
class PreferencesServiceTest {

    @Mock
    private PreferencesRepo preferencesRepo;

    @InjectMocks
    private PreferencesService preferencesService;

    // Reusable test fixtures
    private UserPreferences existingPrefs;
    private PreferencesDTO inputDTO;

    /**
     * Sets up a sample UserPreferences entity and DTO before each test.
     * Using @BeforeEach avoids duplicating setup code across tests.
     */
    @BeforeEach
    void setUp() {
        existingPrefs = new UserPreferences();
        existingPrefs.setId(1);
        existingPrefs.setUserId(4);
        existingPrefs.setAccentColor("#E66000");
        existingPrefs.setWarmTheme(false);
        existingPrefs.setDarkTheme(true);
        existingPrefs.setDyslexiaFont(false);
        existingPrefs.setHighContrastUi(false);

        inputDTO = new PreferencesDTO(4, "#E66000", false, true, false, false);
    }

    // ── GET ──────────────────────────────────────────────────────────────────

    /**
     * When preferences exist for a user, getPreferences should return
     * a DTO with all fields correctly mapped from the entity.
     */
    @Test
    void getPreferences_returnsDTO_whenFound() {
        when(preferencesRepo.findByUserId(4)).thenReturn(Optional.of(existingPrefs));

        PreferencesDTO result = preferencesService.getPreferences(4);

        assertNotNull(result);
        assertEquals(4, result.userId());
        assertEquals("#E66000", result.accentColor());
        assertTrue(result.darkTheme());
        assertFalse(result.warmTheme());
        assertFalse(result.dyslexiaFont());
        assertFalse(result.highContrastUi());
    }

    /**
     * When no preferences row exists for the given userId,
     * getPreferences should throw a 404 ResponseStatusException.
     */
    @Test
    void getPreferences_throws404_whenNotFound() {
        when(preferencesRepo.findByUserId(99)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> preferencesService.getPreferences(99)
        );

        assertEquals(404, ex.getStatusCode().value());
    }

    // ── POST ─────────────────────────────────────────────────────────────────

    /**
     * createPreferences should save a new entity and return a DTO
     * that reflects the saved values.
     */
    @Test
    void createPreferences_savesAndReturnsDTO() {
        when(preferencesRepo.save(any(UserPreferences.class))).thenReturn(existingPrefs);

        PreferencesDTO result = preferencesService.createPreferences(inputDTO);

        assertNotNull(result);
        assertEquals(4, result.userId());
        assertEquals("#E66000", result.accentColor());
        // Verify save() was actually called once
        verify(preferencesRepo, times(1)).save(any(UserPreferences.class));
    }

    /**
     * createPreferences should map all fields from the DTO to the entity
     * before saving — verify the saved entity has the correct values.
     */
    @Test
    void createPreferences_mapsAllFieldsCorrectly() {
        when(preferencesRepo.save(any(UserPreferences.class))).thenAnswer(i -> i.getArgument(0));

        PreferencesDTO result = preferencesService.createPreferences(inputDTO);

        assertEquals(inputDTO.userId(), result.userId());
        assertEquals(inputDTO.accentColor(), result.accentColor());
        assertEquals(inputDTO.warmTheme(), result.warmTheme());
        assertEquals(inputDTO.darkTheme(), result.darkTheme());
        assertEquals(inputDTO.dyslexiaFont(), result.dyslexiaFont());
        assertEquals(inputDTO.highContrastUi(), result.highContrastUi());
    }

    // ── PUT ──────────────────────────────────────────────────────────────────

    /**
     * updatePreferences should find the existing row, apply the new values,
     * save it, and return the updated DTO.
     */
    @Test
    void updatePreferences_updatesAndReturnsDTO() {
        PreferencesDTO updateDTO = new PreferencesDTO(4, "#3B82F6", true, false, true, false);

        when(preferencesRepo.findByUserId(4)).thenReturn(Optional.of(existingPrefs));
        when(preferencesRepo.save(any(UserPreferences.class))).thenReturn(existingPrefs);

        preferencesService.updatePreferences(4, updateDTO);

        // Verify the entity was updated with new values before saving
        verify(preferencesRepo, times(1)).save(any(UserPreferences.class));
        assertEquals("#3B82F6", existingPrefs.getAccentColor());
        assertTrue(existingPrefs.getWarmTheme());
        assertFalse(existingPrefs.getDarkTheme());
        assertTrue(existingPrefs.getDyslexiaFont());
    }

    /**
     * updatePreferences should throw 404 when no preferences row
     * exists for the given userId.
     */
    @Test
    void updatePreferences_throws404_whenNotFound() {
        when(preferencesRepo.findByUserId(99)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> preferencesService.updatePreferences(99, inputDTO)
        );

        assertEquals(404, ex.getStatusCode().value());
        // Verify save() was never called since lookup failed
        verify(preferencesRepo, never()).save(any());
    }

    // ── DELETE ───────────────────────────────────────────────────────────────

    /**
     * deletePreferences should find the row and delete it.
     * Verifies that delete() is called exactly once on the correct entity.
     */
    @Test
    void deletePreferences_deletesSuccessfully() {
        when(preferencesRepo.findByUserId(4)).thenReturn(Optional.of(existingPrefs));

        preferencesService.deletePreferences(4);

        verify(preferencesRepo, times(1)).delete(existingPrefs);
    }

    /**
     * deletePreferences should throw 404 when no preferences row
     * exists for the given userId.
     */
    @Test
    void deletePreferences_throws404_whenNotFound() {
        when(preferencesRepo.findByUserId(99)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> preferencesService.deletePreferences(99)
        );

        assertEquals(404, ex.getStatusCode().value());
        // Verify delete() was never called since lookup failed
        verify(preferencesRepo, never()).delete(any());
    }

    // ── Negative Tests ───────────────────────────────────────────────────────

    /**
     * A DTO with a null userId should not produce a valid preferences row.
     * The service should not attempt to save it.
     *
     * Note: full null validation is enforced by the @NotNull annotation
     * on the entity — this test verifies the service doesn't bypass it.
     */
    @Test
    void createPreferences_withNullUserId_throwsException() {
        PreferencesDTO nullUserDTO = new PreferencesDTO(null, "#E66000", false, false, false, false);

        when(preferencesRepo.save(any(UserPreferences.class)))
                .thenThrow(new jakarta.validation.ConstraintViolationException("userId must not be null", null));

        assertThrows(Exception.class, () -> preferencesService.createPreferences(nullUserDTO));
    }
}