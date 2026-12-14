import {it} from "vitest";
import {inZone} from "./run-in-zone.js";

it("Apia day counts, strides and offsets omit the skipped date", () => {
  inZone("Pacific/Apia", (assert, {timeDay: day}) => {
    const a = Date.parse("2011-12-29T10:00Z"), b = Date.parse("2011-12-30T10:00Z"), c = Date.parse("2011-12-31T10:00Z");
    assert.deepStrictEqual(day.range(a, c + 1).map(Number), [a, b, c]);
    assert.deepStrictEqual(day.range(a, c + 1, 2).map(Number), [a, c]);
    assert.deepStrictEqual([day.count(a, b), day.count(b, a), day.count(a, c)], [1, -1, 2]);
    assert.deepStrictEqual([+day.offset(c, -2), +day.offset(day.offset(c, -1), -1), +day.offset(a, 2)], [a, a, c]);
    assert.strictEqual(+day.offset(a + 45296789, 2), c + 45296789);
  });
});

it("Apia Friday boundaries skip the missing Friday", () => {
  inZone("Pacific/Apia", (assert, {timeFriday: friday}) => {
    const a = Date.parse("2011-12-23T10:00Z"), b = Date.parse("2012-01-05T10:00Z"), c = Date.parse("2012-01-12T10:00Z");
    const skipped = Date.parse("2011-12-30T10:00Z");
    assert.deepStrictEqual(friday.range(a, b + 1).map(Number), [a, b]);
    assert.deepStrictEqual(friday.range(a, c + 1, 2).map(Number), [a, c]);
    assert.deepStrictEqual([+friday.floor(skipped), +friday.ceil(skipped)], [a, b]);
    assert.deepStrictEqual([friday.count(a, b), friday.count(b, a), +friday.offset(b, -1), +friday.offset(a, 2)], [1, -1, a, c]);
  });
});

it("St. John's month boundaries survive rollback across the first midnight", () => {
  inZone("America/St_Johns", (assert, {timeMonth: month}) => {
    const x = Date.parse("2009-11-01T03:00Z"), first = Date.parse("2009-11-01T02:30Z");
    const next = Date.parse("2009-12-01T03:30Z");
    assert.deepStrictEqual([+month.floor(x), +month.ceil(x), month.count(first, x)], [first, next, 0]);
    assert.deepStrictEqual(month.range(x, x + 1), []);
    assert.deepStrictEqual(month.range(x, next + 1).map(Number), [next]);
  });
});
