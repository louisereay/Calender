# API Reference for Google Services

## Overview

This document provides a brief reference for the Google APIs used in the calendar application, specifically Google Calendar API and Google Cloud Storage API. These are accessed via the `googleapis` Node.js library.

## Google Calendar API

### Calendar API Authentication

- **OAuth 2.0 Flow**: Uses `google.auth.OAuth2` for login and token management.
- **Scopes**: `https://www.googleapis.com/auth/calendar.readonly` for read access to calendars.

### Key Endpoints and Methods

- **List Calendars**: `calendar.calendars.list()` - Retrieves user's calendar list.
  - Parameters: None (uses authenticated client).
  - Response: Array of calendar objects with id, summary, etc.

- **Get Events**: `calendar.events.list(calendarId, options)` - Fetches events from a specific calendar.
  - Parameters:
    - `calendarId`: String (e.g., 'primary' for main calendar).
    - `options`: Object with `timeMin`, `timeMax`, `singleEvents`, etc.
  - Response: Events array with id, summary, start/end dates, description.

- **Insert Event**: `calendar.events.insert(calendarId, event)` - Creates a new event (not used for sync, but could be for future features).
  - Parameters: `calendarId`, `event` object.
  - Response: Created event object.

### Usage in Calendar Sync

- Sync Manager uses `list` and `events.list` to fetch and merge Google Calendar events.
- Auth Manager handles OAuth flow to obtain credentials.

## Google Cloud Storage API

### Cloud Storage Authentication

- **OAuth 2.0 Flow**: Same as Calendar API, with scope `https://www.googleapis.com/auth/devstorage.read_write`.
- **Bucket Setup**: User provides bucket name; app assumes bucket exists.

### Key Operations

- **Upload File**: `storage.bucket(bucketName).file(fileName).save(data, options)` - Uploads data to GCS.
  - Parameters:
    - `bucketName`: String.
    - `fileName`: String (e.g., 'events.json').
    - `data`: Buffer or string.
    - `options`: Object with metadata, contentType, etc.
  - Response: Promise resolving on success.

- **Download File**: `storage.bucket(bucketName).file(fileName).download(options)` - Downloads file from GCS.
  - Parameters: `bucketName`, `fileName`.
  - Response: Buffer containing file data.

- **Check File Exists**: `storage.bucket(bucketName).file(fileName).exists()` - Verifies if file exists.
  - Response: Boolean.

- **Delete File**: `storage.bucket(bucketName).file(fileName).delete()` - Removes file from GCS (for cleanup).

### Usage in Data Persistence

- Data Persistence uses upload/download for syncing events and settings to cloud.
- Local cache is used when offline; sync retries on reconnect.

## Error Handling

- All API calls wrapped in try/catch; handle 401 (unauth), 403 (quota), 404 (not found), 500 (server error).
- Exponential backoff for rate limits.
- User notifications for sync failures.

## Rate Limits and Quotas

- Calendar API: 1 billion queries/day free; 10,000 queries/100 seconds per user.
- Cloud Storage: 5 TB/month free; 50,000 operations/day free.
- Monitor usage; inform users if approaching limits.

For full API documentation, refer to [Google Calendar API Docs](https://developers.google.com/calendar/api) and [Cloud Storage API Docs](https://cloud.google.com/storage/docs/apis).
