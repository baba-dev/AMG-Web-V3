import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { downloads, downloadsContent: c } = await import("../src/lib/downloads.ts");
const { saasProducts } = await import("../src/lib/saas-products.ts");

assert.equal(downloads.length, 6);
assert.equal(new Set(downloads.map(d => d.id)).size, 6, "unique ids");
// Every PDF the SaaS page offers is on the Downloadables page; company documents (no product) are the only extras.
const saasDocs = saasProducts.flatMap(p => p.docs.map(d => d.href)).sort();
assert.deepEqual(downloads.filter(d => d.productId).map(d => d.href).sort(), saasDocs, "downloads match the SaaS documents");

assert.deepEqual(downloads.slice(0, 2).map(d => d.id), ["aiwa-media-group-brochure", "aiwa-service-directory"], "company documents lead the list");
for (const d of downloads) {
  const pub = p => new URL("../public" + p, import.meta.url);
  assert.ok(d.href.startsWith("/downloads/brochures/") && d.href.endsWith(".pdf"), "pdf path: " + d.href);
  assert.ok(existsSync(pub(d.href)), "pdf exists: " + d.href);
  const mb = statSync(pub(d.href)).size / 1e6;
  assert.ok(Math.abs(mb - parseFloat(d.size)) <= 0.06, d.href + " size label " + d.size + " vs " + mb.toFixed(2) + " MB");
  assert.ok(Number.isInteger(d.pages) && d.pages > 0, "pages");
  assert.ok(d.languages.length >= 1, "languages");
  assert.ok(d.cover.src.startsWith("/media/downloads/covers/") && d.cover.src.endsWith(".webp"), "cover webp");
  assert.ok(existsSync(pub(d.cover.src)), "cover exists: " + d.cover.src);
  assert.ok(d.cover.width > 0 && d.cover.height > 0 && d.cover.alt.length > 15, "cover size and alt");
  assert.ok(d.summary.length > 20 && d.summary.length < 130, "summary length: " + d.id);
}
// Copy rules: no invented claims or numbers in page copy.
for (const t of [c.kicker, ...c.heroHeadline, c.lead, c.note, c.closing]) assert.ok(!/[0-9%]|best|leading|award|guarantee/i.test(t), "banned term in: " + t);
console.log("downloads data check passed");
