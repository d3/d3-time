import assert from "node:assert";
import {spawnSync} from "node:child_process";
import process from "node:process";

export function inZone(zone, test) {
  const source = JSON.stringify(new URL("../src/index.js", import.meta.url).href);
  const program = `
    import assert from "node:assert";
    import process from "node:process";
    import * as d from ${source};
    const expected = new Intl.DateTimeFormat("en", {timeZone: process.env.TZ}).resolvedOptions().timeZone;
    assert.strictEqual(new Intl.DateTimeFormat("en").resolvedOptions().timeZone, expected);
    (${test})(assert, d);
  `;
  const result = spawnSync(process.execPath, [...process.execArgv, "--input-type=module", "--eval", program], {
    env: {...process.env, TZ: zone},
    encoding: "utf8",
    timeout: 4000,
    windowsHide: true
  });
  assert.ifError(result.error);
  assert.strictEqual(result.status, 0, result.stderr);
}
