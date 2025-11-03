const { EventEmitter } = require("events");
const { DEFAULT_SETTINGS } = require("../common/constants");
const { getCurrentMonthYear, formatDate } = require("../common/dateUtils");

class AppState extends EventEmitter {
  constructor() {
    super();
    const { month, year } = getCurrentMonthYear();
    this.state = {
      currentMonth: month,
      currentYear: year,
      selectedDate: formatDate(new Date()),
      settings: { ...DEFAULT_SETTINGS },
      events: {}
    };
  }

  setCurrentMonthYear(month, year) {
    this.state.currentMonth = month;
    this.state.currentYear = year;
    this.emit("monthYearChanged", { month, year });
  }

  getCurrentMonthYear() {
    return { month: this.state.currentMonth, year: this.state.currentYear };
  }

  setSelectedDate(dateString) {
    this.state.selectedDate = dateString;
    this.emit("selectedDateChanged", dateString);
  }

  getSelectedDate() {
    return this.state.selectedDate;
  }

  updateSettings(settings) {
    this.state.settings = { ...this.state.settings, ...settings };
    this.emit("settingsChanged", this.state.settings);
  }

  getSettings() {
    return this.state.settings;
  }

  setEvents(events) {
    this.state.events = { ...events };
    this.emit("eventsChanged", this.state.events);
  }

  getEvents() {
    return this.state.events;
  }
}

module.exports = AppState;
