import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { eventPillars, eventsContent, beatHz, flashRatesHz, eventClusterCenters, eventsCameraAt, eventsView, eventsBudget, eventsPillarAt, eventRates, eventClusterInstanceCounts } = await import("../src/lib/events.ts");
const { projectToNdc } = await import("../src/lib/pillar-stage.ts");
const { progressForIndex } = await import("../src/lib/widget-kit.ts");

assert.deepEqual(eventPillars.map(p => p.id), ["plan", "brand", "esports", "production", "coverage"]);
assert.deepEqual(eventPillars.map(p => p.label), ["EVENT PLANNING", "BRANDED EXPERIENCES", "ESPORTS EVENTS", "EVENT-DAY PRODUCTION", "COVERAGE & CONTENT"]);
assert.deepEqual(eventPillars.map(p => p.kicker), ["01 / 05", "02 / 05", "03 / 05", "04 / 05", "05 / 05"]);
const copy = [
  ["Start with the idea.", "A creative idea, visual system and format shaped for the occasion."],
  ["Step inside the brand.", "Branded experiences designed around your identity."],
  ["Game on, in the room.", "Esports event orchestration, from format to finale."],
  ["Every cue in place.", "Planning, coordination and event-day support."],
  ["Capture the moment.", "Photo and video coverage, plus the creative assets around the event."],
];
eventPillars.forEach((p, i) => { assert.equal(p.hook, copy[i][0]); assert.equal(p.line, copy[i][1]); });
assert.equal(eventsContent.rootId, "events");
assert.equal(eventsContent.headingText, "Events");
assert.equal(eventsContent.kicker, "EVENTS / MUSCAT");
assert.deepEqual(eventsContent.heroHeadline, ["BRING PEOPLE", "TOGETHER."]);
assert.equal(eventsContent.closingLine, "Scope agreed for each event.");
assert.equal(eventsContent.conceptNote, "Conceptual illustration, not client event media.");
assert.equal(eventsContent.scrollLength, "800%");
assert.deepEqual(eventsContent.window, { wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90 });

const banned = /[0-9%]|ticket|venue|cater|audio.?visual|\bav\b|staffing|sponsor|attendance|sold.?out|guest|award|aquapetro|logo|score|winner|champion|prize/i;
for (const p of eventPillars) for (const text of [p.label, p.hook, p.line]) assert.ok(!banned.test(text.replace(/\d\d \/ \d\d/, "")), "banned term in: " + text);
for (const text of [eventsContent.closingLine, eventsContent.conceptNote, eventsContent.kicker, ...eventsContent.heroHeadline]) assert.ok(!banned.test(text), "banned term in: " + text);

// The sections below the stage follow the same owner rules: no digits, banned offerings, named clients or events.
const { eventsSections } = await import("../src/lib/events-sections.ts");
const sectionText = [];
const collect = (value, key = "") => {
  if (typeof value === "string") { if (key !== "href") sectionText.push(value); }
  else if (Array.isArray(value)) value.forEach(item => collect(item));
  else if (value && typeof value === "object") Object.entries(value).forEach(([k, v]) => collect(v, k));
};
collect(eventsSections);
assert.ok(sectionText.length > 20, "section copy collected: " + sectionText.length);
for (const text of sectionText) assert.ok(!banned.test(text), "banned term in section copy: " + text);
assert.deepEqual(eventsSections.idea.nodes.map(n => n.id), ["idea", "brand", "format", "production", "capture"]);
assert.deepEqual(eventsSections.scope.rows.map(r => r.id), eventPillars.map(p => p.id), "scope rows follow the five confirmed pillars");
assert.equal(eventsSections.process.steps.length, 3);
assert.deepEqual([eventsSections.brief.primary.href, eventsSections.brief.secondary.href, eventsSections.proof.link.href], ["/contact#enquiries", "/contact/book", "/work/case-studies"]);

// Photosensitivity: nothing pulses or blinks faster than 3 Hz.
assert.ok(beatHz > 0 && beatHz <= 3, "beat rate " + beatHz);
assert.ok(flashRatesHz.length > 0 && flashRatesHz.every(r => r > 0 && r <= 3), "every flash rate is at most 3 Hz");

