import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const T = await import("../src/lib/testimonials.ts");
const { testimonials, sectors, testimonialsContent: c, testimonialsRates, flashRatesHz, testimonialsBudget, testimonialsCameraAt, testimonialsView, nodeLayout, testimonialsExtent, getTestimonial, forClient, forWork, forSpecialism, homepageShorts } = T;
const { projectToNdc } = await import("../src/lib/pillar-stage.ts");
const { clientRegistry } = await import("../src/lib/client-directory.ts");
const { workProjects } = await import("../src/lib/work/projects.ts");

assert.equal(c.rootId, "testimonials");
assert.equal(c.headingText, "Customer Testimonials");
assert.equal(testimonials.length, 12, "twelve testimonials");
assert.equal(new Set(testimonials.map(t => t.id)).size, 12, "unique ids");
assert.deepEqual(testimonials.map(t => t.company).slice(0, 3), ["Global Wealth Investments", "Fundoo Toys", "HealthZone Oman"]);
const aqua = testimonials.filter(t => /aqua/i.test(t.company));
assert.equal(aqua.length, 2, "both Aqua entries stay separate");
assert.notEqual(aqua[0].id, aqua[1].id);
assert.deepEqual(sectors.map(s => s.id), ["web", "tech", "marketing", "events"]);
for (const s of sectors) assert.ok(testimonials.some(t => t.sector === s.id), "sector populated: " + s.id);

// Company-level attribution only; no claims the owner removed.
const everyText = t => [t.company, t.sectorLine, t.period, t.headline, t.body, t.short ?? ""].join(" ");
for (const t of testimonials) {
  const text = everyText(t);
  assert.ok(!/\b(CEO|CFO|COO|Director|Manager|Founder|Owner|Mr|Mrs|Ms|Dr)\b/.test(text), "no person or role in " + t.id);
  assert.ok(!/170|%/.test(text), "no 170% or percentages in " + t.id);
  for (const fig of ["3,000", "105,000", "35,000"]) {
    if (text.includes(fig)) assert.ok(["mymo-express", "casabella-oman"].includes(t.id), fig + " only in the two campaign quotes, found in " + t.id);
  }
  if (t.short) assert.ok(t.short.length <= 230, "short ≤230 chars: " + t.id);
  assert.ok(t.headline.length > 10 && t.body.length > 80, "real copy: " + t.id);
}
assert.ok(getTestimonial("mymo-express").body.includes("3,000"));
assert.ok(getTestimonial("casabella-oman").body.includes("105,000") && getTestimonial("casabella-oman").body.includes("35,000"));
const burger = testimonials.find(t => /burger/i.test(t.company));
assert.ok(!/attendance|sponsor|logistics|production|tickets?/i.test(burger.body + burger.short), "no unconfirmed Burger Master claims");
const opes = testimonials.find(t => t.id === "aquapetro-opes-2024");
assert.deepEqual(opes.event, { dates: "22–24 April 2024", show: "Oman Petroleum & Energy Show", venue: "Oman Convention & Exhibition Centre, Muscat" });

