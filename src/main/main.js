const path = require("path");
const fs = require("fs");
const { app, BrowserWindow, ipcMain, shell } = require("electron");
const dotenv = require("dotenv");
const AppState = require("./appState");
const DataPersistence = require("./dataPersistence");
const EventManager = require("./eventManager");
const SettingsManager = require("./settingsManager");
const AuthManager = require("./authManager");
const SyncManager = require("./syncManager");
const {
  APP_TITLE,
  FILE_NAMES,
  CACHE_DIR
} = require("../common/constants");
const { getVersion } = require("../common/version");
const { shiftMonth, generateCalendarMatrix } = require("../common/dateUtils");

dotenv.config();

let mainWindow = null;
let appState = null;
let persistence = null;
let eventManager = null;
let settingsManager = null;
let authManager = null;
let syncManager = null;

const loadServiceAccountCredentials = () => {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
    try {
      return JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
    } catch (error) {
      console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON", error);
    }
  }
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credentialsPath && fs.existsSync(credentialsPath)) {
    try {
      const raw = fs.readFileSync(credentialsPath, "utf-8");
      return JSON.parse(raw);
    } catch (error) {
      console.error("Failed to load Google credentials from file", error);
    }
  }
  return null;
};

const createStateSnapshot = () => {
  const monthYear = appState.getCurrentMonthYear();
  const settings = appState.getSettings();
  return {
    monthYear,
    selectedDate: appState.getSelectedDate(),
    settings,
    events: appState.getEvents(),
    calendarMatrix: generateCalendarMatrix(monthYear.year, monthYear.month, settings.startDay),
    version: getVersion(),
    isAuthenticated: authManager?.isAuthenticated?.() ?? false,
    authConfigured: authManager?.isConfigured?.() ?? false
  };
};

const broadcastState = () => {
  if (!mainWindow) return;
  mainWindow.webContents.send("state:update", createStateSnapshot());
};

const setupEventManager = () => {
  const persistEvents = async () => {
    const events = eventManager.getAllEvents();
    appState.setEvents(events);
    try {
      await persistence.saveData(FILE_NAMES.EVENTS, events);
    } catch (error) {
      console.error("Failed to save events", error);
    }
    broadcastState();
  };

  ["eventAdded", "eventRemoved", "eventUpdated", "eventsReplaced"].forEach((eventName) => {
    eventManager.on(eventName, persistEvents);
  });
};

const setupSettingsManager = async () => {
  const settings = await settingsManager.loadSettings();
  appState.updateSettings(settings);
  broadcastState();
};

const setupAuthManager = async () => {
  try {
    await authManager.loadTokens();
  } catch (error) {
    console.error("Failed to load auth tokens", error);
  }
};

const createServices = async () => {
  appState = new AppState();
  const basePath = path.join(app.getPath("userData"), CACHE_DIR);
  const credentials = loadServiceAccountCredentials();
  persistence = new DataPersistence({
    basePath,
    bucketName: process.env.GCS_BUCKET_NAME,
    credentials,
    projectId: process.env.GCP_PROJECT_ID
  });
  await persistence.init();

  const cachedEvents = (await persistence.loadData(FILE_NAMES.EVENTS)) || {};
  eventManager = new EventManager(cachedEvents);
  appState.setEvents(cachedEvents);

  settingsManager = new SettingsManager(persistence);
  await setupSettingsManager();

  authManager = new AuthManager(persistence, {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI
  });
  await setupAuthManager();

  if (authManager.isConfigured()) {
    syncManager = new SyncManager({ authManager, eventManager, persistence });
  } else {
    syncManager = null;
  }

  setupEventManager();

  broadcastState();
};

const createWindow = async () => {
  await createServices();

  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: `${APP_TITLE} v${getVersion()}`
  });

  await mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  broadcastState();
};

ipcMain.handle("app:get-state", () => {
  return createStateSnapshot();
});

ipcMain.handle("calendar:navigate", async (_event, direction) => {
  const { month, year } = appState.getCurrentMonthYear();
  const delta = direction === "next" ? 1 : direction === "prev" ? -1 : 0;
  const next = shiftMonth(year, month, delta);
  appState.setCurrentMonthYear(next.month, next.year);
  broadcastState();
  return createStateSnapshot();
});

ipcMain.handle("calendar:select-date", (_event, dateString) => {
  appState.setSelectedDate(dateString);
  broadcastState();
  return createStateSnapshot();
});

ipcMain.handle("events:get", (_event, date) => {
  return eventManager.getEvents(date);
});

ipcMain.handle("events:add", async (_event, payload) => {
  const { date, event } = payload;
  const eventId = eventManager.addEvent(date, event);
  return { id: eventId };
});

ipcMain.handle("events:update", async (_event, payload) => {
  const { date, eventId, updates } = payload;
  const success = eventManager.editEvent(date, eventId, updates);
  return { success };
});

ipcMain.handle("events:delete", async (_event, payload) => {
  const { date, eventId } = payload;
  const success = eventManager.removeEvent(date, eventId);
  return { success };
});

ipcMain.handle("settings:update", async (_event, settings) => {
  await settingsManager.saveSettings(settings);
  appState.updateSettings(settingsManager.getAllSettings());
  broadcastState();
  return appState.getSettings();
});

ipcMain.handle("auth:start", () => {
  if (!authManager?.isConfigured()) {
    throw new Error("Google OAuth not configured");
  }
  return authManager.generateAuthUrl();
});

ipcMain.handle("auth:complete", async (_event, code) => {
  if (!authManager?.isConfigured()) {
    throw new Error("Google OAuth not configured");
  }
  await authManager.completeLogin(code);
  if (!syncManager) {
    syncManager = new SyncManager({ authManager, eventManager, persistence });
  }
  broadcastState();
  return { success: true };
});

ipcMain.handle("auth:logout", async () => {
  if (!authManager?.isConfigured()) {
    return { success: true };
  }
  await authManager.logout();
  broadcastState();
  return { success: true };
});

ipcMain.handle("sync:run", async () => {
  if (!authManager?.isConfigured()) {
    throw new Error("Google OAuth not configured");
  }
  if (!syncManager) {
    syncManager = new SyncManager({ authManager, eventManager, persistence });
  }
  if (!authManager?.isAuthenticated()) {
    throw new Error("User not authenticated");
  }
  try {
    if (mainWindow) {
      mainWindow.webContents.send("sync:status", { status: "running" });
    }
    const result = await syncManager.syncEvents();
    if (mainWindow) {
      mainWindow.webContents.send("sync:status", { status: "completed", fetched: Object.keys(result).length });
    }
    return { success: true };
  } catch (error) {
    if (mainWindow) {
      mainWindow.webContents.send("sync:status", { status: "error", message: error.message });
    }
    throw error;
  }
});

ipcMain.handle("app:open-external", (_event, url) => {
  if (url) {
    shell.openExternal(url);
  }
});

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
