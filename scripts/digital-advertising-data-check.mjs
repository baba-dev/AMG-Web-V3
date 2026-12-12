import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { digitalAdvertisingContent: c, digitalAdvertisingRates: rates, flashRatesHz, digitalAdvertisingBudget: budget, digitalAdvertisingView: view, digitalAdvertisingCameraAt: cameraAt, digitalAdvertisingStages: stages, digitalAdvertisingStageContent: sc, digitalAdvertisingWindow: win, digitalAdvertisingMorphAt: morphAt, digitalAdvertisingReach: reach, digitalAdvertisingStageAt: stageAt, DIGITAL_ADVERTISING_ACCENT } = await import("../src/lib/digital-advertising.ts");
const { buildShapes, POINTS } = await import("../src/components/digital-advertising/scene/shapes.ts");
const { projectToNdc } = await import("../src/lib/pillar-stage.ts");
const { getSpecialismForRoute } = await import("../src/lib/specialisms.ts");

assert.equal(c.rootId, "digital-advertising");
assert.equal(c.headingText, "Digital Advertising");
assert.equal(c.kicker, "DIGITAL ADVERTISING / MUSCAT");
assert.deepEqual(c.heroHeadline, ["REACH,", "AIMED."]);
assert.equal(c.closingLine, "Scope agreed for each campaign.");
assert.equal(c.conceptNote, "Conceptual illustration and archive artwork, not new client deliverables.");
assert.deepEqual(c.idea.nodes.map(n => n.id), ["message", "audience", "placement", "learning"]);
assert.deepEqual(c.process.steps.map(p => p.id), ["aim", "place", "learn"]);
assert.equal(c.process.title.length, 2);
assert.deepEqual(sc.heroHeadline, c.heroHeadline);
assert.equal(sc.rootId, "digital-advertising");
assert.equal(sc.scrollLength, "700%");
assert.equal(stages.length, 4);
assert.deepEqual(stages.map(x => x.id), ["aim", "shape", "place", "learn"]);
assert.deepEqual(stages.map(x => x.kicker), ["01 / 04", "02 / 04", "03 / 04", "04 / 04"]);
assert.deepEqual(win, { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 });
assert.deepEqual(c.cases.map(x => x.id), ["mymo", "casabella"]);
assert.equal(c.scope.items.length, 3);
assert.equal(DIGITAL_ADVERTISING_ACCENT, "#8fd3ff");
assert.equal(getSpecialismForRoute("digital-advertising")?.accent, DIGITAL_ADVERTISING_ACCENT, "service record accent matches");

// Copy rules: no digits, platform names or claims; only documented material.
const texts = [];
const walk = v => { if (typeof v === "string") texts.push(v); else if (v && typeof v === "object") Object.entries(v).filter(([k]) => k !== "image").forEach(([, x]) => walk(x)); };
walk(c);
const banned = /[0-9%]|meta\b|google|facebook|instagram|tiktok|snapchat|linkedin|youtube|whatsapp|\bx ads|ticket|award|\bbest\b|leading|guarantee|results?\b|roas|\broi\b|revenue|increase|growth|conversion|sales|viral/i;
for (const t of texts) assert.ok(!banned.test(t.replace(/^\d\d \/ (\d\d)?/, "")), "banned term in: " + t);

// Deliverables must be documented: each name appears in the published case-study wording.
const sources = readFileSync(new URL("../src/lib/work/case-studies.ts", import.meta.url), "utf8").toLowerCase() + readFileSync(new URL("../src/lib/work/case-study-showcase.ts", import.meta.url), "utf8").toLowerCase();
for (const block of c.cases) for (const d of block.deliverables) assert.ok(sources.includes(d.name.toLowerCase()), "documented deliverable: " + d.name);

// Archive images: local WebP, explicit size, alt text, provenance in the caption, link to the real project page.
for (const block of c.cases) {
  const { src, width, height, alt, caption } = block.image;
  assert.ok(src.startsWith("/media/archive/") && src.endsWith(".webp"), "archive webp: " + src);
  assert.ok(existsSync(new URL("../public" + src, import.meta.url)), "file exists: " + src);
  assert.ok(width > 0 && height > 0 && alt.length > 10);
  assert.match(caption, /former website/i);
  assert.equal(block.href, "/work/" + (block.id === "casabella" ? "casabella-oman" : "mymo-express"));
}
assert.ok(existsSync(new URL("../public/media/specialisms/digital-advertising.svg", import.meta.url)), "directory art exists");

