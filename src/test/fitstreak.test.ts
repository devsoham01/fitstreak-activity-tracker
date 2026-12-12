import { describe, it, expect } from "vitest";
import { validateLog, weekStats, inactiveFor3Days, goalMessage, type Log } from "../lib/fitstreak";

const T = "2026-12-12";
const base = { date: T, activity: "Running", minutes: "30", energy: "3", note: "" };
const log = (date: string, minutes = 10): Log => ({ id: date, date, activity: "Yoga", minutes, energy: 3, note: "" });

describe("validateLog", () => {
  it("accepts valid input", () => expect(validateLog(base, T).ok).toBe(true));
  it("rejects future date", () => expect(validateLog({ ...base, date: "2026-12-13" }, T).ok).toBe(false));
  it("rejects invalid date", () => expect(validateLog({ ...base, date: "2026-02-30" }, T).ok).toBe(false));
  it("rejects zero, decimal, blank minutes", () => {
    for (const m of ["0", "2.5", "", "-3"]) expect(validateLog({ ...base, minutes: m }, T).ok).toBe(false);
  });
  it("rejects energy outside 1-5", () => expect(validateLog({ ...base, energy: "6" }, T).ok).toBe(false));
  it("rejects unknown activity", () => expect(validateLog({ ...base, activity: "Swim" }, T).ok).toBe(false));
});

describe("dashboard", () => {
  it("counts last 7 days including today", () => {
    const s = weekStats([log(T, 20), log("2026-12-06", 30), log("2026-12-05", 99)], T);
    expect(s.total).toBe(50);
    expect(s.activeDays).toBe(2);
  });
  it("alerts after 3 days without activity", () => {
    expect(inactiveFor3Days([log("2026-12-09")], T)).toBe(true);
    expect(inactiveFor3Days([log("2026-12-10")], T)).toBe(false);
  });
  it("goal message", () => {
    expect(goalMessage(250, 300).text).toBe("You're 50 minutes short of this week's goal.");
    expect(goalMessage(300, 300).done).toBe(true);
  });
});
