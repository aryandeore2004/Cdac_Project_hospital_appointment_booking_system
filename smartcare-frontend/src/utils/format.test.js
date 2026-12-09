import { describe, expect, it } from "vitest";
import { addDays, calcAge, dayName, fmtDate, fmtTime, isEmail, isPhone, tokenCode } from "./format";

describe("format utils", () => {
  it("formats dates and times", () => {
    expect(fmtDate("2026-10-12")).toBe("12-10-2026");
    expect(fmtTime("14:30")).toBe("02:30 PM");
    expect(fmtTime("00:05:00")).toBe("12:05 AM");
    expect(fmtTime(null)).toBe("-");
  });

  it("computes day names and date arithmetic", () => {
    expect(dayName("2026-11-09")).toBe("Monday");
    expect(dayName("2026-11-15")).toBe("Sunday");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("validates email and phone", () => {
    expect(isEmail("a@b.co")).toBe(true);
    expect(isEmail("nope")).toBe(false);
    expect(isPhone("9876543210")).toBe(true);
    expect(isPhone("12345")).toBe(false);
  });

  it("builds token codes and ages", () => {
    expect(tokenCode(103)).toBe("T103");
    expect(tokenCode(null)).toBe("-");
    expect(calcAge("1990-01-01")).toBeGreaterThanOrEqual(35);
  });
});
