import assert from "node:assert/strict";
import sharp from "sharp";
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
assert.match(c.conceptNote, /fictional festival.*AI-generated concept studies/);

// Voice and claim rules: studio "we", no digits or claims.
const banned = /[0-9%]|award|guarantee|results?\b|revenue|increase|growth|roi\b|leading|sales|\bbest\b/i;
const texts = [c.kicker, c.intro, c.finale.line, c.conceptNote, ...c.finale.links.map(l => l.label)];
for (const ch of c.chapters) {
  assert.equal(ch.body.length, 2);
  for (const sentence of ch.body) assert.ok(sentence.trim().length > 0, ch.id + " empty body");
  assert.match(ch.body.join(" "), /\b(we|our)\b/i, ch.id + " must speak as we");
  texts.push(ch.headline, ch.discipline, ch.verb, ...ch.body);
  if (ch.media) texts.push(ch.media.alt, ch.media.caption);
}
for (const t of texts) assert.ok(!banned.test(t), "banned term in: " + t);

// Verify the images behind both responsive candidates, including their intrinsic aspect ratio.
for (const { id, media } of c.chapters) {
  for (const [src, width] of [[media.smallSrc, 720], [media.src, 1440]]) {
    assert.equal(src, `/media/creatives-portfolio/high-tide-${id}-${width}.webp`);
    const info = await sharp("public" + src).metadata();
    assert.equal(info.format, "webp");
    assert.equal(info.width, width);
    assert.equal(info.height, width * 2 / 3);
  }
  assert.equal(media.width, 1440);
  assert.equal(media.height, 960);
  assert.ok(media.alt.length >= 20, id + " alt too short");
  assert.match(media.caption, /^High Tide \/ .+/);
  assert.match(media.provenance, /AI-generated concept/);
}
console.log("creatives-portfolio data check passed");
