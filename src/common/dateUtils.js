// Utility functions for date calculations used across the application

const DAYS_IN_WEEK = 7;

const pad = (value) => value.toString().padStart(2, "0");

const daysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

const firstWeekday = (year, month) => {
  return new Date(year, month, 1).getDay();
};

const formatDate = (date) => {
  if (!(date instanceof Date)) {
    throw new TypeError("Expected Date instance");
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const parseDate = (dateString) => {
  if (typeof dateString !== "string") {
    throw new TypeError("Expected date string");
  }
  const [year, month, day] = dateString.split("-").map((value) => parseInt(value, 10));
  if ([year, month, day].some((value) => Number.isNaN(value))) {
    throw new Error("Invalid date string");
  }
  return new Date(year, month - 1, day);
};

const isToday = (date) => {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const getCurrentMonthYear = () => {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
};

const shiftMonth = (year, month, delta) => {
  const date = new Date(year, month + delta, 1);
  return { month: date.getMonth(), year: date.getFullYear() };
};

const generateCalendarMatrix = (year, month, startDay) => {
  const matrix = [];
  const totalDays = daysInMonth(year, month);
  const startOffset = (() => {
    const weekday = firstWeekday(year, month);
    if (startDay === "monday") {
      return (weekday + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
    }
    return weekday;
  })();

  let dayCounter = 1 - startOffset;
  for (let row = 0; row < 6; row += 1) {
    const week = [];
    for (let col = 0; col < DAYS_IN_WEEK; col += 1) {
      if (dayCounter < 1 || dayCounter > totalDays) {
        week.push(null);
      } else {
        week.push(dayCounter);
      }
      dayCounter += 1;
    }
    matrix.push(week);
  }
  return matrix;
};

module.exports = {
  daysInMonth,
  firstWeekday,
  formatDate,
  parseDate,
  isToday,
  getCurrentMonthYear,
  shiftMonth,
  generateCalendarMatrix
};
