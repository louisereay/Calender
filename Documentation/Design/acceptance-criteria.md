# Acceptance Criteria

## Overview

This document defines "done" criteria for each major feature in the calendar application.

## Calendar Display

- Calendar renders a 7x6 grid for the current month.
- Days are correctly positioned based on start day setting.
- Current date is highlighted in bold/blue.
- Weekends are visually distinct (e.g., gray background).
- Navigation buttons update month/year accurately.

## Date Highlighting

- Today's date is always highlighted, even when navigating.
- Highlight persists across app restarts.

## Navigation

- Previous/Next buttons change month correctly, wrapping years.
- Keyboard arrows (Left/Right) navigate months.
- Month/Year display updates immediately.

## Starting Day Customization

- Setting toggles between Sunday/Monday start.
- Grid adjusts layout without data loss.
- Persists across sessions.

## Event Management

- Add event: Form accepts title, description, date; saves to JSON.
- Edit event: Existing fields pre-filled; updates save.
- Delete event: Confirmation dialog; removes from storage.
- View events: Clicking date shows popup with list.

## Styling

- Weekdays/weekends differentiated.
- Events marked on dates (e.g., dot or icon).
- Themes apply light/dark backgrounds/text.

## Settings

- Start day and theme options saved.
- Changes apply immediately to UI.
- Reset to defaults available.

## Data Persistence

- Events/settings load on startup.
- Changes save automatically.
- Files are valid JSON; backups created.

## Detailed View

- Day click opens modal with event list.
- Add/Edit forms in modal.
- Modal closes on save/cancel.

## Overall App

- Launches without errors.
- Responsive to window resize.
- Keyboard accessible (Tab, Enter).
- No crashes on invalid inputs.

## Google OAuth Login

- Login button opens Google consent screen.
- Successful login stores tokens; shows logged-in status.
- Logout revokes tokens and clears data.

## Google Calendar Sync

- Sync button fetches events from Google Calendar.
- Events merge into local calendar without duplicates.
- Synced events display with indicator.
- Sync progress shown; errors handled gracefully.

## Cloud Storage Sync

- Changes save to cloud automatically when online.
- Local cache loads on startup; syncs in background.
- Offline changes sync on reconnect.
- Cross-device sync works via shared cloud storage.
