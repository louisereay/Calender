const { EventEmitter } = require("events");
const { google } = require("googleapis");
const {
  GOOGLE,
  FILE_NAMES
} = require("../common/constants");

class AuthManager extends EventEmitter {
  constructor(persistence, options = {}) {
    super();
    this.persistence = persistence;
    this.clientId = options.clientId || process.env.GOOGLE_CLIENT_ID;
    this.clientSecret = options.clientSecret || process.env.GOOGLE_CLIENT_SECRET;
    this.redirectUri = options.redirectUri || process.env.GOOGLE_REDIRECT_URI || GOOGLE.OAUTH_REDIRECT_URI;
    this.scopes = options.scopes || [GOOGLE.CALENDAR_READONLY_SCOPE, GOOGLE.CLOUD_STORAGE_SCOPE];
    this.oauth2Client = null;
    this.tokens = null;
    this.configured = Boolean(this.clientId && this.clientSecret);
  }

  ensureClient() {
    if (!this.configured) {
      throw new Error("Google OAuth credentials not configured");
    }
    if (!this.oauth2Client) {
      this.oauth2Client = new google.auth.OAuth2(this.clientId, this.clientSecret, this.redirectUri);
      if (this.tokens) {
        this.oauth2Client.setCredentials(this.tokens);
      }
    }
    return this.oauth2Client;
  }

  async loadTokens() {
    const tokens = await this.persistence.loadTokens();
    if (tokens) {
      this.tokens = tokens;
      if (this.oauth2Client) {
        this.oauth2Client.setCredentials(tokens);
      }
      this.emit("tokensLoaded", tokens);
    }
    return tokens;
  }

  isConfigured() {
    return this.configured;
  }

  generateAuthUrl() {
    const client = this.ensureClient();
    return client.generateAuthUrl({
      access_type: "offline",
      scope: this.scopes,
      prompt: "consent"
    });
  }

  async completeLogin(code) {
    const client = this.ensureClient();
    const { tokens } = await client.getToken(code);
    this.tokens = tokens;
    client.setCredentials(tokens);
    await this.persistence.saveTokens(tokens);
    this.emit("loginSuccess", tokens);
    return tokens;
  }

  async refreshTokenIfNeeded() {
    if (!this.tokens) await this.loadTokens();
    const client = this.ensureClient();
    if (!this.tokens) return null;
    const expiry = this.tokens.expiry_date;
    if (!expiry || expiry - Date.now() > 60 * 1000) {
      return this.tokens;
    }
    const { credentials } = await client.refreshAccessToken();
    this.tokens = credentials;
    await this.persistence.saveTokens(credentials);
    this.emit("tokenRefreshed", credentials);
    return credentials;
  }

  isAuthenticated() {
    return Boolean(this.tokens && this.tokens.access_token);
  }

  async logout() {
    if (!this.tokens) return;
    const client = this.ensureClient();
    try {
      await client.revokeToken(this.tokens.access_token);
    } catch (error) {
      this.emit("logoutError", error);
    }
    this.tokens = null;
    await this.persistence.saveTokens(null);
    this.emit("logout");
  }

  getAuthClient() {
    const client = this.ensureClient();
    if (this.tokens) {
      client.setCredentials(this.tokens);
    }
    return client;
  }
}

module.exports = AuthManager;
