import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { shopItems, getItem } = await import("../src/lib/shop/catalog.ts");
const { priceBasket, formatOmr } = await import("../src/lib/shop/pricing.ts");

// Catalog integrity.
assert.ok(shopItems.length >= 9);
assert.equal(new Set(shopItems.map(i => i.id)).size, shopItems.length, "unique ids");
for (const kind of ["service", "email", "credits"]) assert.ok(shopItems.some(i => i.kind === kind), kind);
for (const i of shopItems) {
  assert.ok(Number.isInteger(i.unitBaisa) && i.unitBaisa > 0, i.id + " price");
  assert.ok(Number.isInteger(i.maxQty) && i.maxQty >= 1, i.id + " maxQty");
  assert.ok(i.summary.includes("PLACEHOLDER"), i.id + " placeholder copy must be replaced consciously");
  assert.equal(getItem(i.id), i);
}
assert.equal(getItem("nope"), undefined);

// Money.
assert.equal(formatOmr(12500), "OMR 12.500");
assert.equal(formatOmr(500), "OMR 0.500");
assert.equal(formatOmr(0), "OMR 0.000");

// Basket.
const X = shopItems[0];
const merged = priceBasket([{ id: X.id, qty: 2 }, { id: X.id, qty: 1 }]);
assert.ok(merged.ok);
assert.equal(merged.lines.length, 1);
assert.equal(merged.lines[0].qty, 3);
assert.equal(merged.totalBaisa, 3 * X.unitBaisa);
const bad = [
  [], [{ id: "nope", qty: 1 }], [{ id: X.id, qty: 0 }], [{ id: X.id, qty: -1 }],
  [{ id: X.id, qty: 1.5 }], [{ id: X.id, qty: "2" }], [{ id: X.id, qty: X.maxQty + 1 }],
  [{ id: X.id, qty: X.maxQty }, { id: X.id, qty: 1 }], "x", null, { id: X.id, qty: 1 }, [null],
  Array.from({ length: 21 }, (_, n) => ({ id: "id" + n, qty: 1 })),
];
for (const b of bad) { const r = priceBasket(b); assert.equal(r.ok, false, JSON.stringify(b)); assert.ok(r.error); }
console.log("SHOP_DATA_PASS");
