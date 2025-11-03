const { contextBridge, ipcRenderer } = require("electron");

const invoke = (channel, ...args) => ipcRenderer.invoke(channel, ...args);

contextBridge.exposeInMainWorld("calendarAPI", {
  getState: () => invoke("app:get-state"),
  navigate: (direction) => invoke("calendar:navigate", direction),
  selectDate: (dateString) => invoke("calendar:select-date", dateString),
  getEvents: (date) => invoke("events:get", date),
  addEvent: (payload) => invoke("events:add", payload),
  updateEvent: (payload) => invoke("events:update", payload),
  deleteEvent: (payload) => invoke("events:delete", payload),
  updateSettings: (settings) => invoke("settings:update", settings),
  startLogin: () => invoke("auth:start"),
  completeLogin: (code) => invoke("auth:complete", code),
  logout: () => invoke("auth:logout"),
  runSync: () => invoke("sync:run"),
  openExternal: (url) => invoke("app:open-external", url),
  onStateUpdate: (callback) => ipcRenderer.on("state:update", (_event, state) => callback(state)),
  onSyncStatus: (callback) => ipcRenderer.on("sync:status", (_event, status) => callback(status))
});