// Links resolve.
for (const t of testimonials) {
  if (t.clientId) assert.ok(clientRegistry.some(x => x.id === t.clientId), "client exists: " + t.clientId);
  if (t.workSlug) assert.ok(workProjects.some(x => x.slug === t.workSlug), "work exists: " + t.workSlug);
}
assert.equal(forClient("health-zone-padel")[0].id, "healthzone-oman");
assert.equal(forClient("aquapetro-chemicals").length, 2);
assert.equal(forWork("mymo-express")[0].id, "mymo-express");
assert.equal(forClient("nobody").length, 0);
// Specialism pages that carry owner rules against results or named clients/events get no pull-quote.
for (const slug of ["branding", "marketing", "social", "events"]) assert.equal(forSpecialism(slug), undefined, slug + " page shows no pull-quote");
for (const slug of ["tech", "creatives", "corporate"]) assert.ok(forSpecialism(slug), slug + " page has a pull-quote");
// Page-level copy makes no unconfirmed claims: 12 statements from 11 clients, no "own words" or "published by" wording.
const pageCopy = [c.kicker, ...c.heroHeadline, c.lead, c.featuredLabel, c.closingLine, c.conceptNote, ...sectors.flatMap(s => [s.label, s.line])].join(" ");
assert.ok(!/own words|speaking for themselves|published by|published statement/i.test(pageCopy), "no overclaiming page copy: " + pageCopy);
assert.ok(!/Twelve clients/i.test(pageCopy) && /Twelve statements from eleven clients/.test(c.lead), "lead counts statements and clients correctly");
assert.equal(new Set(testimonials.map(t => t.clientId ?? t.company.replace(/,.*$/, ""))).size >= 10, true);
assert.ok(homepageShorts().length >= 8 && homepageShorts().every(t => t.short));
{
  const { homepageVoices, voiceLogo } = T;
  assert.ok(homepageVoices().length >= 5 && homepageVoices().every(t => t.short && t.clientId), "homepage voices all have a client");
  for (const t of homepageVoices()) for (const size of [300, 600]) assert.ok(existsSync("public" + voiceLogo(t.clientId, size)), t.id + ": logo " + size + " exists");
}

// Photosensitivity and budget.
for (const [name, hz] of Object.entries(testimonialsRates)) assert.ok(hz > 0 && hz <= 3, name + " ≤3 Hz");
assert.deepEqual([...flashRatesHz].sort(), Object.values(testimonialsRates).sort());
assert.deepEqual(testimonialsBudget, { instancesPerCluster: 1500, totalInstances: 1500, drawCalls: 8, maxDpr: 1.5 });
assert.equal(nodeLayout.length, 12);
assert.ok(nodeLayout.every(n => testimonials.some(t => t.id === n.id) && sectors.some(s => s.id === n.sector)));
assert.ok(nodeLayout.every(n => n.sector === getTestimonial(n.id).sector), "layout sector matches data");

// Camera continuity and framing of every node (and the extent box) at five aspects.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let prev = testimonialsCameraAt(0).position;
for (let p = 0.01; p <= 1.00001; p += 0.01) {
  const pose = testimonialsCameraAt(p);
  assert.ok([...pose.position, ...pose.target].every(Number.isFinite));
  assert.ok(dist(pose.position, prev) < 0.5, "camera jump at " + p.toFixed(2));
  prev = pose.position;
}
assert.deepEqual(testimonialsCameraAt(NaN), testimonialsCameraAt(0));
const points = [...testimonialsExtent, ...nodeLayout.map(n => n.position)];
for (const aspect of [16 / 9, 4 / 3, 1366 / 768, 900 / 700, 2560 / 1300]) {
  for (const p of [0, 0.5, 1]) {
    const pose = testimonialsCameraAt(p);
    for (const point of points) {
      const ndc = projectToNdc(point, pose, aspect, testimonialsView);
      assert.ok(ndc[2] > 0, "in front of the camera");
      assert.ok(Math.abs(ndc[0]) <= 0.9 && Math.abs(ndc[1]) <= 0.9, "framed at aspect " + aspect.toFixed(2) + " p=" + p + " (" + ndc.map(v => v.toFixed(2)).join(", ") + ")");
    }
  }
}
// No literal time multiplier above 3 in the scene shaders (once they exist).
const shaderPath = new URL("../src/components/testimonials/scene/shaders.ts", import.meta.url);
if (existsSync(shaderPath)) {
  const src = readFileSync(shaderPath, "utf8");
  const mult = [...src.matchAll(/(?:uTime|\bt)\s*\*\s*(\d*\.?\d+)|(\d*\.?\d+)\s*\*\s*(?:uTime|\bt)\b/g)].map(m => Number(m[1] ?? m[2]));
  assert.ok(mult.every(k => k <= 3), "time multipliers ≤3: " + mult.join(", "));
}
console.log("TESTIMONIALS_DATA_PASS");