assert.equal(eventsPillarAt(0), -1);
assert.equal(eventsPillarAt(0.10), 0);
assert.equal(eventsPillarAt(0.89), 4);
assert.equal(eventsPillarAt(0.90), -1);

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
assert.equal(eventClusterCenters.length, 5);
for (let i = 1; i < 5; i++) {
  assert.ok(eventClusterCenters[i][2] < eventClusterCenters[i - 1][2], "z strictly decreasing at " + i);
  const d = dist(eventClusterCenters[i], eventClusterCenters[i - 1]);
  assert.ok(d >= 10 && d <= 20, "cluster spacing " + d.toFixed(1));
}
const xs = eventClusterCenters.map(c => c[0]);
assert.ok(Math.min(...xs) < 0 && Math.max(...xs) > 0, "curve swings both sides");

let prev = eventsCameraAt(0).position;
for (let p = 0.001; p <= 1.00001; p += 0.001) {
  const now = eventsCameraAt(p).position;
  assert.ok(dist(now, prev) < 0.75, "camera jump at p=" + p.toFixed(3));
  prev = now;
}
for (let i = 0; i < 5; i++) {
  const pose = eventsCameraAt(progressForIndex(i, 5, 0.10, 0.90));
  assert.ok(dist(pose.target, eventClusterCenters[i]) <= 0.5, "target on cluster " + i);
  assert.ok(dist(pose.position, eventClusterCenters[i]) <= 12, "camera near cluster " + i);
}
assert.deepEqual(eventsCameraAt(NaN), eventsCameraAt(0));
assert.deepEqual(eventsCameraAt(5), eventsCameraAt(1));
const centroid = [0, 1, 2].map(k => eventClusterCenters.reduce((s, c) => s + c[k], 0) / 5);
const far = dist(eventsCameraAt(1).position, centroid);
for (let i = 0; i < 5; i++) assert.ok(far > dist(eventsCameraAt(progressForIndex(i, 5, 0.10, 0.90)).position, centroid), "pull-back is wider than pillar " + i);
for (const aspect of [16 / 9, 4 / 3, 1366 / 768, 900 / 700]) {
  const pose = eventsCameraAt(1);
  for (const [i, center] of eventClusterCenters.entries()) {
    const ndc = projectToNdc(center, pose, aspect, eventsView);
    assert.ok(ndc[2] > 0, "cluster " + i + " in front of the camera at aspect " + aspect.toFixed(2));
    assert.ok(Math.abs(ndc[0]) <= 0.85 && Math.abs(ndc[1]) <= 0.78, "cluster " + i + " framed at aspect " + aspect.toFixed(2) + " (" + ndc.map(v => v.toFixed(2)).join(", ") + ")");
  }
}
// Every named rate is at most 3 Hz and the list the QA reads is exactly those rates.
assert.deepEqual(Object.keys(eventRates).sort(), ["apertureHz", "beatHz", "blinkHz", "cueHz", "scanlineHz", "sweepHz", "tileHz", "waveHz"]);
for (const [name, hz] of Object.entries(eventRates)) assert.ok(hz > 0 && hz <= 3, name + " is at most 3 Hz (" + hz + ")");
assert.deepEqual([...flashRatesHz].sort(), Object.values(eventRates).sort());
assert.equal(beatHz, eventRates.beatHz);
// Mechanical guard: no literal multiplier of time in the scene shaders exceeds 3 (as fract(t*k) that is k Hz; as sin(t*k) it is k/2π Hz).
const shaderSource = readFileSync(new URL("../src/components/events/scene/shaders.ts", import.meta.url), "utf8");
const multipliers = [...shaderSource.matchAll(/(?:uTime|\bt)\s*\*\s*(\d*\.?\d+)|(\d*\.?\d+)\s*\*\s*(?:uTime|\bt)\b/g)].map(m => Number(m[1] ?? m[2]));
assert.ok(multipliers.every(k => k <= 3), "time multipliers in shaders stay at or below 3: " + multipliers.join(", "));
// Cluster budgets.
assert.equal(eventClusterInstanceCounts.length, 5);
for (const n of eventClusterInstanceCounts) assert.ok(Number.isInteger(n) && n > 0 && n <= 500, "cluster within the per-cluster budget: " + n);
assert.ok(eventClusterInstanceCounts.reduce((a, b) => a + b, 0) <= 2400, "clusters within the total budget");
assert.deepEqual(eventsBudget, { instancesPerCluster: 500, totalInstances: 2400, drawCalls: 14, maxDpr: 1.5 });
console.log("EVENTS_DATA_PASS");
