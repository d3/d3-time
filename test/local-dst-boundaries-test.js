import {it} from "vitest";
import {inZone} from "./run-in-zone.js";

it("timeDay offsets backwards across Apia's skipped date", () => {
  inZone("Pacific/Apia", (assert, {timeDay}) => {
    assert.strictEqual(+timeDay.offset(Date.parse("2011-12-30T10:00Z"), -1), Date.parse("2011-12-29T10:00Z"));
    assert.strictEqual(+timeDay.offset(Date.parse("2011-12-30T22:34:56.789Z"), -1), Date.parse("2011-12-29T22:34:56.789Z"));
    assert.strictEqual(+timeDay.every(4).offset(Date.parse("2011-12-31T10:00Z"), -1), Date.parse("2011-12-29T10:00Z"));
  });
});

it("timeDay and timeWeek retain the first midnight after a rollback to Saturday", () => {
  inZone("America/St_Johns", (assert, {timeDay, timeWeek}) => {
    const midnight = Date.parse("2010-11-07T02:30Z"), date = Date.parse("2010-11-07T03:00Z");
    for (const [interval, next] of [[timeDay, "2010-11-08T03:30Z"], [timeWeek, "2010-11-14T03:30Z"]]) {
      assert.strictEqual(+interval.floor(date), midnight);
      assert.strictEqual(+interval.ceil(date), Date.parse(next));
      assert.deepStrictEqual(interval.range(date, date), []);
      assert.deepStrictEqual(interval.range(date, Date.parse(next) + 1), [new Date(next)]);
    }
  });
});
