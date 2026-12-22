import { afterEach, describe, expect, it, vi } from "vitest";

import { formatDate, isValidDate, todayAsDateString } from "../dates";

describe("dates", () => {
  afterEach(() => vi.useRealTimers());

  it("formats without shifting the day in timezones west of UTC", () => {
    expect(formatDate("2026-12-01")).toBe("1 dic 2026");
  });

  it("uses the local day as today, not the UTC one", () => {
    vi.useFakeTimers();
    // 20:30 of Dec 22 in Bogotá, already Dec 23 in UTC.
    vi.setSystemTime(new Date("2026-12-23T01:30:00.000Z"));
    expect(todayAsDateString()).toBe("2026-12-22");
  });

  it.each([
    ["2026-12-22", true],
    ["2024-02-29", true],
    ["2026-02-30", false],
    ["2026-13-01", false],
    ["", false],
  ])("isValidDate(%s) is %s", (value, expected) => {
    expect(isValidDate(value)).toBe(expected);
  });
});
