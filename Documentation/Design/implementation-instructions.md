# Implementation Instructions for Calendar Application

## Overview

This document provides guidelines for implementing the calendar application using a test-first development approach. Follow these principles to ensure high-quality, maintainable code.

## Test-First Development (TDD)

- **Write Tests First**: For every feature or function, write unit tests before implementing the code. Use Jest for testing.
- **Red-Green-Refactor Cycle**: Start with failing tests (red), implement minimal code to pass (green), then refactor for cleanliness.
- **Test Coverage**: Aim for 80%+ coverage. Test edge cases, error conditions, and integrations.
- **Mock Dependencies**: Use mocks for external APIs (Google services) to isolate unit tests.
- **Continuous Testing**: Run tests on every code change; integrate with CI if possible.

## Avoid Duplication

- **DRY Principle**: Do not repeat code. Identify common patterns and extract to shared helper functions.
- **Shared Helpers**: Place reusable logic in modules like `utils.js` or component-specific helpers.
- **Modular Design**: Each component has a single responsibility; import shared functions as needed.
- **Refactor Regularly**: When duplication is spotted, refactor immediately to shared functions.

## Constants Management

- **Centralized Constants**: Store all constants in `constants.js`. Examples: API endpoints, default settings, UI strings.
- **Import as Needed**: Components import only required constants to avoid bloat.
- **No Hardcoded Values**: Replace magic numbers/strings with named constants.

## Versioning Module

- **Dedicated Module**: Create `version.js` to manage application version.
- **Single Source of Truth**: Version string updated in one place; exported for use in branding (e.g., window title, about dialog).
- **Semantic Versioning**: Use MAJOR.MINOR.PATCH format; update via this module only.
- **Integration**: Import version in main.js and UI components for display.

## General Implementation Guidelines

- **Code Standards**: Follow `code-standards.md` for naming, linting, and style.
- **Error Handling**: Implement as per `error-handling-plan.md`; use try/catch and user-friendly messages.
- **Security**: Handle tokens securely; encrypt sensitive data.
- **Performance**: Optimize for low-end hardware; lazy-load where possible.
- **Documentation**: Comment complex logic; keep inline with code.
- **Commits**: Use descriptive messages; commit after each TDD cycle.

## Workflow

1. **Plan**: Review component docs (e.g., `calendar-component.md`).
2. **Test**: Write failing tests.
3. **Implement**: Code to pass tests, using shared helpers and constants.
4. **Refactor**: Clean code, ensure no duplication.
5. **Integrate**: Test with other components; update version if major change.
6. **Deploy**: Build and test executable.

Adhere to these instructions for a robust, scalable application.
