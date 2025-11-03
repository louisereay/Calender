const dateUtils = require("../src/common/dateUtils");

describe("dateUtils", () => {
  test("daysInMonth handles leap years", () => {
    expect(dateUtils.daysInMonth(2024, 1)).toBe(29);
    expect(dateUtils.daysInMonth(2023, 1)).toBe(28);
  });

  test("formatDate and parseDate roundtrip", () => {
    const date = new Date(2025, 10, 3);
    const formatted = dateUtils.formatDate(date);
    expect(formatted).toBe("2025-11-03");
    const parsed = dateUtils.parseDate(formatted);
    expect(parsed.getFullYear()).toBe(2025);
    expect(parsed.getMonth()).toBe(10);
    expect(parsed.getDate()).toBe(3);
  });

  test("generateCalendarMatrix returns 6 rows", () => {
    const matrix = dateUtils.generateCalendarMatrix(2025, 10, "sunday");
    expect(matrix).toHaveLength(6);
  matrix.forEach((week) => expect(week).toHaveLength(7));
  });
});
