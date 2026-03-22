package com.t33.canvas.controller;

import com.t33.canvas.dto.PreferencesDTO;
import com.t33.canvas.repository.PreferencesRepo;
import com.t33.canvas.service.PreferencesService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for PreferencesController.
 *
 * Uses @SpringBootTest to load the full application context and
 * manually configured MockMvc to simulate HTTP requests against the real
 * controller, service, and repository stack.
 *
 * Uses H2 in-memory database via @TestPropertySource so tests run
 * without needing Docker or a real MySQL instance.
 *
 * Follows the Arrange, Act, Assert (AAA) pattern as per CS506 tutorial.
 *
 * Test coverage:
 *  - POST creates a new preferences row and returns 200
 *  - GET returns 200 and correct data after a POST
 *  - GET returns 404 for a user with no preferences
 *  - PUT updates an existing row and returns 200
 *  - PUT returns 404 when no preferences exist
 *  - DELETE removes the row and returns 204
 *  - DELETE returns 404 when no preferences exist
 *  - POST with no body returns 400
 */
@SpringBootTest
@TestPropertySource(locations = "classpath:application-test.properties")
class PreferencesControllerTest {

    @Autowired
    private PreferencesRepo preferencesRepo;

    @Autowired
    private PreferencesService preferencesService;

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Set up MockMvc manually before each test and clean up test user 99.
     * User 99 is used to avoid conflicting with seed data (users 1-8).
     */
    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new PreferencesController(preferencesService))
                .build();
        preferencesRepo.findByUserId(99).ifPresent(preferencesRepo::delete);
    }

    // ── POST ─────────────────────────────────────────────────────────────────

    /**
     * POST with valid data should create a preferences row and return 200.
     */
    @Test
    void post_createsPreferences_returns200() throws Exception {
        // Arrange
        PreferencesDTO dto = new PreferencesDTO(99, "#E66000", false, false, false, false);

        // Act & Assert
        mockMvc.perform(post("/api/v1/preferences")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(99))
                .andExpect(jsonPath("$.accentColor").value("#E66000"))
                .andExpect(jsonPath("$.warmTheme").value(false))
                .andExpect(jsonPath("$.darkTheme").value(false))
                .andExpect(jsonPath("$.dyslexiaFont").value(false))
                .andExpect(jsonPath("$.highContrastUi").value(false));
    }

    /**
     * POST with no request body should return 400 Bad Request.
     */
    @Test
    void post_withNoBody_returns400() throws Exception {
        // Arrange — no body

        // Act & Assert
        mockMvc.perform(post("/api/v1/preferences")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    // ── GET ──────────────────────────────────────────────────────────────────

    /**
     * GET after POST should return 200 with correct saved data.
     * Verifies the full write → read cycle works end to end.
     */
    @Test
    void get_returnsPreferences_afterPost() throws Exception {
        // Arrange
        PreferencesDTO dto = new PreferencesDTO(99, "#3B82F6", true, false, true, false);
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)));

        // Act & Assert
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(99))
                .andExpect(jsonPath("$.accentColor").value("#3B82F6"))
                .andExpect(jsonPath("$.warmTheme").value(true))
                .andExpect(jsonPath("$.dyslexiaFont").value(true));
    }

    /**
     * GET for a user with no preferences row should return 404.
     */
    @Test
    void get_returns404_whenNoPreferencesExist() throws Exception {
        // Arrange — user 99 has no preferences (cleaned in setUp)

        // Act & Assert
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }

    // ── PUT ──────────────────────────────────────────────────────────────────

    /**
     * PUT should update an existing row and return 200 with updated values.
     */
    @Test
    void put_updatesPreferences_returns200() throws Exception {
        // Arrange — create first
        PreferencesDTO original = new PreferencesDTO(99, "#E66000", false, false, false, false);
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(original)));

        // Act
        PreferencesDTO updated = new PreferencesDTO(99, "#3B82F6", true, true, false, false);
        mockMvc.perform(put("/api/v1/preferences/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))

                // Assert
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accentColor").value("#3B82F6"))
                .andExpect(jsonPath("$.warmTheme").value(true))
                .andExpect(jsonPath("$.darkTheme").value(true));
    }

    /**
     * PUT for a user with no preferences row should return 404.
     */
    @Test
    void put_returns404_whenNoPreferencesExist() throws Exception {
        // Arrange
        PreferencesDTO dto = new PreferencesDTO(99, "#E66000", false, false, false, false);

        // Act & Assert
        mockMvc.perform(put("/api/v1/preferences/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isNotFound());
    }

    // ── DELETE ───────────────────────────────────────────────────────────────

    /**
     * DELETE should remove the row and return 204.
     * Subsequent GET should return 404 confirming deletion.
     */
    @Test
    void delete_removesPreferences_returns204() throws Exception {
        // Arrange — create first
        PreferencesDTO dto = new PreferencesDTO(99, "#E66000", false, false, false, false);
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)));

        // Act
        mockMvc.perform(delete("/api/v1/preferences/99"))
                .andExpect(status().isNoContent());

        // Assert row is gone
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }

    /**
     * DELETE for a user with no preferences row should return 404.
     */
    @Test
    void delete_returns404_whenNoPreferencesExist() throws Exception {
        // Arrange — user 99 has no preferences (cleaned in setUp)

        // Act & Assert
        mockMvc.perform(delete("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }
}