import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { pillars, itWindow, closingLine, conceptNote, heroHeadline, clusterCenters, cameraAt, pillarAt, sceneBudget, clusterInstanceCounts, projectToNdc, sceneView } = await import("../src/lib/it-support.ts");
const { progressForIndex } = await import("../src/lib/widget-kit.ts");

assert.deepEqual(pillars.map(p => p.id), ["cloud", "email", "apps", "review", "monitor"]);
assert.deepEqual(pillars.map(p => p.label), ["CLOUD & HOSTING", "BUSINESS EMAIL", "APPLICATION CARE", "SYSTEMS REVIEW", "CONNECTED MONITORING"]);
assert.deepEqual(pillars.map(p => p.kicker), ["01 / 05", "02 / 05", "03 / 05", "04 / 05", "05 / 05"]);
const copy = [
  ["Built on solid ground.", "Hosting, deployment and ongoing operations."],
  ["Your name. Your inbox.", "Business mailboxes and dedicated environments, set up and migrated."],
  ["Always up to date.", "Updates, troubleshooting and improvements, scope agreed up front."],
  ["Look before we leap.", "We assess what you have before recommending changes."],
  ["One screen. Every site.", "Central monitoring of sensors, power and video."],
];
pillars.forEach((p, i) => { assert.equal(p.hook, copy[i][0]); assert.equal(p.line, copy[i][1]); });
assert.equal(closingLine, "Terms agreed for each engagement.");
assert.equal(conceptNote, "Conceptual illustration, not client deployment media.");
assert.deepEqual(heroHeadline, ["KEEP BUSINESS", "MOVING."]);
const banned = /[0-9%]|help ?desk|24\/7|uptime|\bsla\b|certif|\btier|guarantee|complian|shield|padlock|response time/i;
for (const p of pillars) for (const text of [p.label, p.hook, p.line]) assert.ok(!banned.test(text), "banned claim in: " + text);
for (const text of [closingLine, conceptNote, ...heroHeadline]) assert.ok(!banned.test(text), "banned claim in: " + text);

assert.deepEqual(itWindow, { wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90 });
assert.equal(pillarAt(0), -1);
assert.equal(pillarAt(0.10), 0);
assert.equal(pillarAt(0.89), 4);
assert.equal(pillarAt(0.90), -1);
assert.equal(pillarAt(NaN), -1);

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
assert.equal(clusterCenters.length, 5);
for (let i = 1; i < 5; i++) {
  assert.ok(clusterCenters[i][2] < clusterCenters[i - 1][2], "z strictly decreasing at " + i);
  const d = dist(clusterCenters[i], clusterCenters[i - 1]);
  assert.ok(d >= 10 && d <= 20, "cluster spacing " + d.toFixed(1));
}
const xs = clusterCenters.map(c => c[0]);
assert.ok(Math.min(...xs) < 0 && Math.max(...xs) > 0, "S-curve swings both sides");

let prev = cameraAt(0).position;
for (let p = 0.001; p <= 1.00001; p += 0.001) {
  const now = cameraAt(p).position;
  assert.ok(dist(now, prev) < 0.75, "camera jump at p=" + p.toFixed(3)); // the final pull-back covers ~75 units, so the bound is 0.75 per 0.001 of progress
  prev = now;
}
for (let i = 0; i < 5; i++) {
  const pose = cameraAt(progressForIndex(i, 5, 0.10, 0.90));
  assert.ok(dist(pose.target, clusterCenters[i]) <= 0.5, "target on cluster " + i);
  assert.ok(dist(pose.position, clusterCenters[i]) <= 12, "camera near cluster " + i);
}
assert.deepEqual(cameraAt(NaN), cameraAt(0));
assert.deepEqual(cameraAt(5), cameraAt(1));
const centroid = [0, 1, 2].map(k => clusterCenters.reduce((s, c) => s + c[k], 0) / 5);
const far = dist(cameraAt(1).position, centroid);
for (let i = 0; i < 5; i++) assert.ok(far > dist(cameraAt(progressForIndex(i, 5, 0.10, 0.90)).position, centroid), "pull-back is wider than pillar " + i);
assert.deepEqual(sceneBudget, { instancesPerCluster: 400, totalInstances: 1800, drawCalls: 12, maxDpr: 1.5 });
assert.ok(sceneBudget.instancesPerCluster * 5 >= sceneBudget.totalInstances);
// The pull-back frames the whole network at common laptop and desktop aspects (header covers the top ~10%).
for (const aspect of [16 / 9, 4 / 3, 1366 / 768, 900 / 700]) {
  const pose = cameraAt(1);
  for (const [i, center] of clusterCenters.entries()) {
    const ndc = projectToNdc(center, pose, aspect);
    assert.ok(ndc && ndc[2] > 0, "cluster " + i + " is in front of the camera at aspect " + aspect.toFixed(2));
    assert.ok(Math.abs(ndc[0]) <= 0.85 && Math.abs(ndc[1]) <= 0.78, "cluster " + i + " framed at aspect " + aspect.toFixed(2) + " (" + ndc.map(v => v.toFixed(2)).join(", ") + ")");
  }
}
assert.equal(sceneView.fovDeg, 42);
assert.equal(clusterInstanceCounts.length, 5);
for (const n of clusterInstanceCounts) assert.ok(Number.isInteger(n) && n > 0 && n <= sceneBudget.instancesPerCluster, "cluster within per-cluster budget: " + n);
assert.ok(clusterInstanceCounts.reduce((a, b) => a + b, 0) <= sceneBudget.totalInstances, "clusters within the total budget");
// The sales sections below the stage follow the same owner rules: no digits, banned offerings, claims or named clients.
const { itSupportSections } = await import("../src/lib/it-support-sections.ts");
const sectionText = [];
const collect = (value, key = "") => {
  if (typeof value === "string") { if (key !== "href") sectionText.push(value); }
  else if (Array.isArray(value)) value.forEach(item => collect(item));
  else if (value && typeof value === "object") Object.entries(value).forEach(([k, v]) => collect(v, k));
};
collect(itSupportSections);
assert.ok(sectionText.length > 30, "section copy collected: " + sectionText.length);
for (const text of sectionText) assert.ok(!banned.test(text), "banned claim in section copy: " + text);
assert.deepEqual(itSupportSections.offers.items.map(o => o.id), pillars.map(p => p.id), "offers follow the five confirmed pillars");
assert.equal(itSupportSections.process.steps.length, 3);
assert.deepEqual([itSupportSections.brief.primary.href, itSupportSections.brief.secondary.href, itSupportSections.proof.link.href], ["/contact#enquiries", "/contact/book", "/portfolio/development"]);

console.log("IT_SUPPORT_DATA_PASS");
