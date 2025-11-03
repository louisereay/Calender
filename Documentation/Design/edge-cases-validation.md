# Edge Cases and Validation

## Overview

This document details scenarios like leap years, invalid user inputs, and data corruption, along with validation rules for events and settings.

## Edge Cases

### Date-Related

- **Leap Years**: February has 29 days in leap years (divisible by 4, not by 100 unless by 400).
- **Month Transitions**: Navigating from December to January increments year; January to December decrements year.
- **Invalid Dates**: User inputs like "2024-02-30" are rejected; show error message.
- **Timezone Shifts**: Dates are stored in local timezone; handle daylight saving changes.

### User Inputs

- **Empty Fields**: Event title/description can be empty, but warn; date required.
- **Special Characters**: Allow in titles/descriptions; sanitize for HTML if displayed.
- **Large Inputs**: Limit event description to 1000 characters; truncate if exceeded.
- **Keyboard Shortcuts**: Handle multiple key presses; ignore invalid combinations.

### Data Scenarios

- **Corrupted JSON**: Files with syntax errors load defaults; backup used if available.
- **Missing Files**: First run creates empty events/settings; no errors.
- **Large Datasets**: Events >1000 load slowly; optimize rendering or paginate.
- **Concurrent Access**: Multiple instances editing same files; last save wins, log conflicts.

### UI Scenarios

- **Window Resize**: Calendar grid adapts; minimum size enforced.
- **High DPI Displays**: Ensure icons/text scale properly.
- **Color Blindness**: Themes provide sufficient contrast.
- **Screen Readers**: Labels and ARIA attributes for accessibility.

## Validation Rules

### Events

- **ID**: Auto-generated positive integer; unique per date.
- **Title**: String, 1-100 characters; required.
- **Description**: String, 0-1000 characters; optional.
- **Date**: Valid "YYYY-MM-DD" format; must be real date.

### Settings

- **Start Day**: 'sunday' or 'monday'; defaults to 'monday'.
- **Theme**: 'light' or 'dark'; defaults to 'light'.

### General

- **Input Sanitization**: Strip HTML/script tags from user inputs.
- **Type Checks**: Ensure numbers are integers, strings are trimmed.
- **Range Checks**: Years 1900-2100; months 1-12; days 1-31 valid for month.
