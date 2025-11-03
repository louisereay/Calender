const { EventEmitter } = require("events");
const fs = require("fs/promises");
const path = require("path");
const { Storage } = require("@google-cloud/storage");
const {
  FILE_NAMES,
  CACHE_DIR,
  STORAGE,
  GOOGLE
} = require("../common/constants");

const ensureDirectory = async (dirPath) => {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
};

class DataPersistence extends EventEmitter {
  constructor(options = {}) {
    super();
    this.basePath = options.basePath || path.join(process.cwd(), CACHE_DIR);
    this.bucketName = options.bucketName || null;
    this.credentials = options.credentials || null;
    this.projectId = options.projectId || null;
    this.storage = null;
    this.autoSync = options.autoSync ?? true;
    this.pendingSync = new Set();
  }

  async init() {
    await ensureDirectory(this.basePath);
    if (this.credentials && this.bucketName) {
      this.storage = new Storage({
        credentials: this.credentials,
        projectId: this.projectId || this.credentials.project_id
      });
      this.emit("cloudConfigured", { bucketName: this.bucketName });
    }
  }

  getFilePath(fileName) {
    return path.join(this.basePath, fileName);
  }

  async loadData(fileName) {
    try {
      const filePath = this.getFilePath(fileName);
      const data = await fs.readFile(filePath, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      if (error.code === "ENOENT") {
        return null;
      }
      throw error;
    }
  }

  async saveData(fileName, data, options = {}) {
    const payload = JSON.stringify(data, null, 2);
    await ensureDirectory(this.basePath);
    const filePath = this.getFilePath(fileName);
    await fs.writeFile(filePath, payload, "utf-8");
    this.emit("localSaved", { fileName, filePath });

    if ((options.sync ?? this.autoSync) && this.storage) {
      this.pendingSync.add(fileName);
      await this.syncToCloud(fileName).catch((error) => {
        this.emit("syncError", { fileName, error });
      });
    }
  }

  async syncToCloud(fileName) {
    if (!this.storage || !this.bucketName) return false;
    const filePath = this.getFilePath(fileName);
    try {
      await this.storage.bucket(this.bucketName).upload(filePath, {
        destination: this.mapToObjectName(fileName),
        resumable: false
      });
      this.pendingSync.delete(fileName);
      this.emit("cloudSynced", { fileName });
      return true;
    } catch (error) {
      this.emit("syncError", { fileName, error });
      throw error;
    }
  }

  async syncFromCloud(fileName) {
    if (!this.storage || !this.bucketName) return null;
    const destination = this.getFilePath(fileName);
    try {
      const [exists] = await this.storage
        .bucket(this.bucketName)
        .file(this.mapToObjectName(fileName))
        .exists();
      if (!exists) return null;
      await ensureDirectory(path.dirname(destination));
      await this.storage
        .bucket(this.bucketName)
        .file(this.mapToObjectName(fileName))
        .download({ destination });
      this.emit("cloudDownloaded", { fileName });
      return this.loadData(fileName);
    } catch (error) {
      this.emit("syncError", { fileName, error });
      throw error;
    }
  }

  mapToObjectName(fileName) {
    switch (fileName) {
      case FILE_NAMES.EVENTS:
        return STORAGE.EVENTS_OBJECT;
      case FILE_NAMES.SETTINGS:
        return STORAGE.SETTINGS_OBJECT;
      case FILE_NAMES.TOKENS:
        return STORAGE.TOKENS_OBJECT;
      default:
        return fileName;
    }
  }

  async saveTokens(tokens) {
    await this.saveData(FILE_NAMES.TOKENS, tokens, { sync: false });
  }

  async loadTokens() {
    return this.loadData(FILE_NAMES.TOKENS);
  }

  async syncAllToCloud() {
    const tasks = [FILE_NAMES.EVENTS, FILE_NAMES.SETTINGS].map((file) =>
      this.syncToCloud(file).catch((error) => ({ error, file }))
    );
    return Promise.all(tasks);
  }

  async syncAllFromCloud() {
    const tasks = [FILE_NAMES.EVENTS, FILE_NAMES.SETTINGS].map((file) =>
      this.syncFromCloud(file).catch((error) => ({ error, file }))
    );
    return Promise.all(tasks);
  }

  updateCloudConfig({ bucketName, credentials, projectId }) {
    this.bucketName = bucketName;
    this.credentials = credentials;
    this.projectId = projectId;
    if (credentials && bucketName) {
      this.storage = new Storage({ credentials, projectId: projectId || credentials.project_id });
      this.emit("cloudConfigured", { bucketName });
    }
  }
}

module.exports = DataPersistence;
