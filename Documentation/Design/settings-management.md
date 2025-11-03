# Settings Management Detailed Plan

## Overview

The Settings Management class manages user preferences, loading and saving them to ensure consistent application behavior.

## Responsibilities

- Manage user preferences (start day, theme).
- Load/save settings.
- Apply settings to UI.

## Methods

- `loadSettings()`: Loads settings from file.
- `saveSettings(settings)`: Saves settings to file.
- `getSetting(key)`: Returns value for a setting key.
- `setSetting(key, value)`: Updates a setting and saves.

## Dependencies

- Data Persistence.

## Implementation Notes

- Default settings: `{startDay: 'monday', theme: 'light'}`.
- Validate setting values before saving.
- Allow resetting to defaults.
