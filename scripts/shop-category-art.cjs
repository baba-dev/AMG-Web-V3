/**
 * Renders one original, text-free 1200x1200 JPEG per shop category to public/media/shop/ (social cards, product pages and the
 * Merchant feed). Contour rosettes echo the shop's line art. Requires Playwright (preinstalled in CI browser lanes):
 *   node scripts/shop-category-art.cjs
 */
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const { resolve } = require("node:path");
const cats = require("./lib/shop-categories.json");
const accents = { "creative-and-production": "#ff5a3c", "marketing-and-growth": "#f5b829", development: "#5ad1c1", "business-technology": "#7ea2ff", "events-and-physical-media": "#ff7fb0", "packages-and-consulting": "#b79bff" };
function art(seed, accent) {
  const lobes = 3 + (seed % 6), phase = (seed * 41) % 360, rings = 16, paths = [];
  for (let i = 0; i < rings; i++) {
    const r = 70 + i * 24, amp = 6 + i * 2.4, pts = [];
    for (let k = 0; k <= 180; k++) {
      const a = (k / 180) * Math.PI * 2, rr = r + Math.sin(a * lobes + (phase * Math.PI) / 180 + i * 0.45) * amp;
      pts.push(`${k ? "L" : "M"}${(600 + Math.cos(a) * rr).toFixed(1)} ${(600 + Math.sin(a) * rr).toFixed(1)}`);
    }
    paths.push(`<path d="${pts.join("")}" stroke="${i % 5 === 0 ? accent : "#f5f5f3"}" stroke-opacity="${i % 5 === 0 ? 0.95 : 0.28 + (i / rings) * 0.25}" stroke-width="${i % 5 === 0 ? 3 : 1.6}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200"><defs><radialGradient id="g" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="#0f0f0f" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="1200" fill="#0f0f0f"/><rect width="1200" height="1200" fill="url(#g)"/><g fill="none">${paths.join("")}</g></svg>`;
}
(async () => {
  const out = resolve(__dirname, "../public/media/shop");
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
  for (const [i, c] of cats.entries()) {
    await page.setContent(`<body style="margin:0">${art(i + 1, accents[c.department] ?? "#ff5a3c")}</body>`);
    await page.screenshot({ path: resolve(out, c.slug + ".jpg"), type: "jpeg", quality: 82 });
  }
  await browser.close();
  console.log("rendered", cats.length);
})();
