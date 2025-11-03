const api = window.calendarAPI;

if (!api) {
  console.error("calendarAPI bridge not available. Check preload script load errors.");
  const warning = document.createElement("div");
  warning.textContent = "Calendar bridge failed to load. Check console for details.";
  warning.style.color = "red";
  warning.style.padding = "1rem";
  document.body.prepend(warning);
  throw new Error("calendarAPI bridge unavailable");
}

const dom = {
  title: document.getElementById("app-title"),
  version: document.getElementById("app-version"),
  currentMonth: document.getElementById("current-month"),
  calendarGrid: document.getElementById("calendar-grid"),
  selectedDateLabel: document.getElementById("selected-date-label"),
  eventsList: document.getElementById("events-list"),
  eventForm: document.getElementById("event-form"),
  eventTitle: document.getElementById("event-title"),
  eventDescription: document.getElementById("event-description"),
  startDay: document.getElementById("start-day"),
  theme: document.getElementById("theme"),
  loginButton: document.getElementById("login-btn"),
  logoutButton: document.getElementById("logout-btn"),
  syncButton: document.getElementById("sync-btn"),
  syncStatus: document.getElementById("sync-status"),
  prevMonth: document.getElementById("prev-month"),
  nextMonth: document.getElementById("next-month")
};

let appState = null;

const formatMonthYear = ({ month, year }) => {
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(year, month, 1));
};

const isWeekend = (index, startDay) => {
  if (startDay === "monday") {
    return index === 5 || index === 6;
  }
  return index === 0 || index === 6;
};

const pad = (value) => value.toString().padStart(2, "0");

const formatDate = (date) => {
  if (!(date instanceof Date)) {
    return "";
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const updateTheme = (theme) => {
  document.body.classList.toggle("dark", theme === "dark");
};

const renderCalendar = () => {
  const { monthYear, settings, events, calendarMatrix = [] } = appState;
  dom.currentMonth.textContent = formatMonthYear(monthYear);

  dom.calendarGrid.innerHTML = "";

  const weekdayLabels = settings.startDay === "monday"
    ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  weekdayLabels.forEach((label) => {
    const headerCell = document.createElement("div");
    headerCell.className = "calendar-cell header";
    headerCell.textContent = label;
    dom.calendarGrid.appendChild(headerCell);
  });

  calendarMatrix.forEach((week) => {
    week.forEach((day, index) => {
      const cell = document.createElement("div");
      cell.classList.add("calendar-cell");
      if (day === null) {
        cell.classList.add("empty");
        dom.calendarGrid.appendChild(cell);
        return;
      }

      const dateString = formatDate(new Date(monthYear.year, monthYear.month, day));
      cell.dataset.date = dateString;

      const number = document.createElement("span");
      number.className = "date-number";
      number.textContent = day;
      cell.appendChild(number);

      if (events[dateString]?.length) {
        const indicator = document.createElement("span");
        indicator.className = "event-indicator";
        cell.appendChild(indicator);
      }

      if (isWeekend(index, settings.startDay)) {
        cell.classList.add("weekend");
      }

      if (dateString === appState.selectedDate) {
        cell.classList.add("selected");
      }

      const today = new Date();
      if (
        today.getFullYear() === monthYear.year &&
        today.getMonth() === monthYear.month &&
        today.getDate() === day
      ) {
        cell.classList.add("today");
      }

      cell.addEventListener("click", () => handleDateClick(dateString));
      dom.calendarGrid.appendChild(cell);
    });
  });
};

const renderEvents = async () => {
  const events = await api.getEvents(appState.selectedDate);
  dom.eventsList.innerHTML = "";
  events.forEach((event) => {
    const item = document.createElement("li");
    item.innerHTML = `<span>${event.title}</span>`;
    const actions = document.createElement("div");
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", async () => {
      await api.deleteEvent({ date: appState.selectedDate, eventId: event.id });
      await refreshState();
    });
    actions.appendChild(deleteBtn);
    item.appendChild(actions);
    dom.eventsList.appendChild(item);
  });
};

