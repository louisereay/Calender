const { v4: uuid } = require("uuid");
const EventEmitter = require("events");
const { parseDate } = require("../common/dateUtils");

class EventManager extends EventEmitter {
  constructor(initialEvents = {}) {
    super();
    this.events = { ...initialEvents };
  }

  validateEvent(event) {
    if (!event) return false;
    if (typeof event.title !== "string" || event.title.trim().length === 0) return false;
    if (typeof event.description !== "string") return false;
    if (!event.date || Number.isNaN(parseDate(event.date))) return false;
    return true;
  }

  addEvent(date, eventInput) {
    const event = {
      id: uuid(),
      ...eventInput
    };

    if (!this.validateEvent(event)) {
      throw new Error("Invalid event");
    }

    if (!this.events[date]) {
      this.events[date] = [];
    }
    this.events[date].push(event);
    this.emit("eventAdded", { date, event });
    return event.id;
  }

  getEvents(date) {
    return [...(this.events[date] || [])];
  }

  removeEvent(date, eventId) {
    if (!this.events[date]) return false;
    const index = this.events[date].findIndex((event) => event.id === eventId);
    if (index === -1) return false;
    const [removed] = this.events[date].splice(index, 1);
    if (this.events[date].length === 0) {
      delete this.events[date];
    }
    this.emit("eventRemoved", { date, event: removed });
    return true;
  }

  editEvent(date, eventId, updatedFields) {
    if (!this.events[date]) return false;
    const event = this.events[date].find((item) => item.id === eventId);
    if (!event) return false;
    const nextEvent = { ...event, ...updatedFields };
    if (!this.validateEvent(nextEvent)) {
      throw new Error("Invalid event update");
    }
    Object.assign(event, nextEvent);
    this.emit("eventUpdated", { date, event });
    return true;
  }

  replaceAll(events) {
    this.events = { ...events };
    this.emit("eventsReplaced", this.events);
  }

  getAllEvents() {
    return { ...this.events };
  }
}

module.exports = EventManager;
