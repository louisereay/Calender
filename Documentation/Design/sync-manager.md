# Sync Manager Detailed Plan

## Overview

The Sync Manager fetches events from Google Calendar and merges them into the local event store.

## Responsibilities

- Fetch events from Google Calendar API.
- Map Google events to local format.
- Merge with existing local events (avoid duplicates).
- Handle sync conflicts and user preferences.

## Methods

- `syncEvents()`: Downloads and merges Google events.
- `fetchGoogleEvents(start, end)`: Retrieves events from Google API.
- `mergeEvents(googleEvents)`: Combines with local events.
- `resolveConflicts()`: Handles overlapping events.
- `getLastSyncTime()`: Returns timestamp of last sync.

## Dependencies

- Auth Manager for API client, Event Manager for storage.

## Implementation Notes

- Sync on user request; incremental updates possible.
- Mark synced events as read-only or distinguishable.
- Handle API rate limits and errors.
