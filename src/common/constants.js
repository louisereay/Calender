// Shared application constants
module.exports = {
  APP_TITLE: "CalendarApp",
  DEFAULT_SETTINGS: {
    startDay: "sunday",
    theme: "light"
  },
  FILE_NAMES: {
    EVENTS: "events.json",
    SETTINGS: "settings.json",
    TOKENS: "tokens.json"
  },
  CACHE_DIR: "cache",
  STORAGE: {
    EVENTS_OBJECT: "events.json",
    SETTINGS_OBJECT: "settings.json",
    TOKENS_OBJECT: "tokens.json"
  },
  GOOGLE: {
    CALENDAR_READONLY_SCOPE: "https://www.googleapis.com/auth/calendar.readonly",
    CLOUD_STORAGE_SCOPE: "https://www.googleapis.com/auth/devstorage.read_write",
    OAUTH_REDIRECT_URI: "urn:ietf:wg:oauth:2.0:oob"
  },
  SYNC: {
    DEBOUNCE_MS: 1000,
    MAX_SYNC_ITEMS: 1000
  }
};
