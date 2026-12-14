import assert from "node:assert";
import {it} from "vitest";
import {timeInterval, timeTickInterval, timeTicks, utcTickInterval, utcTicks} from "d3-time";

for (const [name, select, ticks] of [
  ["timeTickInterval", timeTickInterval, timeTicks],
  ["utcTickInterval", utcTickInterval, utcTicks]
]) {
  it(`${name} returns the supplied interval for valid bounds`, () => {
    const interval = timeInterval(date => date.setTime(Math.floor(date / 7) * 7), (date, step) => date.setTime(+date + step * 7));
    assert.strictEqual(select(0, 21, interval), interval);
    assert.strictEqual(select(21, 0, interval), interval);
    assert.deepStrictEqual(ticks(0, 21, interval).map(Number), [0, 7, 14, 21]);
    assert.deepStrictEqual(ticks(21, 0, interval).map(Number), [21, 14, 7, 0]);
    assert.strictEqual(select(new Date(NaN), 21, interval), null);
    assert.deepStrictEqual(ticks(0, new Date(NaN), interval), []);
  });
}