// Photosensitivity: every rate at most 3 Hz, and the list the QA reads is exactly those rates.
for (const [name, hz] of Object.entries(rates)) assert.ok(hz > 0 && hz <= 3, name + " is at most 3 Hz");
assert.deepEqual([...flashRatesHz].sort(), Object.values(rates).sort());
assert.deepEqual(budget, { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 });

// Camera: finite and continuous, and everything the hero draws stays inside the frame at every supported aspect.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let prev = cameraAt(0).position;
for (let p = 0.01; p <= 1.00001; p += 0.01) {
  const pose = cameraAt(p);
  assert.ok([...pose.position, ...pose.target].every(Number.isFinite));
  assert.ok(dist(pose.position, prev) < 2.5, "camera jump at " + p.toFixed(2));
  prev = pose.position;
}
assert.deepEqual(cameraAt(NaN), cameraAt(0));
// Morph: monotonic 0..5 with plateaus, and the stage index follows progress.
let lastMorph = -1;
for (let p = 0; p <= 1.00001; p += 0.005) { const m = morphAt(p); assert.ok(m >= lastMorph - 1e-9 && m >= 0 && m <= 5 + 1e-9, "morph monotonic at " + p.toFixed(3)); lastMorph = m; }
assert.equal(morphAt(0), 0);
assert.ok(Math.abs(morphAt(1) - 5) < 1e-6);
assert.deepEqual([0, 0.05, 0.2, 0.45, 0.55, 0.85, 0.99].map(stageAt), [-1, -1, 0, 1, 2, 3, -1], "intro and finale sit outside the four stages");
assert.equal(stageAt(0.12), 0);

// Framing: every point of every shape stays inside the frame at the stage poses, at every supported aspect.
const { shapes } = buildShapes();
assert.equal(shapes.length, 5);
let maxR = 0;
for (const sh of shapes) { assert.equal(sh.length, POINTS * 3); for (let i = 0; i < sh.length; i += 3) maxR = Math.max(maxR, Math.hypot(sh[i], sh[i + 1])); }
assert.ok(maxR <= reach, "shape radius " + maxR.toFixed(2) + " within reach " + reach);
for (const aspect of [16 / 9, 4 / 3, 1366 / 768, 900 / 700, 2560 / 1300]) for (const p of [0.13, 0.3, 0.5, 0.7, 0.88]) {
  const pose = cameraAt(p);
  const idx = Math.min(4, Math.round(morphAt(p)));
  const sh = shapes[idx];
  for (let i = 0; i < sh.length; i += 3 * 12) {
    const ndc = projectToNdc([sh[i], sh[i + 1], sh[i + 2]], pose, aspect, view);
    assert.ok(ndc[2] > 0, "in front of the camera");
    assert.ok(Math.abs(ndc[0]) <= 1.05 && Math.abs(ndc[1]) <= 1.05, "framed at aspect " + aspect.toFixed(2) + " p=" + p + " " + ndc.map(n => n.toFixed(2)));
  }
}

// Mechanical guard: no literal multiplier of time in the hero shaders exceeds 3, and every rate is a uniform.
const shaderSource = readFileSync(new URL("../src/components/digital-advertising/scene/shaders.ts", import.meta.url), "utf8");
const multipliers = [...shaderSource.matchAll(/(?:uTime|\bt)\s*\*\s*(\d*\.?\d+)|(\d*\.?\d+)\s*\*\s*(?:uTime|\bt)\b/g)].map(m => Number(m[1] ?? m[2]));
assert.ok(multipliers.every(k => k <= 3), "time multipliers in shaders stay at or below 3: " + multipliers.join(", "));
for (const u of ["uDriftHz", "uFlowHz", "uShimmerHz"]) assert.ok(shaderSource.includes(u), u + " used by the shader");
console.log("DIGITAL_ADVERTISING_DATA_PASS");
