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
// 4. The shop: its routes are verified in the export, its browser suite is registered, secrets stay out of git, and D1 is bound.
const publicRoutes = read("src/lib/public-routes.ts");
for (const key of ["r.shop", "r.checkout", "r.thanks", "r.intake"]) assert.ok(publicRoutes.includes(key), "the IA registry publishes " + key + " (verified in the export by ia-export-check)");
assert.ok(!read("src/lib/routes.ts").includes('reservedRoutes = [iaRoutes.websiteProducts, "/shop"]'), "/shop is no longer reserved");
assert.ok(ci.includes('"shop-qa.cjs"'), "shop-qa.cjs is registered in ci-browser");
assert.ok(workflow.includes("scripts/shop-media-check.mjs"), "shop product media is a required pure check");
assert.ok(/^\.dev\.vars$/m.test(read(".gitignore")), ".dev.vars is git-ignored");
const setup = read("docs/shop-setup.md");
assert.ok(setup.includes("DB") && setup.includes("migrations/0001_orders.sql") && setup.includes("PAYMOB_HMAC_SECRET"), "shop setup doc covers the D1 binding, migration and secrets");
assert.ok(!/(^|\n)wrangler\.toml/.test(readdirSync(new URL("./", root)).join("\n")) , "no wrangler.toml (it would take over Pages dashboard settings)");
console.log("CI_GUARDS_PASS");
