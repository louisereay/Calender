'use strict';

const https = require('https');
const http = require('http');

const createGlobalProxyAgent = () => {
  return {
    HTTP_PROXY: process.env.GLOBAL_AGENT_HTTP_PROXY || null,
    HTTPS_PROXY: process.env.GLOBAL_AGENT_HTTPS_PROXY || null,
    NO_PROXY: process.env.GLOBAL_AGENT_NO_PROXY || null
  };
};

const bootstrap = () => {
  // No proxy configuration by default; function kept for API compatibility.
  return {
    httpGlobalAgent: http.globalAgent,
    httpsGlobalAgent: https.globalAgent,
    proxies: createGlobalProxyAgent()
  };
};

module.exports = {
  bootstrap,
  createGlobalProxyAgent
};
