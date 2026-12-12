import assert from "node:assert/strict";
import sharp from "sharp";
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
assert.match(c.heroLine, /After Hours/);
// Plain, human copy: no filler, no declarations, no invented numbers or claims.
const filler = /\b(we don'?t|we do not|never claim|no claims|world-class|cutting-edge|best-in-class|seamless(ly)?|unlock|elevate|leverage|synerg\w*|holistic|game-changing|in today'?s|at the end of the day|passion(ate)?|journey|tailored|bespoke|solutions?|innovative|dynamic|not client)\b/i;
const claims = /[0-9%$]|award|guarantee|results?\b|revenue|roi\b|leading|\bbest\b/i;
const texts = [c.kicker, ...c.heroHeadline, c.heroLine, c.bookLabel, c.finale.line, c.finale.body, ...c.finale.links.map(l => l.label)];
for (const p of c.programs) {
  assert.equal(p.body.length, 2);
  for (const s of p.body) { assert.ok(s.trim() && s.length <= 160, p.id + " sentence length"); assert.ok(/[.]$/.test(s), p.id + " ends with a full stop"); }
  texts.push(p.label, p.headline, p.linkLabel, ...p.body, ...p.gallery.flatMap(m => [m.title, m.alt]));
}
for (const t of texts) { assert.ok(!filler.test(t), "filler in: " + t); if (!/^PORTFOLIO|^\d/.test(t)) assert.ok(!claims.test(t), "claim in: " + t); }

const seen = new Set();
for (const p of c.programs) {
  assert.equal(p.gallery.length, 3);
  assert.match(p.lane, /^#[0-9a-f]{6}$/i);
  for (const m of p.gallery) {
    assert.match(m.src, /^\/media\/campaigns-portfolio\/[a-z-]+-1536\.webp$/);
    assert.equal(m.preview, m.src.replace("-1536", "-720"));
    assert.ok(m.alt.length >= 20 && m.title.trim());
    assert.ok(!seen.has(m.src), "duplicate artwork " + m.src);
    seen.add(m.src);
    for (const [src, width] of [[m.src, 1536], [m.preview, 720]]) {
      const info = await sharp("public" + src).metadata();
      assert.deepEqual([info.format, info.width, info.height], ["webp", width, width * 2 / 3]);
    }
  }
}
const logo = await sharp("public/media/campaigns-portfolio/after-hours.svg").metadata();
assert.deepEqual([logo.format, logo.width, logo.height], ["svg", 420, 144]);
console.log("campaigns-portfolio data check passed");
