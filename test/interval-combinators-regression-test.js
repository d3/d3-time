import assert from "node:assert";
import {it} from "vitest";
import {utcDay, utcMillisecond, utcTicks} from "d3-time";

it("ceil, range, and ticks preserve the aligned minimum Date", () => {
  const start = new Date(-8640000000000000), next = new Date(+start + 1);
  assert.deepStrictEqual(utcMillisecond.ceil(start), start);
  assert.deepStrictEqual(utcDay.ceil(start), start);
  assert.deepStrictEqual(utcMillisecond.range(start, next), [start]);
  assert.deepStrictEqual(utcTicks(start, next, 2), [start, next]);
});
