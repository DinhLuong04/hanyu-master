import { describe, expect, it } from "vitest";
import { scheduleReview } from "./schedule";

const now = new Date("2026-01-01T00:00:00Z");
describe("SM-2 review scheduling", () => {
  it("schedules the first two successful reviews at 1 and 6 days", () => {
    const first = scheduleReview({ repetitions: 0, intervalDays: 0, easeFactor: 2.5 }, "GOOD", now);
    expect(first.intervalDays).toBe(1);
    expect(first.nextReviewAt.toISOString()).toBe("2026-01-02T00:00:00.000Z");
    expect(scheduleReview(first, "GOOD", now).intervalDays).toBe(6);
  });
  it("resets repetition after again and never lowers ease below 1.3", () => {
    const next = scheduleReview({ repetitions: 4, intervalDays: 15, easeFactor: 1.3 }, "AGAIN", now);
    expect(next.repetitions).toBe(0);
    expect(next.intervalDays).toBe(1);
    expect(next.easeFactor).toBe(1.3);
  });
  it("increases mature intervals using the previous ease factor", () => {
    expect(scheduleReview({ repetitions: 2, intervalDays: 6, easeFactor: 2.5 }, "EASY", now).intervalDays).toBe(15);
  });
});
