import assert from "node:assert";
import {afterEach, it, vi} from "vitest";
import {timeDay, timeFriday, timeWeek} from "d3-time";
import {local} from "./date.js";

afterEach(() => vi.unstubAllEnvs());

function checkCount(interval, start, end, expected) {
  assert.strictEqual(interval.range(+start + 1, +end + 1).length, expected);
  assert.strictEqual(interval.count(start, end), expected);
  assert.strictEqual(interval.count(end, start), -expected);
}

it.each([
  ["America/Santiago", 8, 7],
  ["America/Havana", 2, 9],
  ["Asia/Beirut", 2, 30]
])("timeDay and timeWeek count boundaries when daylight saving skips midnight in %s", (zone, month, day) => {
  vi.stubEnv("TZ", zone);
  const start = timeDay.floor(local(2025, month, day, 12));
  const end = local(2025, month, day + 10);
  assert.strictEqual(start.getHours(), 1);
  assert.strictEqual(timeDay.count(start, start), 0);
  assert.strictEqual(timeWeek.count(start, start), 0);
  checkCount(timeDay, start, local(2025, month, day + 1), 1);
  checkCount(timeDay, start, end, 10);
  checkCount(timeWeek, start, end, 1);
});

it("timeDay and timeWeek count up to a skipped midnight in both directions", () => {
  vi.stubEnv("TZ", "America/Santiago");
  const end = local(2025, 8, 7);
  checkCount(timeWeek, local(2025, 7, 31), end, 1);
  checkCount(timeDay, local(2025, 8, 6), end, 1);
});

it("timeDay and timeWeek count between two skipped midnights across years", () => {
  vi.stubEnv("TZ", "America/Santiago");
  checkCount(timeDay, local(2024, 8, 8), local(2025, 8, 7), 364);
  checkCount(timeWeek, local(2024, 8, 8), local(2025, 8, 7), 52);
});

it("timeFriday counts when daylight saving skips midnight twice in one year", () => {
  vi.stubEnv("TZ", "Africa/Cairo");
  checkCount(timeFriday, local(2014, 4, 16), local(2014, 7, 1), 11);
  checkCount(timeFriday, local(2014, 7, 1), local(2014, 7, 8), 1);
});

it("timeDay and timeWeek count a repeated midnight only once", () => {
  vi.stubEnv("TZ", "America/Havana");
  checkCount(timeDay, local(2025, 10, 2), local(2025, 10, 3), 1);
  checkCount(timeWeek, local(2025, 10, 2), local(2025, 10, 9), 1);
});
