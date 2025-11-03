# Code Standards

## Overview

This document outlines guidelines for naming conventions, linting, and code style to maintain consistency in the calendar application.

## Naming Conventions

### Files and Directories

- Use kebab-case for files: `date-utils.js`, `event-manager.js`.
- Directories: `src/`, `test/`, `components/`.

### Variables and Functions

- camelCase for variables/functions: `daysInMonth`, `renderCalendar`.
- PascalCase for classes: `CalendarWidget`, `EventManager`.
- Constants: UPPER_SNAKE_CASE: `DEFAULT_THEME`.

### Components

- Prefix with component type: `btnNavigate`, `inputTitle`.

## Linting

- Use ESLint with standard config.
- Rules: no unused variables, consistent spacing, no console.log in production.
- Run `npm run lint` before commits.

## Code Style

- Indentation: 2 spaces.
- Semicolons: Always.
- Quotes: Single for strings.
- Line length: 80 characters max.
- Comments: JSDoc for functions; inline for complex logic.

## Best Practices

- Modular code: One responsibility per file.
- Async/await for promises.
- Error handling: Try/catch blocks.
- Testing: Unit tests for all utilities; 80% coverage.

## Tools

- Prettier for auto-formatting.
- Husky for pre-commit hooks.
- EditorConfig for consistent settings.
