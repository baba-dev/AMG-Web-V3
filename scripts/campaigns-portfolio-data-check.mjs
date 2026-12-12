import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { campaignsPortfolio: c } = await import("../src/lib/campaigns-portfolio.ts");
const { publishedRoutes } = await import("../src/lib/public-routes.ts");

assert.equal(c.kicker, "PORTFOLIO / CAMPAIGNS");
assert.equal(c.bookHref, "/contact/book");
assert.deepEqual(c.programs.map(p => p.id), ["marketing", "digital-advertising", "brand-identity", "events"]);
assert.deepEqual(c.programs.map(p => p.number), ["01", "02", "03", "04"]);
assert.deepEqual(c.programs.map(p => p.hasBookingCta), [true, false, false, false], "only Marketing carries a panel CTA");
assert.deepEqual(c.programs.map(p => p.href), ["/services/marketing", "/services/digital-advertising", "/services/branding", "/services/events"]);
assert.deepEqual(c.finale.links.map(l => l.href), ["/work", "/work/case-studies"]);
const routes = new Set(publishedRoutes.map(r => r.path));
for (const href of [...c.programs.map(p => p.href), ...c.finale.links.map(l => l.href), c.bookHref]) {
  assert.ok(routes.has(href) || routes.has(href + "/"), "link target not a public route: " + href);
}
assert.equal(c.placeholderNote.split(/[.!?]\s/).length, 2, "placeholder note: two short sentences at most");

// Plain, human copy: no filler, no declarations, no invented numbers or claims.
const filler = /\b(we don'?t|we do not|never claim|no claims|world-class|cutting-edge|best-in-class|seamless(ly)?|unlock|elevate|leverage|synerg\w*|holistic|game-changing|in today'?s|at the end of the day|passion(ate)?|journey|tailored|bespoke|solutions?|innovative|dynamic|not client)\b/i;
const claims = /[0-9%$]|award|guarantee|results?\b|revenue|roi\b|leading|\bbest\b/i;
const texts = [c.kicker, ...c.heroHeadline, c.heroLine, c.bookLabel, c.finale.line, c.finale.body, c.placeholderNote, ...c.finale.links.map(l => l.label)];
for (const p of c.programs) {
  assert.equal(p.body.length, 2);
  for (const s of p.body) { assert.ok(s.trim() && s.length <= 160, p.id + " sentence length"); assert.ok(/[.]$/.test(s), p.id + " ends with a full stop"); }
  texts.push(p.label, p.headline, p.linkLabel, ...p.body, p.media.alt);
}
for (const t of texts) { assert.ok(!filler.test(t), "filler in: " + t); if (!/^PORTFOLIO|^\d/.test(t)) assert.ok(!claims.test(t), "claim in: " + t); }

// Media: local placeholders that exist, match their viewBox and are well-formed XML (no bare ampersands).
for (const p of c.programs) {
  const m = p.media;
  assert.equal(m.src, `/media/campaigns-portfolio/placeholder-${p.id}.svg`);
  assert.ok(existsSync("public" + m.src), m.src + " missing");
  const svg = readFileSync("public" + m.src, "utf8");
  assert.match(svg, /viewBox="0 0 1200 800"/);
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(svg), m.src + " has an unescaped &");
  assert.match(svg, /PLACEHOLDER/);
  assert.match(p.lane, /^#[0-9a-f]{6}$/i);
}
console.log("campaigns-portfolio data check passed");
