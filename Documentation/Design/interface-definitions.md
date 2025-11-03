# Interface Definitions

## Overview

This document outlines the API contracts, method signatures, input/output types, and communication protocols between components to ensure smooth integration in the calendar application.

## Component Interfaces

### Calendar Component

- **Class**: `CalendarWidget`
- **Methods**:
  - `renderMonth(year: number, month: number): string` - Returns HTML string for the calendar grid.
  - `navigatePrev(): void` - Updates internal state and triggers re-render.
  - `navigateNext(): void` - Updates internal state and triggers re-render.
  - `highlightToday(): void` - Applies highlighting to current date.
  - `updateEvents(events: Event[]): void` - Refreshes calendar with new events.

### Date Utilities

- **Module**: `dateUtils.js`
- **Functions**:
  - `daysInMonth(year: number, month: number): number` - Returns days in month.
  - `firstWeekday(year: number, month: number): number` - Returns 0-6 (Sunday=0).
  - `formatDate(date: Date): string` - Returns "YYYY-MM-DD".
  - `parseDate(dateString: string): Date` - Parses "YYYY-MM-DD".
  - `isToday(date: Date): boolean` - Checks if date is today.
  - `getCurrentMonthYear(): {month: number, year: number}` - Returns current month/year.

### User Interface

- **Module**: `ui.js`
- **Functions**:
  - `createMainWindow(): BrowserWindow` - Returns Electron window instance.
  - `renderCalendar(html: string): void` - Updates DOM.
  - `showEventPopup(date: string, events: Event[]): void` - Displays modal.
  - `showSettingsPopup(): void` - Displays settings modal.
  - `applyTheme(theme: string): void` - Applies 'light' or 'dark'.

### Event Handlers

- **Module**: `eventHandlers.js`
- **Functions**:
  - `onNavigate(direction: 'prev' | 'next'): void` - Handles navigation.
  - `onDayClick(date: string): void` - Handles date selection.
  - `onSettingsChange(settings: Settings): void` - Handles settings update.
  - `onKeyPress(event: KeyboardEvent): void` - Handles key events.

### State Management

- **Class**: `AppState`
- **Methods**:
  - `setCurrentMonthYear(month: number, year: number): void`
  - `getCurrentMonthYear(): {month: number, year: number}`
  - `setSelectedDate(date: string): void`
  - `getSelectedDate(): string`
  - `updateSettings(settings: Partial<Settings>): void`

### Event Management

- **Class**: `EventManager`
- **Methods**:
  - `addEvent(date: string, event: Omit<Event, 'id'>): number` - Returns new event ID.
  - `getEvents(date: string): Event[]`
  - `removeEvent(date: string, eventId: number): boolean` - Returns success.
  - `editEvent(date: string, eventId: number, updatedEvent: Partial<Event>): boolean`
  - `validateEvent(event: Event): boolean`

### Settings Management

- **Class**: `SettingsManager`
- **Methods**:
  - `loadSettings(): Settings`
  - `saveSettings(settings: Settings): void`
  - `getSetting(key: keyof Settings): any`
  - `setSetting(key: keyof Settings, value: any): void`

### Data Persistence

- **Module**: `persistence.js`
- **Functions**:
  - `saveData(type: 'events' | 'settings', data: any): void`
  - `loadData(type: 'events' | 'settings'): any`
  - `backupData(): void`

## IPC Communication

Electron uses Inter-Process Communication (IPC) between main and renderer processes.

### Main to Renderer

- `calendar-update`: { html: string, month: number, year: number }
- `event-popup`: { date: string, events: Event[] }
- `settings-popup`: {}

### Renderer to Main

- `navigate`: { direction: 'prev' | 'next' }
- `day-click`: { date: string }
- `settings-change`: { settings: Settings }
- `key-press`: { key: string }

## Data Types

- **Event**: { id: number, title: string, description: string, date: string }
- **Settings**: { startDay: 'sunday' | 'monday', theme: 'light' | 'dark' }
