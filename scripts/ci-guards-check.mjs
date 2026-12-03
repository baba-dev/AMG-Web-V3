/* Meta-guard: the pure safety checks must actually run in CI, and CI scoping and docs must stay consistent with the shared stage code. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");

// 1. Every pure data check is run by the workflow (the photosensitivity and banned-claim guards live in them).
const workflow = read(".github/workflows/verify-static-export.yml");
const dataChecks = readdirSync(new URL("scripts/", root)).filter(f => /-data-check\.mjs$/.test(f));
assert.ok(dataChecks.length >= 4, "found the data checks");
for (const file of dataChecks) assert.ok(workflow.includes("scripts/" + file), "the workflow runs scripts/" + file);
assert.ok(workflow.includes("scripts/ci-guards-check.mjs"), "the workflow runs this guard");

// 2. Editing only the shared QA suite must still select both pillar-stage pages' suites.
const ci = read("scripts/ci-browser.cjs");
for (const suite of ["it-support-qa.cjs", "events-qa.cjs"]) {
  const line = ci.split("\n").find(l => l.includes('"' + suite + '"'));
  assert.ok(line, suite + " is registered");
  assert.ok(/scripts\\\/\(?[^\/]*lib/.test(line), suite + " is re-run when scripts/lib changes");
}

// 3. The debug hook was renamed to __stageDebug (?stagedebug); nothing may still refer to the old one.
for (const path of ["docs/current-direction.md", "src/components/pillar-stage/webgl-stage.ts", "scripts/lib/pillar-stage-suite.cjs", "scripts/lib/stage-qa-helpers.cjs", "scripts/it-support-qa.cjs", "scripts/events-qa.cjs"]) {
  assert.ok(!/__itDebug|itdebug/.test(read(path)), path + " has no reference to the old debug hook");
}
console.log("CI_GUARDS_PASS");
