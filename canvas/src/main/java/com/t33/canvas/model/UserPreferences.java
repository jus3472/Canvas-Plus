package com.t33.canvas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

/**
 * JPA entity representing a row in the user_preferences table.
 *
 * Each user has at most one preferences row. The userId field is a
 * foreign key referencing the users table and must never be null.
 *
 * All boolean preference fields default to false so a freshly created
 * row represents a user who has not customized anything yet.
 */
@Entity
@Table(name = "user_preferences")
public class UserPreferences {

    /** Auto-incremented primary key managed by the database. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** Foreign key linking this preferences row to a user. Cannot be null. */
    @NotNull
    @Column(name = "user_id", nullable = false)
    private Integer userId;

    /**
     * Hex color code for the user's chosen UI accent color.
     * Must be a valid 6-digit hex string prefixed with '#' (e.g. "#E66000").
     * Nullable — null means the user has not set a custom accent color.
     */
    @Column(name = "accent_color")
    private String accentColor;

    /** Whether the user has enabled the warm color theme overlay. */
    @Column(name = "warm_theme")
    private Boolean warmTheme = false;

    /** Whether the user has enabled dark mode. */
    @Column(name = "dark_theme")
    private Boolean darkTheme = false;

    /** Whether the user has enabled the dyslexia-friendly font stack. */
    @Column(name = "dyslexia_font")
    private Boolean dyslexiaFont = false;

    /** Whether the user has enabled the high contrast UI mode. */
    @Column(name = "high_contrast_ui")
    private Boolean highContrastUi = false;

    // ── Getters and Setters ──────────────────────────────────────────────────

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String accentColor) { this.accentColor = accentColor; }

    public Boolean getWarmTheme() { return warmTheme; }
    public void setWarmTheme(Boolean warmTheme) { this.warmTheme = warmTheme; }

    public Boolean getDarkTheme() { return darkTheme; }
    public void setDarkTheme(Boolean darkTheme) { this.darkTheme = darkTheme; }

    public Boolean getDyslexiaFont() { return dyslexiaFont; }
    public void setDyslexiaFont(Boolean dyslexiaFont) { this.dyslexiaFont = dyslexiaFont; }

    public Boolean getHighContrastUi() { return highContrastUi; }
    public void setHighContrastUi(Boolean highContrastUi) { this.highContrastUi = highContrastUi; }
}