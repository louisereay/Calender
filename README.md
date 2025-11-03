# CalendarApp

Electron-based calendar application featuring local event management, Google Calendar sync, and Google Cloud Storage persistence.

## Prerequisites

- Node.js 16+
- npm
- Google Cloud project with Calendar API and Cloud Storage enabled

## Environment Variables

Create a `.env` file with the following values:

```ini
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=urn:ietf:wg:oauth:2.0:oob
GOOGLE_APPLICATION_CREDENTIALS_PATH=path/to/service-account.json
GCS_BUCKET_NAME=your-bucket-name
GCP_PROJECT_ID=your-project-id
```

Alternatively, you can set `GOOGLE_APPLICATION_CREDENTIALS_JSON` to the raw JSON string.

## Install

```bash
npm install
```

## Run

```bash
npm start
```

## Test

```bash
npm test
```

## Notes

- Tokens are stored locally and not synced to Cloud Storage for security.
- Sync requires authentication via Google OAuth; follow the on-screen prompt to paste the authorization code.
- Data is cached under the Electron user data directory for offline use.
