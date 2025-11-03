const { DEFAULT_SETTINGS, FILE_NAMES } = require("../common/constants");

class SettingsManager {
  constructor(persistence) {
    this.persistence = persistence;
    this.settings = { ...DEFAULT_SETTINGS };
  }

  async loadSettings() {
    const data = await this.persistence.loadData(FILE_NAMES.SETTINGS);
    if (data) {
      this.settings = { ...DEFAULT_SETTINGS, ...data };
    }
    return this.settings;
  }

  getSetting(key) {
    return this.settings[key];
  }

  async setSetting(key, value) {
    this.settings[key] = value;
    await this.persistence.saveData(FILE_NAMES.SETTINGS, this.settings);
    return this.settings;
  }

  async saveSettings(settings) {
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    await this.persistence.saveData(FILE_NAMES.SETTINGS, this.settings);
    return this.settings;
  }

  getAllSettings() {
    return { ...this.settings };
  }
}

module.exports = SettingsManager;
