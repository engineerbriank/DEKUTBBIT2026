import { describe, expect, it } from "bun:test";
import { validateClassDate, validateClassTimeRange } from "./class-event-policy.ts";
import { canStartStudySession, elapsedSecondsAt, formatDuration } from "./study-timer.ts";

describe("dated classes and study timer", () => {
  it("accepts a class whose end time follows its start time", () => {
    expect(() => validateClassTimeRange("08:00", "10:00")).not.toThrow();
  });

  it("rejects class times that do not end after they start", () => {
    expect(() => validateClassTimeRange("10:00", "10:00")).toThrow(
      "The class end time must be after its start time.",
    );
  });

  it("rejects calendar dates that do not exist", () => {
    expect(() => validateClassDate("2026-02-31")).toThrow("Choose a valid class date.");
    expect(() => validateClassDate("2026-11-06")).not.toThrow();
  });

  it("adds elapsed time only while a session is running", () => {
    const running = {
      elapsed_seconds: 120,
      started_at: "2026-11-06T14:00:00.000Z",
      status: "running",
    };
    const paused = { ...running, status: "paused" };
    expect(elapsedSecondsAt(running, Date.parse("2026-11-06T14:00:35.000Z"))).toBe(155);
    expect(elapsedSecondsAt(paused, Date.parse("2026-11-06T14:00:35.000Z"))).toBe(120);
  });

  it("allows at most one running study session per student", () => {
    expect(canStartStudySession(false)).toBe(true);
    expect(canStartStudySession(true)).toBe(false);
  });

  it("formats long timer durations without wrapping", () => {
    expect(formatDuration(3661)).toBe("01:01:01");
  });
});