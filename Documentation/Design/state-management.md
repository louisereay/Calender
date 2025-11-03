# State Management Detailed Plan

## Overview

The State Management class maintains the application's current state, providing centralized access to month/year, selected date, and settings.

## Responsibilities

- Maintain the current application state (month, year, selected date, settings).
- Provide getters/setters for state changes.
- Notify components of state updates.

## Methods

- `setCurrentMonthYear(month, year)`: Updates and validates month/year.
- `getCurrentMonthYear()`: Returns current month/year.
- `setSelectedDate(date)`: Sets the selected date.
- `getSelectedDate()`: Returns selected date.
- `updateSettings(settings)`: Merges new settings into state.

## Dependencies

- None direct; used by other components.

## Implementation Notes

- Use a simple object or class with event emitters for notifications.
- Ensure thread-safety if used across Electron processes.
- Persist state across sessions if needed.
