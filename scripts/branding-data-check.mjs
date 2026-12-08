import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { brandingContent: c, brandingRates, flashRatesHz, brandingBudget, brandingView, brandingCameraAt, brandingMarkExtent } = await import("../src/lib/branding.ts");
const { projectToNdc } = await import("../src/lib/pillar-stage.ts");

assert.equal(c.rootId, "branding");
assert.equal(c.headingText, "Branding");
assert.equal(c.kicker, "BRANDING / MUSCAT");
assert.deepEqual(c.heroHeadline, ["IDENTITY", "WITH INTENT."]);
assert.equal(c.closingLine, "Scope agreed for each identity.");
assert.equal(c.conceptNote, "Conceptual illustration and archive artwork, not new client deliverables.");
assert.deepEqual(c.idea.nodes.map(n => n.id), ["mark", "grid", "colour", "type", "applications"]);
assert.deepEqual(c.cases.map(x => x.id), ["casabella", "mymo"]);
assert.deepEqual(c.cases[0].deliverables.map(d => d.name), ["Logo design", "Brand identity", "Theme design", "Business cards"]);
assert.deepEqual(c.cases[1].deliverables.map(d => d.name), ["Brand guidelines", "Digital marketing", "Advertising management", "Signage and print"]);
assert.equal(c.process.length, 3);

// Copy rules: no digits or claims; only documented material.
const texts = [];
const walk = v => { if (typeof v === "string") texts.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
const { image: _a, ...casabella } = c.cases[0], { image: _b, ...mymo } = c.cases[1];
walk({ ...c, cases: [casabella, mymo] });
const banned = /[0-9%]|ticket|catering|award|\bbest\b|leading|guarantee|results?\b|revenue|increase|growth|roi\b|rebrand|sales/i;
for (const t of texts) assert.ok(!banned.test(t.replace(/^\d\d \/ (\d\d)?/, "")), "banned term in: " + t);

// Archive images: local WebP, explicit size, alt text, provenance in the caption.
for (const block of c.cases) {
  const { src, width, height, alt, caption } = block.image;
  assert.ok(src.startsWith("/media/archive/") && src.endsWith(".webp"), "archive webp: " + src);
  assert.ok(existsSync(new URL("../public" + src, import.meta.url)), "file exists: " + src);
  assert.ok(width > 0 && height > 0, "explicit dimensions");
  assert.ok(alt.length > 10, "alt text");
  assert.match(caption, /former website/i);
  assert.equal(block.href, "/work/" + (block.id === "casabella" ? "casabella-oman" : "mymo-express"));
}

// Photosensitivity: every rate at most 3 Hz, and the list the QA reads is exactly those rates.
for (const [name, hz] of Object.entries(brandingRates)) assert.ok(hz > 0 && hz <= 3, name + " is at most 3 Hz");
assert.deepEqual([...flashRatesHz].sort(), Object.values(brandingRates).sort());
assert.deepEqual(brandingBudget, { instancesPerCluster: 1500, totalInstances: 1500, drawCalls: 8, maxDpr: 1.5 });

// Camera: finite and continuous, and the mark stays inside the frame at every supported aspect.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let prev = brandingCameraAt(0).position;
for (let p = 0.01; p <= 1.00001; p += 0.01) {
  const pose = brandingCameraAt(p);
  assert.ok([...pose.position, ...pose.target].every(Number.isFinite));
  assert.ok(dist(pose.position, prev) < 0.5, "camera jump at " + p.toFixed(2));
  prev = pose.position;
}
assert.deepEqual(brandingCameraAt(NaN), brandingCameraAt(0));
for (const aspect of [16 / 9, 4 / 3, 1366 / 768, 900 / 700, 2560 / 1300]) {
  for (const p of [0, 0.5, 1]) {
    const pose = brandingCameraAt(p);
    for (const point of brandingMarkExtent) {
      const ndc = projectToNdc(point, pose, aspect, brandingView);
      assert.ok(ndc[2] > 0, "in front of the camera");
      assert.ok(Math.abs(ndc[0]) <= 0.9 && Math.abs(ndc[1]) <= 0.9, "mark framed at aspect " + aspect.toFixed(2) + " p=" + p + " (" + ndc.map(v => v.toFixed(2)).join(", ") + ")");
    }
  }
}
// Mechanical guard: no literal multiplier of time in the hero shaders exceeds 3.
const shaderSource = readFileSync(new URL("../src/components/branding/scene/shaders.ts", import.meta.url), "utf8");
const multipliers = [...shaderSource.matchAll(/(?:uTime|\bt)\s*\*\s*(\d*\.?\d+)|(\d*\.?\d+)\s*\*\s*(?:uTime|\bt)\b/g)].map(m => Number(m[1] ?? m[2]));
assert.ok(multipliers.every(k => k <= 3), "time multipliers in shaders stay at or below 3: " + multipliers.join(", "));
// Every rate the shaders use is a uniform fed from brandingRates.
for (const u of ["uDriftHz", "uMorphHz", "uShimmerHz"]) assert.ok(shaderSource.includes(u), u + " used by the shader");
console.log("BRANDING_DATA_PASS");
