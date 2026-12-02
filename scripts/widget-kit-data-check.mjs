import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { phaseAt, activeIndexAt, progressForIndex, clamp01, segment, remapScroll } = await import("../src/lib/widget-kit.ts");
const { campaignAnatomy } = await import("../src/lib/marketing-anatomy.ts");

const w = { wholeEnd: 0.04, dissectEnd: 0.3, expandEnd: 0.9 };
assert.equal(phaseAt(0, w), "whole");
assert.equal(phaseAt(0.04, w), "dissect");
assert.equal(phaseAt(0.3, w), "expand");
assert.equal(phaseAt(0.9, w), "reassemble");
assert.equal(phaseAt(1, w), "reassemble");
assert.equal(phaseAt(NaN, w), "whole", "NaN is treated as the start");
assert.equal(phaseAt(-5, w), "whole");
assert.equal(phaseAt(9, w), "reassemble");

assert.equal(clamp01(NaN), 0);
assert.equal(clamp01(2), 1);
assert.equal(segment(0.75, 0.5, 1), 0.5);
assert.equal(segment(0.1, 0.3, 0.9), 0);

assert.equal(activeIndexAt(0.3, 5, 0.3, 0.9), 0);
assert.equal(activeIndexAt(0.9, 5, 0.3, 0.9), -1);
assert.equal(activeIndexAt(0.29, 5, 0.3, 0.9), -1);
assert.equal(activeIndexAt(NaN, 5, 0.3, 0.9), -1);
for (let i = 0; i < 5; i++) {
  assert.equal(activeIndexAt(progressForIndex(i, 5, 0.3, 0.9), 5, 0.3, 0.9), i, "round trip " + i);
}

// Scroll re-anchoring when a widget's section changes height (static <-> pinned fly mode)
const oldBox = { top: 1000, height: 800 }, newBox = { top: 1000, height: 5000 };
assert.equal(remapScroll(100, oldBox, newBox), 100, "above the section: unchanged");
assert.equal(remapScroll(1400, oldBox, newBox), 3500, "inside: same fraction of the section");
assert.equal(remapScroll(2000, oldBox, newBox), 6200, "below: same distance past the section bottom");
assert.equal(remapScroll(6200, newBox, oldBox), 2000, "round trip below");
assert.equal(remapScroll(1000, { top: 1000, height: 0 }, newBox), 1000, "empty old section does not divide by zero");
assert.equal(remapScroll(1400, { top: 1000, height: 0 }, newBox), 6400, "below an empty section");
assert.equal(remapScroll(1000, oldBox, { top: 1200, height: 800 }), 1200, "section top moved: stays at its top");

const c = campaignAnatomy;
assert.deepEqual(c.layers.map(l => l.id), ["digital-marketing", "advertising-campaigns", "client-servicing", "brand-identity", "print-design"]);
for (const l of c.layers) {
  assert.ok(l.copy.length > 0, l.id + " has copy");
  assert.ok(!/[0-9%]/.test(l.copy), l.id + " copy makes no numeric claim");
}
assert.equal(c.figures.length, 2);
for (const f of c.figures) assert.match(f.provenance, /published case study/i);
assert.deepEqual(c.figures.map(f => f.display), ["105K", "35K"]);
assert.deepEqual(c.window, w);
assert.equal(c.caseHref, "/work/casabella-oman");
console.log("WIDGET_KIT_DATA_PASS");
