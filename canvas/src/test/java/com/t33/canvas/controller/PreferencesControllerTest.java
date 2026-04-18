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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for PreferencesController.
 *
 * Uses @SpringBootTest + H2 in-memory DB (application-test.properties).
 * standaloneSetup bypasses Spring Security so tests focus on
 * controller + service + repository behavior only.
 *
 * No Jackson import needed — JSON is built as plain strings.
 */
@SpringBootTest
@TestPropertySource(locations = "classpath:application-test.properties")
class PreferencesControllerTest {

    @Autowired
    private PreferencesRepo preferencesRepo;

    @Autowired
    private PreferencesService preferencesService;

    private MockMvc mockMvc;

    /**
     * Builds a simple JSON string for a PreferencesDTO.
     * Avoids needing ObjectMapper or any Jackson import.
     */
    private String toJson(int userId, String accentColor,
                          boolean warmTheme, boolean darkTheme,
                          boolean dyslexiaFont, boolean highContrastUi) {
        return String.format(
                "{\"userId\":%d,\"accentColor\":\"%s\",\"warmTheme\":%b," +
                        "\"darkTheme\":%b,\"dyslexiaFont\":%b,\"highContrastUi\":%b}",
                userId, accentColor, warmTheme, darkTheme, dyslexiaFont, highContrastUi
        );
    }

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new PreferencesController(preferencesService))
                .build();

        // Clean up test user 99 so each test starts fresh
        preferencesRepo.findByUserId(99).ifPresent(preferencesRepo::delete);
    }

    // ── POST ─────────────────────────────────────────────────────────────────

    @Test
    void post_createsPreferences_returns200() throws Exception {
        // Arrange
        String body = toJson(99, "#E66000", false, false, false, false);

        // Act & Assert
        mockMvc.perform(post("/api/v1/preferences")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(99))
                .andExpect(jsonPath("$.accentColor").value("#E66000"))
                .andExpect(jsonPath("$.warmTheme").value(false))
                .andExpect(jsonPath("$.darkTheme").value(false))
                .andExpect(jsonPath("$.dyslexiaFont").value(false))
                .andExpect(jsonPath("$.highContrastUi").value(false));
    }

    @Test
    void post_withNoBody_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/preferences")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    // ── GET ──────────────────────────────────────────────────────────────────

    @Test
    void get_returnsPreferences_afterPost() throws Exception {
        // Arrange — create the row first
        String body = toJson(99, "#3B82F6", true, false, true, false);
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));

        // Act & Assert
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(99))
                .andExpect(jsonPath("$.accentColor").value("#3B82F6"))
                .andExpect(jsonPath("$.warmTheme").value(true))
                .andExpect(jsonPath("$.dyslexiaFont").value(true));
    }

    @Test
    void get_returns404_whenNoPreferencesExist() throws Exception {
        // Arrange — user 99 cleaned in setUp
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }

    // ── PUT ──────────────────────────────────────────────────────────────────

    @Test
    void put_updatesPreferences_returns200() throws Exception {
        // Arrange — create first
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(toJson(99, "#E66000", false, false, false, false)));

        // Act — update
        mockMvc.perform(put("/api/v1/preferences/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(99, "#3B82F6", true, true, false, false)))
                // Assert
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accentColor").value("#3B82F6"))
                .andExpect(jsonPath("$.warmTheme").value(true))
                .andExpect(jsonPath("$.darkTheme").value(true));
    }

    @Test
    void put_returns404_whenNoPreferencesExist() throws Exception {
        mockMvc.perform(put("/api/v1/preferences/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(99, "#E66000", false, false, false, false)))
                .andExpect(status().isNotFound());
    }

    // ── DELETE ───────────────────────────────────────────────────────────────

    @Test
    void delete_removesPreferences_returns204() throws Exception {
        // Arrange — create first
        mockMvc.perform(post("/api/v1/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(toJson(99, "#E66000", false, false, false, false)));

        // Act
        mockMvc.perform(delete("/api/v1/preferences/99"))
                .andExpect(status().isNoContent());

        // Assert — row should be gone
        mockMvc.perform(get("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void delete_returns404_whenNoPreferencesExist() throws Exception {
        mockMvc.perform(delete("/api/v1/preferences/99"))
                .andExpect(status().isNotFound());
    }
}