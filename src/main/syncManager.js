const { EventEmitter } = require("events");
const { google } = require("googleapis");
const { formatDate } = require("../common/dateUtils");
const { SYNC, FILE_NAMES } = require("../common/constants");

class SyncManager extends EventEmitter {
  constructor({ authManager, eventManager, persistence }) {
    super();
    this.authManager = authManager;
    this.eventManager = eventManager;
    this.persistence = persistence;
    this.calendar = google.calendar({ version: "v3", auth: this.authManager.getAuthClient() });
  }

  async fetchGoogleEvents({ timeMin, timeMax } = {}) {
    await this.authManager.refreshTokenIfNeeded();
    const client = this.authManager.getAuthClient();
    this.calendar = google.calendar({ version: "v3", auth: client });
    const response = await this.calendar.events.list({
      calendarId: "primary",
      singleEvents: true,
      maxResults: SYNC.MAX_SYNC_ITEMS,
      orderBy: "startTime",
      timeMin: timeMin || new Date(2000, 0, 1).toISOString(),
      timeMax: timeMax || new Date(2100, 0, 1).toISOString()
    });
    return response.data.items || [];
  }

  normalizeEvent(googleEvent) {
    const start = googleEvent.start?.dateTime || googleEvent.start?.date;
    const date = start ? formatDate(new Date(start)) : null;
    return {
      id: googleEvent.id,
      title: googleEvent.summary || "Untitled",
      description: googleEvent.description || "",
      date,
      isSynced: true
    };
  }

  mergeEvents(googleEvents, localEvents) {
    const merged = { ...localEvents };
    googleEvents.forEach((item) => {
      const event = this.normalizeEvent(item);
      if (!event.date) return;
      if (!merged[event.date]) {
        merged[event.date] = [];
      }
      const exists = merged[event.date].some((localEvent) => localEvent.id === event.id);
      if (!exists) {
        merged[event.date].push(event);
      }
    });
    return merged;
  }

  async syncEvents() {
    this.emit("syncStarted");
    const googleEvents = await this.fetchGoogleEvents();
    const localEvents = this.eventManager.getAllEvents();
    const mergedEvents = this.mergeEvents(googleEvents, localEvents);
    this.eventManager.replaceAll(mergedEvents);
  await this.persistence.saveData(FILE_NAMES.EVENTS, mergedEvents);
    this.emit("syncCompleted", { fetched: googleEvents.length });
    return mergedEvents;
  }
}

module.exports = SyncManager;
