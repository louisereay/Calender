# Prerequisites and Setup Guide

## Overview

This guide outlines the minimum requirements and steps to set up the development environment for the calendar application.

## Prerequisites

### System Requirements

- **Operating System**: Windows 10+, macOS 10.14+, or Linux (Ubuntu 18.04+).
- **Hardware**: 2GB RAM, 500MB disk space; low-end hardware may experience slowdowns.

### Software Requirements

- **Node.js**: Version 16.0.0 or higher (LTS recommended).
- **npm**: Comes with Node.js; version 7.0.0+.
- **Git**: For version control.

### Dependencies

- **electron**: ^22.0.0
- **electron-builder**: ^23.0.0 (for packaging)
- **jest**: ^29.0.0 (for testing)
- **googleapis**: ^118.0.0 (for Google Calendar API)

## Setup Steps

1. **Install Node.js**: Download from nodejs.org; verify with `node --version`.
2. **Clone Repository**: `git clone <repo-url>`; navigate to project folder.
3. **Set up Google API**:
   - Go to Google Cloud Console, create a project.
   - Enable Google Calendar API and Cloud Storage API.
   - Create OAuth 2.0 credentials (Client ID and Secret).
   - Create a Cloud Storage bucket for user data.
   - Download credentials.json and place in src/.
4. **Install Dependencies**: Run `npm install` to install packages from package.json.
5. **Project Structure**:
   - `src/`: Source code (main.js, renderer/, components/)
   - `test/`: Unit tests
   - `build/`: Build outputs
6. **Run Development**: `npm start` to launch Electron app.
7. **Build for Production**: `npm run build` to create executables.

## Initial Project Scaffolding Commands

- `mkdir calendar-app && cd calendar-app`
- `npm init -y`
- `npm install electron electron-builder --save-dev`
- `mkdir src test`
- Create `src/main.js` for Electron main process.
- Create `src/index.html` and `src/renderer.js` for UI.
