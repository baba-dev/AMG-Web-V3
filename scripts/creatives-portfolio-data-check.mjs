import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { creativesPortfolio: c } = await import("../src/lib/creatives-portfolio.ts");

assert.equal(c.rootId, "creatives-portfolio");
assert.equal(c.kicker, "PORTFOLIO / CREATIVES");
assert.deepEqual(c.heroHeadline, ["MADE WITH", "HEART."]);
assert.deepEqual(c.chapters.map(x => x.id), ["design", "photography", "film", "motion", "social", "events"]);
assert.deepEqual(c.chapters.map(x => x.number), ["01", "02", "03", "04", "05", "06"]);
assert.deepEqual(c.chapters.map(x => x.verb), ["Brief", "Shoot", "Roll", "Cut", "Release", "Live"]);
assert.deepEqual(c.chapters.map(x => x.headline), [
  "We start with a pile of ideas.", "Then we go looking for the light.", "Quiet on set. Rolling.",
  "We find the rhythm in the edit.", "Made for the thumb, not the thumbnail.", "And then it is in the room.",
]);
assert.equal(c.finale.line, "Roll credits.");
assert.deepEqual(c.finale.links.map(l => l.href), ["/work", "/work/case-studies"]);
assert.equal(c.conceptNote, "Placeholder artwork and original illustration. Not client deliverables.");

// Voice and claim rules: studio "we", no digits or claims.
const banned = /[0-9%]|award|guarantee|results?\b|revenue|increase|growth|roi\b|leading|sales|\bbest\b/i;
const texts = [c.kicker, c.intro, c.finale.line, c.conceptNote, ...c.finale.links.map(l => l.label)];
for (const ch of c.chapters) {
  assert.equal(ch.body.length, 2);
  for (const sentence of ch.body) assert.ok(sentence.trim().length > 0, ch.id + " empty body");
  assert.match(ch.body.join(" "), /\b(we|our)\b/i, ch.id + " must speak as we");
  texts.push(ch.headline, ch.discipline, ch.verb, ...ch.body, ch.slot);
  if (ch.media) texts.push(ch.media.alt, ch.media.caption);
}
for (const t of texts) assert.ok(!banned.test(t), "banned term in: " + t);

// Placeholder media: every chapter has a local, existing placeholder with truthful labelling.
for (const ch of c.chapters) {
  assert.ok(ch.media, ch.id + " needs placeholder media");
  const m = ch.media;
  assert.equal(m.src, `/media/creatives-portfolio/placeholder-${ch.id}.svg`);
  assert.ok(existsSync("public" + m.src), m.src + " missing");
  const svg = readFileSync("public" + m.src, "utf8");
  assert.match(svg, new RegExp(`viewBox="0 0 ${m.width} ${m.height}"`), m.src + " viewBox must match dimensions");
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(svg), m.src + " has an unescaped & (invalid XML, the browser will not draw it)");
  assert.ok(m.alt.length >= 20, ch.id + " alt too short");
  assert.match(m.caption, /^Placeholder image/, ch.id + " caption must say placeholder");
  assert.match(ch.slot, /^Your footage here/, ch.id + " slot text");
}
console.log("creatives-portfolio data check passed");
