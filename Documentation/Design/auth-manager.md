# Auth Manager Detailed Plan

## Overview

The Auth Manager handles Google OAuth 2.0 authentication, token storage, and refresh for accessing Google Calendar API.

## Responsibilities

- Initiate OAuth flow for Google login.
- Store and refresh access tokens securely.
- Check authentication status.
- Handle logout and token revocation.

## Methods

- `login()`: Opens browser for OAuth consent, retrieves tokens.
- `logout()`: Revokes tokens and clears storage.
- `isAuthenticated()`: Checks if valid tokens exist.
- `refreshToken()`: Refreshes expired access token.
- `getAuthClient()`: Returns authenticated Google API client.

## Dependencies

- googleapis library, Data Persistence for token storage.

## Implementation Notes

- Use Electron's shell to open OAuth URL.
- Store tokens encrypted in JSON.
- Handle token expiry and auto-refresh.
