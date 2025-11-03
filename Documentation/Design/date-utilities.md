# Date Utilities Detailed Plan

## Overview

The Date Utilities module provides essential functions for date and calendar calculations, formatting, and parsing, supporting the calendar's core logic.

## Responsibilities

- Provide utility functions for date and calendar calculations.
- Handle date formatting and parsing.
- Calculate first weekday of a month, days in month, etc.

## Functions

- `daysInMonth(year, month)`: Returns the number of days in the given month/year (handles leap years).
- `firstWeekday(year, month)`: Returns the weekday (0-6, Sunday=0) of the first day of the month.
- `formatDate(date)`: Formats a Date object to "YYYY-MM-DD" string.
- `parseDate(dateString)`: Parses "YYYY-MM-DD" to a Date object.
- `isToday(date)`: Checks if the given date is today's date.
- `getCurrentMonthYear()`: Returns an object with current month and year.

## Dependencies

- Built-in Date object.

## Implementation Notes

- Use JavaScript Date methods; ensure UTC handling if needed.
- Validate inputs to prevent invalid dates (e.g., February 30).
- Consider timezone implications for date comparisons.
