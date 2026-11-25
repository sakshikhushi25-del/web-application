import test from "node:test";
import assert from "node:assert/strict";
import { isScheduledOn, validDate } from "./scheduleService.js";

const medicine = (frequency) => ({ frequency, startDate: "2026-01-05", endDate: "2026-02-28" });

test("validDate accepts real calendar dates and rejects normalized invalid dates", () => {
  assert.equal(validDate("2026-02-28"), true);
  assert.equal(validDate("2026-02-30"), false);
  assert.equal(validDate("2026-2-03"), false);
});

test("daily schedules respect start and end dates", () => {
  assert.equal(isScheduledOn(medicine("Daily"), "2026-01-05"), true);
  assert.equal(isScheduledOn(medicine("Daily"), "2026-02-28"), true);
  assert.equal(isScheduledOn(medicine("Daily"), "2026-03-01"), false);
  assert.equal(isScheduledOn(medicine("Daily"), "2026-01-04"), false);
});

test("weekly and alternate-day schedules recur from the start date", () => {
  assert.equal(isScheduledOn(medicine("Weekly"), "2026-01-12"), true);
  assert.equal(isScheduledOn(medicine("Weekly"), "2026-01-13"), false);
  assert.equal(isScheduledOn(medicine("Every other day"), "2026-01-07"), true);
  assert.equal(isScheduledOn(medicine("Every other day"), "2026-01-06"), false);
});
