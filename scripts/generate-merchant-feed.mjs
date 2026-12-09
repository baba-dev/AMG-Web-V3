/**
 * Google Merchant Center product feed (RSS 2.0 with g: attributes), written to out/merchant/google-products.xml.
 * Every priced catalogue service is listed; services without a price (custom quotes) cannot be listed because
 * Merchant Center requires a price. custom_label_0 records how the service is bought so the owner can filter
 * online-checkout items from WhatsApp-only plans inside Merchant Center. Nothing is submitted from here.
 */
import { register } from "node:module";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { xmlEscape } from "./lib/search-export.mjs";
register("./ts-extless-loader.mjs", import.meta.url);
const { shopItems, productPath } = await import("../src/lib/shop/catalog.ts");
const { siteUrl, siteOrigin } = await import("../src/lib/seo.ts");
const { getDetail } = await import("../src/lib/shop/catalog-detail.ts");
const { productDescription, productTitle, categoryImagePath } = await import("../src/lib/shop/product-seo.ts");
const { shopLaunched } = await import("../src/lib/shop/launch.ts");

const root = resolve(process.env.AIWA_EXPORT_DIR ?? "out");
const listed = shopItems.filter(i => i.unitBaisa !== null);
const tag = (name, value) => `      <g:${name}>${xmlEscape(value)}</g:${name}>`;
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…");
const items = listed.map(i => {
  const d = getDetail(i.id);
  const longDescription = `${i.title} by Aiwa Media Group, Muscat, Oman. ${i.summary}. Typical timeline: ${i.timeline}. ${d.revisions}. Not included: ${d.exclusions}. Price is a starting price excluding 5% VAT; the final scope is confirmed with you.`;
  return ["    <item>",
    tag("id", i.id), tag("title", clip(i.title + " | Aiwa Media Group", 150)), tag("description", clip(longDescription, 5000)),
    tag("link", siteUrl(productPath(i))), tag("image_link", siteUrl(categoryImagePath(i))),
    tag("availability", "in_stock"), tag("condition", "new"), tag("price", `${(i.unitBaisa / 1000).toFixed(3)} OMR`),
    tag("brand", "Aiwa Media Group"), tag("identifier_exists", "no"), tag("mpn", i.id),
    tag("product_type", `${i.department} > ${i.category}`),
    tag("custom_label_0", i.mode === "checkout" ? "buy-online" : "whatsapp-plan"), tag("custom_label_1", i.productType), tag("custom_label_2", i.unitLabel || "n/a"),
    "    </item>"].join("\n");
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Aiwa Media Group services</title>
    <link>${xmlEscape(siteUrl("/shop"))}</link>
    <description>Creative, digital and technology services from Aiwa Media Group, Muscat, Oman.</description>
${items.join("\n")}
  </channel>
</rss>
`;
if (!existsSync(root)) throw new Error("Export directory missing: " + root);
mkdirSync(resolve(root, "merchant"), { recursive: true });
writeFileSync(resolve(root, "merchant/google-products.xml"), xml, "utf8");
console.log("MERCHANT_FEED_GENERATED", JSON.stringify({ origin: siteOrigin, launched: shopLaunched, listed: listed.length, unpriced: shopItems.length - listed.length }));
