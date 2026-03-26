package com.t33.canvas.dto;

/**
 * Data Transfer Object for user preferences.
 *
 * This record is used to transfer preference data between the
 * controller and service layers, and is serialized to/from JSON
 * in HTTP request and response bodies.
 *
 * Using a record ensures immutability — once created, a DTO's
 * values cannot be changed, which prevents accidental mutation
 * between layers.
 *
 * Field names here must match the JSON keys sent by the frontend
 * (e.g. Preferences.jsx) and returned in API responses.
 */
public record PreferencesDTO(
        /** The ID of the user these preferences belong to. */
        Integer userId,

        /**
         * Hex color string for the user's accent color (e.g. "#E66000").
         * Nullable — null means no custom color has been set.
         */
        String accentColor,

        /** Whether the warm color theme is enabled. */
        Boolean warmTheme,

        /** Whether dark mode is enabled. */
        Boolean darkTheme,

        /** Whether the dyslexia-friendly font is enabled. */
        Boolean dyslexiaFont,

        /** Whether high contrast UI mode is enabled. */
        Boolean highContrastUi
) {}