const renderSettings = () => {
  dom.startDay.value = appState.settings.startDay;
  dom.theme.value = appState.settings.theme;
  updateTheme(appState.settings.theme);
};

const renderAuthState = () => {
  const isAuthenticated = appState.isAuthenticated;
  const isConfigured = appState.authConfigured;

  dom.loginButton.classList.toggle("hidden", isAuthenticated);
  dom.logoutButton.classList.toggle("hidden", !isConfigured || !isAuthenticated);

  dom.loginButton.disabled = !isConfigured;
  dom.logoutButton.disabled = !isConfigured;
  dom.syncButton.disabled = !isConfigured || !isAuthenticated;

  const tooltip = isConfigured
    ? ""
    : "Google OAuth credentials are not configured. Set up environment variables to enable sign-in.";
  dom.loginButton.title = tooltip;
  dom.logoutButton.title = tooltip;
  dom.syncButton.title = isConfigured ? "" : tooltip;
};

const updateSelectedDateLabel = () => {
  dom.selectedDateLabel.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date(appState.selectedDate));
};

const renderAll = async () => {
  dom.version.textContent = `v${appState.version}`;
  renderSettings();
  renderCalendar();
  updateSelectedDateLabel();
  await renderEvents();
  renderAuthState();
};

const refreshState = async () => {
  appState = await api.getState();
  await renderAll();
};

const handleDateClick = async (dateString) => {
  await api.selectDate(dateString);
  appState.selectedDate = dateString;
  await renderAll();
};

dom.prevMonth.addEventListener("click", async () => {
  await api.navigate("prev");
  await refreshState();
});

dom.nextMonth.addEventListener("click", async () => {
  await api.navigate("next");
  await refreshState();
});

dom.eventForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    date: appState.selectedDate,
    event: {
      title: dom.eventTitle.value,
      description: dom.eventDescription.value,
      date: appState.selectedDate
    }
  };
  await api.addEvent(payload);
  dom.eventForm.reset();
  await refreshState();
});

dom.startDay.addEventListener("change", async () => {
  await api.updateSettings({ ...appState.settings, startDay: dom.startDay.value });
  await refreshState();
});

dom.theme.addEventListener("change", async () => {
  await api.updateSettings({ ...appState.settings, theme: dom.theme.value });
  await refreshState();
});

dom.loginButton.addEventListener("click", async () => {
  if (!appState.authConfigured) {
    window.alert("Google OAuth is not configured. Please set the required environment variables and restart the app.");
    return;
  }
  const authUrl = await api.startLogin();
  await api.openExternal(authUrl);
  const code = window.prompt("Enter the authorization code provided by Google:");
  if (code) {
    await api.completeLogin(code.trim());
    await refreshState();
  }
});

dom.logoutButton.addEventListener("click", async () => {
  if (!appState.authConfigured) {
    return;
  }
  await api.logout();
  await refreshState();
});

dom.syncButton.addEventListener("click", async () => {
  if (!appState.authConfigured) {
    window.alert("Sync is unavailable because Google OAuth is not configured.");
    return;
  }
  dom.syncStatus.textContent = "Syncing...";
  try {
    await api.runSync();
  } catch (error) {
    dom.syncStatus.textContent = `Sync failed: ${error.message}`;
  }
});

api.onStateUpdate(async (state) => {
  appState = state;
  await renderAll();
});

api.onSyncStatus((status) => {
  if (status.status === "running") {
    dom.syncStatus.textContent = "Syncing...";
  } else if (status.status === "completed") {
    dom.syncStatus.textContent = "Sync complete";
  } else if (status.status === "error") {
    dom.syncStatus.textContent = `Sync error: ${status.message}`;
  }
});

window.addEventListener("DOMContentLoaded", async () => {
  await refreshState();
});
