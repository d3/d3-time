import assert from "node:assert";
import {spawnSync} from "node:child_process";
import process from "node:process";
import {it} from "vitest";
import {utcMillisecond, utcMonth, utcTicks, utcWeek, utcYear} from "d3-time";

const min = -8640000000000000;

function runInChild(program, zone = "UTC") {
  const source = JSON.stringify(new URL("../src/index.js", import.meta.url).href);
  const result = spawnSync(process.execPath, [...process.execArgv, "--input-type=module", "--eval", `
    import assert from "node:assert/strict";
    import * as d from ${source};
    ${program}
  `], {encoding: "utf8", timeout: 2500, windowsHide: true, env: {...process.env, TZ: zone}});
  assert.ifError(result.error);
  assert.strictEqual(result.status, 0, result.stderr);
}

it("a filtered day offset normalizes boundary inputs across a midnight gap", () => {
  runInChild(`
    const a = Date.parse("2016-10-15T03:00Z"), b = Date.parse("2016-10-17T02:00Z");
    const stop = Date.parse("2016-10-18T04:00Z");
    for (const test of [date => date.getHours() === 0, date => date.getHours() === 0 || date.getDate() === 18]) {
      const day = d.timeDay.filter(test);
      assert.deepStrictEqual([+day.offset(a), +day.offset(b, -1), +day.ceil(a + 1), +day.range(a + 1, stop)[0]], [b, a, b, b]);
    }
    const midday = d.timeDay.filter(date => date.getHours() === 12);
    const early = Date.parse("2016-10-15T15:00Z"), late = Date.parse("2016-10-16T14:00Z");
    assert.deepStrictEqual([+midday.offset(early), +midday.offset(late, -1)], [late, early]);
  `, "America/Sao_Paulo");
});

it("an underflowed floor still allows the first representable ceiling, range and ticks", () => {
  const start = new Date(min), jan = Date.parse("-271820-01-01T00:00Z"), stop = Date.parse("-271819-01-01T00:00Z");
  const seven = utcMillisecond.every(7);
  assert.deepStrictEqual(
    [+utcWeek.ceil(start), +utcMonth.ceil(start), +utcYear.ceil(start), +utcYear.filter(() => true).ceil(start), +seven.ceil(start)],
    [min + 5 * 86400000, min + 11 * 86400000, jan, jan, min + 2]
  );
  assert.deepStrictEqual(seven.range(min, min + 10).map(Number), [min + 2, min + 9]);
  assert.deepStrictEqual(seven.range(min, min + 17, 2).map(Number), [min + 2, min + 16]);
  assert.deepStrictEqual(utcTicks(start, stop, utcYear).map(Number), [jan, stop]);
  assert(Number.isNaN(+seven.ceil(new Date(NaN))));
  const evenYear = utcYear.filter(date => date.getUTCFullYear() % 2 === 0);
  assert.strictEqual(+evenYear.ceil(start), jan);
  assert.deepStrictEqual(evenYear.range(start, stop).map(Number), [jan]);
  assert(Number.isNaN(+evenYear.floor(+jan - 1)));
  assert(Number.isNaN(+evenYear.offset(jan, -1)));
});

it("round keeps a sole representable neighbor and breaks ties forward", () => {
  runInChild(`
    const min = -8640000000000000, max = -min;
    const lower = d.utcMillisecond.filter(date => +date === max - 2);
    const upper = d.utcMillisecond.filter(date => +date === min + 2);
    assert.deepStrictEqual([+lower.floor(max - 1), +lower.ceil(max - 1), +lower.round(max - 1)], [max - 2, NaN, max - 2]);
    assert.deepStrictEqual([+upper.floor(min + 1), +upper.ceil(min + 1), +upper.round(min + 1)], [NaN, min + 2, min + 2]);
    assert.deepStrictEqual(d.utcMillisecond.filter(() => true).range(max, max + 1).map(Number), [max]);
    const jan = Date.parse("+275760-01-01");
    assert.strictEqual(+d.utcYear.round(jan + 1), jan);
    assert.strictEqual(+d.utcYear.round(min), Date.parse("-271820-01-01"));
    assert(Number.isNaN(+d.utcYear.round(NaN)));
    const even = d.utcMillisecond.filter(date => +date % 2 === 0);
    assert.strictEqual(+even.round(1), 2);
  `);
});
