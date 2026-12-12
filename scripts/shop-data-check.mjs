import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { readBoundedBody } = await import("../functions/_lib/bounded-body.ts");
const { onRequest: apiMiddleware } = await import("../functions/api/_middleware.ts");
const bodyRequest = body => new Request("https://example.test/api/checkout", { method: "POST", body });
assert.equal(await readBoundedBody(bodyRequest("abc"), 3), "abc");
assert.equal(await readBoundedBody(bodyRequest("éé"), 3), null, "UTF-8 bytes, not code units");
assert.equal(await readBoundedBody(bodyRequest("abcd"), 3), null);
assert.equal(await readBoundedBody(new Request("https://example.test/api/checkout", { method: "POST", headers: {"content-length":"100"}, body:"x" }), 3), null);
const protectedResponse = await apiMiddleware({next: async () => new Response("ok", {headers:{"Cache-Control":"public"}})});
assert.equal(protectedResponse.headers.get("cache-control"),"no-store");
assert.equal(protectedResponse.headers.get("referrer-policy"),"no-referrer");
assert.equal(await protectedResponse.text(),"ok");
const hiddenError = await apiMiddleware({next: async () => { throw new Error("SECRET_TEST_VALUE"); }});
assert.equal(hiddenError.status,503);
assert.ok(!(await hiddenError.text()).includes("SECRET_TEST_VALUE"));
const { shopItems, getItem } = await import("../src/lib/shop/catalog.ts");
const { priceBasket, formatOmr } = await import("../src/lib/shop/pricing.ts");

// Catalog integrity (generated from the owner's catalogue; see scripts/import-shop-catalogue.mjs).
const { getCheckoutItem, shopCategories, shopDepartments } = await import("../src/lib/shop/catalog.ts");
const { getDetail } = await import("../src/lib/shop/catalog-detail.ts");
const { catalogueRequirements } = await import("../src/lib/shop/catalogue-intake.generated.ts");
const { productTitle, productDescription, productSchema, categoryImagePath } = await import("../src/lib/shop/product-seo.ts");
const { existsSync } = await import("node:fs");
assert.equal(shopItems.length, 510, "the full 510-service catalogue (48 launch + 462 expansion)");
assert.equal(new Set(shopItems.map(i => i.id)).size, shopItems.length, "unique ids");
assert.equal(new Set(shopItems.map(i => i.slug)).size, shopItems.length, "unique slugs");
for (const i of shopItems) {
  assert.ok(Number.isInteger(i.maxQty) && i.maxQty >= 1, i.id + " maxQty");
  assert.ok(i.mode === "checkout" || i.mode === "whatsapp", i.id + " mode");
  assert.ok(i.unitBaisa === null || (Number.isInteger(i.unitBaisa) && i.unitBaisa > 0), i.id + " price");
  if (i.mode === "checkout") assert.ok(i.unitBaisa > 0 && ["Fixed price", "Configurable", "Bundle", "Usage-based"].includes(i.productType), i.id + " checkout needs a price and a one-off type");
  else assert.ok(["Recurring", "Annual subscription", "Bespoke quote"].includes(i.productType), i.id + " recurring and quote-only items are WhatsApp only");
  const d = getDetail(i.id);
  assert.ok(i.summary && i.timeline && d.requirements && d.exclusions && d.revisions && d.workflow.length, i.id + " delivery copy present");
  assert.ok(catalogueRequirements[i.id] === d.requirements, i.id + " intake requirements match");
  assert.ok(d.related.every(r => getItem(r)), i.id + " related services exist");
  assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.slug) && !["checkout", "thanks", "intake"].includes(i.slug), i.id + " slug is a safe, unreserved path segment");
  const t = productTitle(i), desc = productDescription(i);
  assert.ok(t.length <= 66 && t.includes(i.title.slice(0, 20)), i.id + " title " + t);
  assert.ok(desc.length >= 80 && desc.length <= 175, i.id + " description length " + desc.length);
  assert.equal(getItem(i.id), i);
  assert.equal(getCheckoutItem(i.id), i.mode === "checkout" ? i : undefined);
}
assert.equal(shopItems.filter(i => i.mode === "checkout").length, 190);
assert.equal(shopItems.filter(i => i.mode === "whatsapp").length, 320);
assert.equal(shopItems.filter(i => i.unitBaisa === null).length, 233, "quote-only services have no price");
assert.equal(shopCategories().reduce((n, c) => n + c.items.length, 0), 510);
assert.equal(shopCategories().length, 22);
assert.equal(shopDepartments().length, 6);
assert.equal(new Set(shopItems.map(i => productTitle(i))).size, 510, "every product title is unique");
assert.equal(new Set(shopItems.map(i => productDescription(i))).size, 510, "every product description is unique");
for (const c of shopCategories()) assert.ok(existsSync(new URL("../public" + categoryImagePath(c.items[0]), import.meta.url)), c.slug + " artwork exists");
const pricedSchema = productSchema(getItem("AMG-BR-001")), quoted = productSchema(shopItems.find(i => i.unitBaisa === null));
assert.equal(pricedSchema["@type"], "Product");
assert.equal(pricedSchema.offers.price, "65.000");
assert.equal(pricedSchema.offers.priceCurrency, "OMR");
assert.equal(pricedSchema.offers.priceSpecification.valueAddedTaxIncluded, false);
assert.equal(quoted["@type"], "Service");
assert.ok(!("offers" in quoted) && !("aggregateRating" in pricedSchema), "no offer for quote-only services, no invented ratings");
// Service page shop strips: three real, distinct services each, and a link the shop understands.
const { serviceShopFeatures, featuredFor } = await import("../src/lib/shop/featured.ts");
const { serviceContentSlugs } = await import("../src/lib/routes.ts");
assert.deepEqual(Object.keys(serviceShopFeatures).sort(), [...Object.values(serviceContentSlugs), "photography"].sort(), "a strip for every service page, plus the dedicated Photography page");
for (const [key, f] of Object.entries(serviceShopFeatures)) {
  assert.equal(new Set(f.ids).size, 3, key + " features three distinct services");
  for (const id of f.ids) assert.ok(getItem(id), key + " feature exists: " + id);
  const params = new URLSearchParams(f.query);
  const cats = new Set(shopCategories().map(c => c.slug)), depts = new Set(shopDepartments().map(d => d.slug));
  for (const c of (params.get("category") ?? "").split(",").filter(Boolean)) assert.ok(cats.has(c), key + " category " + c);
  if (params.get("department")) assert.ok(depts.has(params.get("department")), key + " department");
  assert.equal(featuredFor(key).items.length, 3);
}
assert.ok(!serviceShopFeatures.creatives.query.includes("branding"), "Creative production excludes the branding category");
assert.equal(getItem("nope"), undefined);
const A = "AMG-SE-011", B = "AMG-BR-001", C = "AMG-GD-009", D = "AMG-WB-006";
assert.equal(getItem(A).unitBaisa, 40000);
assert.equal(getItem(B).unitBaisa, 65000);
const REC = shopItems.find(i => i.productType === "Recurring");
const QUOTE = shopItems.find(i => i.unitBaisa === null);
assert.equal(priceBasket([{ id: REC.id, qty: 1 }]).ok, false, "recurring items cannot be bought online");
assert.equal(priceBasket([{ id: QUOTE.id, qty: 1 }]).ok, false, "quote-only items cannot be bought online");

// WhatsApp routing.
const { whatsappLink, whatsappMessage, WHATSAPP_NUMBER } = await import("../src/lib/shop/whatsapp.ts");
assert.equal(WHATSAPP_NUMBER, "96896138461");
const wl = new URL(whatsappLink(REC));
assert.equal(wl.origin + wl.pathname, "https://wa.me/96896138461");
assert.equal(wl.searchParams.get("text"), whatsappMessage(REC));
assert.ok(whatsappMessage(REC).includes(REC.title) && whatsappMessage(REC).includes(REC.id) && /from OMR [\d.]+ \/ /.test(whatsappMessage(REC)));
assert.ok(/ask for a quote/.test(whatsappMessage(QUOTE)) && !/from OMR/.test(whatsappMessage(QUOTE)));
const tricky = { ...REC, title: 'A&B "x" #1\n%20', unitBaisa: 1500 };
assert.equal(new URL(whatsappLink(tricky)).searchParams.get("text"), whatsappMessage(tricky), "message survives URL encoding");

// Money.
assert.equal(formatOmr(12500), "OMR 12.500");
assert.equal(formatOmr(500), "OMR 0.500");
assert.equal(formatOmr(0), "OMR 0.000");

// Basket.
const X = getItem(A);
const merged = priceBasket([{ id: X.id, qty: 2 }, { id: X.id, qty: 1 }]);
assert.ok(merged.ok);
assert.equal(merged.lines.length, 1);
assert.equal(merged.lines[0].qty, 3);
assert.equal(merged.subtotalBaisa, 3 * X.unitBaisa);
assert.equal(merged.vatBaisa, Math.round(merged.subtotalBaisa * 0.05), "5% VAT");
assert.equal(merged.totalBaisa, merged.subtotalBaisa + merged.vatBaisa);
assert.equal(priceBasket([{ id: A, qty: 1 }, { id: B, qty: 1 }]).vatBaisa, 5250, "VAT on 105.000 OMR");
assert.equal(priceBasket([{ id: "AMG-SE-011", qty: 1 }]).totalBaisa, 42000);
const bad = [
  [], [{ id: "nope", qty: 1 }], [{ id: X.id, qty: 0 }], [{ id: X.id, qty: -1 }],
  [{ id: X.id, qty: 1.5 }], [{ id: X.id, qty: "2" }], [{ id: X.id, qty: X.maxQty + 1 }],
  [{ id: X.id, qty: X.maxQty }, { id: X.id, qty: 1 }], "x", null, { id: X.id, qty: 1 }, [null],
  Array.from({ length: 21 }, (_, n) => ({ id: "id" + n, qty: 1 })),
];
for (const b of bad) { const r = priceBasket(b); assert.equal(r.ok, false, JSON.stringify(b)); assert.ok(r.error); }

// ---- Paymob ----
const { createHmac } = await import("node:crypto");
const { createIntention, verifyCallbackHmac, parseCallback, paymobHmacString } = await import("../functions/_lib/paymob.ts");
const hmacSecret = "test-hmac-secret";
const cb = {
  type: "TRANSACTION",
  obj: {
    id: 217503754, pending: false, amount_cents: 12500, success: true, is_auth: false, is_capture: false,
    is_standalone_payment: true, is_voided: false, is_refunded: false, is_3d_secure: true, integration_id: 4001,
    has_parent_transaction: false, created_at: "2026-12-08T11:33:44.592345", currency: "OMR", error_occured: false,
    owner: 2346, order: { id: 9876, merchant_order_id: "AIWA-ABCDEFGHIJ" },
    source_data: { pan: "2346", sub_type: "MasterCard", type: "card" },
  },
};
// Independent fixture: built by hand in the documented order, not via the code under test.
const manual = "12500" + "2026-12-08T11:33:44.592345" + "OMR" + "false" + "false" + "217503754" + "4001" + "true" + "false" + "false" + "false" + "true" + "false" + "9876" + "2346" + "false" + "2346" + "MasterCard" + "card" + "true";
assert.equal(paymobHmacString(cb), manual);
const good = createHmac("sha512", hmacSecret).update(manual).digest("hex");
const henv = { PAYMOB_HMAC_SECRET: hmacSecret };
assert.equal(await verifyCallbackHmac(henv, cb, good), true);
assert.equal(await verifyCallbackHmac(henv, cb, good.toUpperCase()), true);
assert.equal(await verifyCallbackHmac(henv, cb, good.slice(0, -1) + (good.endsWith("0") ? "1" : "0")), false);
assert.equal(await verifyCallbackHmac(henv, cb, ""), false);
assert.equal(await verifyCallbackHmac(henv, cb, "abc"), false);
assert.equal(await verifyCallbackHmac(henv, null, good), false);
const tampered = structuredClone(cb); tampered.obj.amount_cents = 100;
assert.equal(await verifyCallbackHmac(henv, tampered, good), false);
assert.deepEqual(parseCallback(cb), { orderRef: "AIWA-ABCDEFGHIJ", success: true, amountBaisa: 12500, currency: "OMR", paymobTxnId: "217503754", paymobOrderId: "9876" });
assert.equal(parseCallback({ obj: { ...cb.obj, success: false } }).success, false);
assert.equal(parseCallback({ obj: { ...cb.obj, pending: true } }).success, false);
assert.equal(parseCallback({ obj: { ...cb.obj, is_refunded: true } }).success, false);
for (const m of [null, {}, { obj: null }, { obj: { order: {} } }, "x"]) assert.equal(parseCallback(m), null);

const penv = { PAYMOB_SECRET_KEY: "sk_test_SECRET", PAYMOB_PUBLIC_KEY: "pk_test_PUB", PAYMOB_HMAC_SECRET: hmacSecret, PAYMOB_INTEGRATION_IDS: "4001, 4002", SITE_ORIGIN: "https://aiwamediagroup.example", DB: null };
const priced = priceBasket([{ id: A, qty: 2 }, { id: D, qty: 1 }]);
let seen;
const fakeFetch = async (url, init) => { seen = { url, init, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ client_secret: "cs_abc", id: "int_1", intention_order_id: 9876 }), { status: 201 }); };
const out = await createIntention(penv, { orderRef: "AIWA-ABCDEFGHIJ", totalBaisa: priced.totalBaisa, vatBaisa: priced.vatBaisa, items: priced.lines, customer: { name: "Sara Al Balushi", email: "s@example.com", phone: "+96890000000" }, fetchImpl: fakeFetch });
assert.equal(out.checkoutUrl, "https://oman.paymob.com/unifiedcheckout/?publicKey=pk_test_PUB&clientSecret=cs_abc");
assert.equal(out.paymobIntentionId, "int_1");
assert.equal(out.paymobOrderId, "9876");
assert.equal(seen.url, "https://oman.paymob.com/v1/intention/");
assert.equal(seen.init.method, "POST");
assert.equal(seen.init.headers.Authorization, "Token sk_test_SECRET");
assert.equal(seen.body.amount, priced.totalBaisa);
assert.equal(seen.body.currency, "OMR");
assert.deepEqual(seen.body.payment_methods, [4001, 4002]);
assert.equal(seen.body.special_reference, "AIWA-ABCDEFGHIJ");
assert.equal(seen.body.items.reduce((n, i) => n + i.amount, 0), seen.body.amount, "line items plus the VAT line equal the amount");
assert.equal(seen.body.items.at(-1).name, "VAT 5%");
assert.equal(seen.body.billing_data.first_name, "Sara");
assert.equal(seen.body.billing_data.last_name, "Al Balushi");
assert.equal(seen.body.notification_url, "https://aiwamediagroup.example/api/paymob-webhook");
assert.equal(seen.body.redirection_url, "https://aiwamediagroup.example/shop/thanks?ref=AIWA-ABCDEFGHIJ");
await assert.rejects(() => createIntention(penv, { orderRef: "X", totalBaisa: 1000, items: priced.lines, customer: { name: "Single", email: "s@example.com", phone: "123456" }, fetchImpl: async () => new Response("denied sk_test_SECRET", { status: 401 }) }), e => !String(e.message).includes("sk_test_SECRET") && /Paymob/.test(e.message));
await assert.rejects(() => createIntention(penv, { orderRef: "X", totalBaisa: 1000, items: priced.lines, customer: { name: "Single", email: "s@example.com", phone: "123456" }, fetchImpl: async () => new Response(JSON.stringify({}), { status: 201 }) }), /Paymob/);
await assert.rejects(() => createIntention(penv, { orderRef: "X", totalBaisa: 1000, items: priced.lines, customer: { name: "Single", email: "s@example.com", phone: "123456" }, fetchImpl: async () => new Response(JSON.stringify({ client_secret: "cs", id: "i" }), { status: 201 }) }), /Paymob/, "an intention without an order id cannot be bound to our order");
assert.equal(parseCallback(cb).paymobOrderId, "9876");
assert.equal(parseCallback({ obj: { ...cb.obj, order: { merchant_order_id: "AIWA-ABCDEFGHIJ" } } }), null, "callback without a Paymob order id is unusable");

// ---- Orders (real SQLite via node:sqlite running the real migration) ----
const { DatabaseSync } = await import("node:sqlite");
const { readFileSync } = await import("node:fs");
const { newOrderRef, createOrder, getOrder, markPaid, markFailed, markEmailSent, setIntentionId, claimEmail, releaseEmailClaim, countRecentPending } = await import("../functions/_lib/orders.ts");
function makeDb() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync(new URL("../migrations/0001_orders.sql", import.meta.url), "utf8"));
  sql.exec(readFileSync(new URL("../migrations/0003_order_vat_intake.sql", import.meta.url), "utf8"));
  const wrap = (stmt, args = []) => ({
    bind: (...a) => wrap(stmt, a),
    run: async () => { const r = stmt.run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
    first: async () => stmt.get(...args) ?? null,
    all: async () => ({ results: stmt.all(...args) }),
  });
  return { prepare: q => wrap(sql.prepare(q)) };
}
globalThis.__makeDb = makeDb;
const odb = makeDb();
const base = { ref: "AIWA-AAAAAAAAAA", subtotalBaisa: 11900, vatBaisa: 600, totalBaisa: 12500, currency: "OMR", customer: { name: "Sara", email: "s@example.com", phone: "+96890000000", note: "hello" }, items: [{ id: A, title: "100 tool credits", qty: 2, lineBaisa: 10000 }] };
await createOrder(odb, base);
const row = await getOrder(odb, base.ref);
assert.equal(row.status, "pending");
assert.equal(row.total_baisa, 12500);
assert.equal(row.customer_email, "s@example.com");
assert.deepEqual(JSON.parse(row.items_json), base.items);
assert.equal(row.paid_at, null);
assert.equal(await getOrder(odb, "AIWA-NOPE"), null);
assert.deepEqual(await Promise.all([markPaid(odb, base.ref, "t1"), markPaid(odb, base.ref, "t2")]).then(r => r.sort()), [false, true]);
const paid = await getOrder(odb, base.ref);
assert.equal(paid.status, "paid");
assert.ok(paid.paid_at);
assert.equal(await markPaid(odb, base.ref, "t3"), false);
await markFailed(odb, base.ref);
assert.equal((await getOrder(odb, base.ref)).status, "paid", "failed must not undo paid");
assert.equal(await markPaid(odb, "AIWA-MISSING", "t"), false);
await markEmailSent(odb, base.ref, "receipt");
const afterMail = await getOrder(odb, base.ref);
assert.ok(afterMail.receipt_sent_at);
assert.equal(afterMail.work_order_sent_at, null);
await markEmailSent(odb, base.ref, "work_order");
assert.ok((await getOrder(odb, base.ref)).work_order_sent_at);
await createOrder(odb, { ...base, ref: "AIWA-BBBBBBBBBB" });
await markFailed(odb, "AIWA-BBBBBBBBBB");
assert.equal((await getOrder(odb, "AIWA-BBBBBBBBBB")).status, "failed");
await setIntentionId(odb, "AIWA-BBBBBBBBBB", "int_9", "77");
assert.equal((await getOrder(odb, "AIWA-BBBBBBBBBB")).paymob_intention_id, "int_9");
assert.equal((await getOrder(odb, "AIWA-BBBBBBBBBB")).paymob_order_id, "77");
await assert.rejects(() => createOrder(odb, base), "duplicate ref rejected");
const refs = new Set(Array.from({ length: 1000 }, () => newOrderRef()));
assert.equal(refs.size, 1000);
for (const r of refs) assert.match(r, /^AIWA-[A-Z2-7]{10}$/);

// ---- Mail ----
const { buildWorkOrderEmail, buildReceiptEmail, escapeHtml } = await import("../functions/_lib/mail-templates.ts");
const { sendMail } = await import("../functions/_lib/mail.ts");
const evil = { ...paid, customer_name: 'A <b>"x"', customer_note: "<img src=x onerror=alert(1)>\nBcc: x@y.z", customer_email: "s@example.com" };
const wo = buildWorkOrderEmail(evil, "imaad@aiwamediagroup.com");
assert.equal(wo.to, "imaad@aiwamediagroup.com");
assert.ok(wo.subject.includes("AIWA-AAAAAAAAAA"));
assert.ok(!/[\r\n]/.test(wo.subject));
for (const needle of ["100 tool credits", "2", "OMR 10.000", "OMR 11.900", "VAT 5%: OMR 0.600", "OMR 12.500", "+96890000000", "s@example.com"]) assert.ok(wo.text.includes(needle), "work order text has " + needle);
assert.ok(wo.html.includes("&lt;img src=x onerror=alert(1)&gt;"));
assert.match(wo.html,/src="https:\/\/aiwamediagroup\.com\/branding\/email\/aiwa-logo\.png"/);
assert.ok(!wo.html.includes("<img src=x"));
assert.ok(!wo.html.includes('A <b>'));
assert.ok(wo.html.includes("A &lt;b&gt;&quot;x&quot;"));
const rc = buildReceiptEmail(evil);
assert.equal(rc.to, "s@example.com");
assert.ok(rc.subject.includes("AIWA-AAAAAAAAAA") && !/[\r\n]/.test(rc.subject));
for (const needle of ["AIWA-AAAAAAAAAA", "100 tool credits", "Subtotal: OMR 11.900", "VAT 5%: OMR 0.600", "Total: OMR 12.500", "starting prices"]) assert.ok(rc.text.includes(needle), "receipt has " + needle);
assert.ok(!rc.text.includes("VAT registration"), "no VAT number line unless configured");
const rc2 = buildReceiptEmail(evil, { vatNumber: "OM1234567890\r\nBcc: x@y.z", intakeUrl: "https://aiwamediagroup.com/shop/intake?ref=AIWA-AAAAAAAAAA&t=abc" });
assert.ok(rc2.text.includes("VAT registration: OM1234567890 Bcc: x@y.z") && rc2.text.includes("/shop/intake?ref=AIWA-AAAAAAAAAA&t=abc"));
assert.ok(rc2.html.includes("intake?ref=AIWA-AAAAAAAAAA&amp;t=abc"), "intake link is escaped in html");
assert.match(rc.html,/src="https:\/\/aiwamediagroup\.com\/branding\/email\/aiwa-logo\.png"/);
assert.ok(!rc.html.includes("<img src=x"));
const crlf = buildReceiptEmail({ ...evil, ref: "AIWA-X\r\nBcc: a@b.c" });
assert.ok(!/[\r\n]/.test(crlf.subject));
assert.equal(escapeHtml(`<&>"'`), "&lt;&amp;&gt;&quot;&#39;");
await assert.rejects(() => sendMail({}, { to: "a@b.c", subject: "s", text: "t", html: "h" }), /email_disabled/);
await assert.rejects(() => sendMail({EMAIL_ENABLED:"true"}, {to:"a@b.c",subject:"s",text:"t",html:"h"}), /email_configuration/);

// ---- Retry after a failed attempt can still be paid ----
await createOrder(odb, { ...base, ref: "AIWA-CCCCCCCCCC" });
await markFailed(odb, "AIWA-CCCCCCCCCC");
assert.equal(await markPaid(odb, "AIWA-CCCCCCCCCC", "t9"), true, "failed attempt then success");
assert.equal((await getOrder(odb, "AIWA-CCCCCCCCCC")).status, "paid");

// ---- Handlers ----
const { handleCheckout, handleWebhook, handleOrderStatus } = await import("../functions/_lib/handlers.ts");
const mkEnv = () => ({ ...penv, DB: makeDb(), SHOP_ORDER_EMAIL: undefined, SHOP_ENABLED: "true" });
const post = (body, url = "https://x.test/api/checkout") => new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
const cust = { name: "Sara Al Balushi", email: "sara@example.com", phone: "+968 9000 0000", note: "hi" };
const okFetch = async () => new Response(JSON.stringify({ client_secret: "cs1", id: "int1", intention_order_id: 9876 }), { status: 201 });
const countRows = async env => (await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first()).n;

// checkout: happy path ignores client-sent prices
{
  const env = mkEnv();
  const res = await handleCheckout(post({ items: [{ id: A, qty: 2, price: 1, unitBaisa: 1 }], total: 1, customer: cust }), env, { fetchImpl: okFetch });
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.match(j.ref, /^AIWA-[A-Z2-7]{10}$/);
  assert.ok(j.checkoutUrl.includes("clientSecret=cs1"));
  const row = await getOrder(env.DB, j.ref);
  assert.equal(row.status, "pending");
  assert.equal(row.subtotal_baisa, 2 * getItem(A).unitBaisa);
  assert.equal(row.vat_baisa, Math.round(row.subtotal_baisa * 0.05));
  assert.equal(row.total_baisa, row.subtotal_baisa + row.vat_baisa);
  assert.equal(row.paymob_intention_id, "int1");
  assert.equal(row.paymob_order_id, "9876");
}
// checkout: invalid inputs -> 400, no row
for (const bad of [
  { items: [], customer: cust }, { items: [{ id: "nope", qty: 1 }], customer: cust }, { items: [{ id: A, qty: 0 }], customer: cust },
  { items: [{ id: A, qty: 1.5 }], customer: cust }, { items: [{ id: A, qty: 999 }], customer: cust },
  { items: [{ id: A, qty: 1 }], customer: { ...cust, email: "nope" } }, { items: [{ id: A, qty: 1 }], customer: { ...cust, name: "" } },
  { items: [{ id: A, qty: 1 }], customer: { ...cust, name: "x".repeat(101) } }, { items: [{ id: A, qty: 1 }], customer: { ...cust, phone: "12" } },
  { items: [{ id: A, qty: 1 }], customer: { ...cust, note: "x".repeat(501) } }, { items: [{ id: A, qty: 1 }] }, "not json", "[]",
]) {
  const env = mkEnv();
  const res = await handleCheckout(post(bad), env, { fetchImpl: okFetch });
  assert.equal(res.status, 400, JSON.stringify(bad).slice(0, 80));
  assert.ok((await res.json()).error);
  assert.equal(await countRows(env), 0);
}
// checkout: Paymob failure -> 502, order failed, no secret leak
{
  const env = mkEnv();
  const res = await handleCheckout(post({ items: [{ id: A, qty: 1 }], customer: cust }), env, { fetchImpl: async () => new Response("sk_test_SECRET", { status: 500 }) });
  assert.equal(res.status, 502);
  assert.ok(!(await res.text()).includes("sk_test_SECRET"));
  assert.equal((await env.DB.prepare("SELECT status FROM orders").first()).status, "failed");
}

// webhook helpers
const sentLog = [];
const recMail = (failOn) => async (_env, msg) => { if (failOn && failOn(msg)) throw new Error("smtp down"); sentLog.push(msg.to + "|" + msg.subject); };
const makeCb = (ref, over = {}) => {
  const c = structuredClone(cb);
  c.obj.order.merchant_order_id = ref;
  Object.assign(c.obj, over);
  return c;
};
const signed = (c, secret = hmacSecret) => post(c, "https://x.test/api/paymob-webhook?hmac=" + createHmac("sha512", secret).update(paymobHmacString(c)).digest("hex"));
async function seedOrder(env, total) {
  const priced2 = priceBasket([{ id: A, qty: 1 }]);
  const ref = newOrderRef();
  await createOrder(env.DB, { ref, subtotalBaisa: priced2.subtotalBaisa, vatBaisa: priced2.vatBaisa, totalBaisa: total ?? priced2.totalBaisa, currency: "OMR", customer: cust, items: [{ id: A, title: "Google Business Profile setup", qty: 1, lineBaisa: priced2.subtotalBaisa }] });
  await setIntentionId(env.DB, ref, "int-" + ref, "9876");
  return ref;
}
{
  const env = mkEnv(); const ref = await seedOrder(env, 12500);
  const c = makeCb(ref);
  // bad hmac / missing hmac
  assert.equal((await handleWebhook(post(c, "https://x.test/api/paymob-webhook?hmac=" + "0".repeat(128)), env, { sendMail: recMail() })).status, 401);
  assert.equal((await handleWebhook(post(c, "https://x.test/api/paymob-webhook"), env, { sendMail: recMail() })).status, 401);
  assert.equal((await handleWebhook(post("garbage", "https://x.test/api/paymob-webhook?hmac=abc"), env, { sendMail: recMail() })).status, 401);
  assert.equal((await getOrder(env.DB, ref)).status, "pending");
  // valid, replayed three times -> exactly one work order + one receipt
  sentLog.length = 0;
  for (let n = 0; n < 3; n++) assert.equal((await handleWebhook(signed(c), env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, ref)).status, "paid");
  assert.equal(sentLog.length, 2);
  assert.ok(sentLog.some(l => l.startsWith("imaad@aiwamediagroup.com|")));
  assert.ok(sentLog.some(l => l.startsWith("sara@example.com|")));
}
{ // amount mismatch / currency mismatch -> no state change, an ATTENTION alert to the team only; unknown ref -> nothing
  const env = mkEnv(); const ref = await seedOrder(env, 5000); sentLog.length = 0;
  assert.equal((await handleWebhook(signed(makeCb(ref)), env, { sendMail: recMail() })).status, 200);
  assert.equal((await handleWebhook(signed(makeCb(ref, { amount_cents: 5000, currency: "EGP" })), env, { sendMail: recMail() })).status, 200);
  assert.equal((await handleWebhook(signed(makeCb("AIWA-NOSUCHORDER")), env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, ref)).status, "pending");
  assert.equal(sentLog.length, 2, "one alert per mismatching paid callback, nothing for the unknown order");
  assert.ok(sentLog.every(l => l.startsWith("imaad@aiwamediagroup.com|") && l.includes("ATTENTION")), "alerts go to the team only");
}
{ // receipt send fails -> 500, paid, work order marked sent; retry sends only the receipt
  const env = mkEnv(); const ref = await seedOrder(env, 5000); sentLog.length = 0;
  const c = makeCb(ref, { amount_cents: 5000 });
  const first = await handleWebhook(signed(c), env, { sendMail: recMail(m => m.to === "sara@example.com") });
  assert.equal(first.status, 500);
  let row = await getOrder(env.DB, ref);
  assert.equal(row.status, "paid"); assert.ok(row.work_order_sent_at); assert.equal(row.receipt_sent_at, null);
  assert.equal(sentLog.length, 1);
  assert.equal((await handleWebhook(signed(c), env, { sendMail: recMail() })).status, 200);
  assert.equal(sentLog.length, 2);
  row = await getOrder(env.DB, ref); assert.ok(row.receipt_sent_at);
}
{ // failed attempt then success on the same order
  const env = mkEnv(); const ref = await seedOrder(env, 5000); sentLog.length = 0;
  assert.equal((await handleWebhook(signed(makeCb(ref, { amount_cents: 5000, success: false })), env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, ref)).status, "failed");
  assert.equal(sentLog.length, 0);
  assert.equal((await handleWebhook(signed(makeCb(ref, { amount_cents: 5000 })), env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, ref)).status, "paid");
  assert.equal(sentLog.length, 2);
}
{ // order status: public fields only, no-store
  const env = mkEnv(); const ref = await seedOrder(env, 5000);
  const res = await handleOrderStatus(new Request("https://x.test/api/order-status?ref=" + ref), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const j = await res.json();
  assert.deepEqual(Object.keys(j).sort(), ["items", "status", "totalBaisa"]);
  assert.deepEqual(j.items, [{ title: "Google Business Profile setup", qty: 1 }]);
  assert.ok(!JSON.stringify(j).includes("sara@example.com"));
  assert.equal((await handleOrderStatus(new Request("https://x.test/api/order-status?ref=AIWA-NOSUCHORDER"), env)).status, 404);
  assert.equal((await handleOrderStatus(new Request("https://x.test/api/order-status"), env)).status, 404);
}

// ---- Intake (post-payment brief) ----
const { handleIntakeGet, handleIntakePost, intakeToken } = await import("../functions/_lib/intake.ts");
{
  const env = { ...mkEnv(), SITE_ORIGIN:"https://aiwamediagroup.com", EMAIL_INTERNAL_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com", SHOP_VAT_NUMBER: "OM1100000000" };
  const ref = await seedOrder(env);
  const mails = [];
  const keep = async (_e, m) => { mails.push(m); };
  const tok = await intakeToken(env, ref);
  assert.match(tok, /^[0-9a-f]{40}$/);
  assert.notEqual(tok, await intakeToken(env, "AIWA-ZZZZZZZZZZ"), "token is per order");
  const get = t => handleIntakeGet(new Request(`https://x.test/api/intake?ref=${ref}&t=${t}`), env);
  assert.equal((await get(tok)).status, 404, "pending (unpaid) orders have no intake page");
  await markPaid(env.DB, ref, "txn-intake");
  assert.equal((await get("0".repeat(40))).status, 404, "wrong token");
  assert.equal((await get("")).status, 404);
  assert.equal((await handleIntakeGet(new Request("https://x.test/api/intake?ref=AIWA-NOSUCHORDER&t=" + tok), env)).status, 404);
  const info = await (await get(tok)).json();
  assert.equal(info.ref, ref);
  assert.equal(info.items[0].id, A);
  assert.ok(info.items[0].requirements.length > 10, "requirements come from the catalogue");
  assert.equal(info.submitted, false);
  const answers = { business: "Acme LLC", contact: "WhatsApp evenings", extra: "", items: [{ id: A, answer: "Listing name: Acme\nWebsite: acme.example" }] };
  const submit = (body, extra = {}) => handleIntakePost(new Request("https://x.test/api/intake", { method: "POST", headers: { "content-type": "application/json", ...extra }, body: JSON.stringify(body) }), env, { sendMail: keep });
  assert.equal((await submit({ ref, t: "0".repeat(40), answers })).status, 404);
  assert.equal((await submit({ ref, t: tok, answers: { ...answers, business: "" } })).status, 400, "business name required");
  assert.equal((await submit({ ref, t: tok, answers: { ...answers, items: [{ id: A, answer: "  " }] } })).status, 400, "at least one answer");
  assert.equal((await submit({ ref, t: tok, answers: { ...answers, items: [{ id: "AMG-OTHER-1", answer: "x" }] } })).status, 400, "only ordered items");
  assert.equal((await submit({ ref, t: tok, answers }, { origin: "https://evil.example" })).status, 403);
  assert.equal(mails.length, 0);
  const ok = await submit({ ref, t: tok, answers: { ...answers, business: "Acme <b>LLC</b>" } }, { origin: "https://aiwamediagroup.com" });
  assert.equal(ok.status, 200);
  assert.equal(mails.length, 1);
  assert.ok(mails[0].subject.includes(ref) && mails[0].text.includes("Acme <b>LLC</b>") && !mails[0].html.includes("<b>LLC"), "team email carries the brief, html-escaped");
  const row = await getOrder(env.DB, ref);
  assert.ok(row.intake_at && JSON.parse(row.intake_json).business === "Acme <b>LLC</b>");
  assert.equal((await (await get(tok)).json()).submitted, true);
  const big = await submit({ ref, t: tok, answers: { ...answers, extra: "x".repeat(40000) } });
  assert.equal(big.status, 413);
  // an email failure after saving reports 500 so the customer retries
  const failing = await handleIntakePost(new Request("https://x.test/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, t: tok, answers }) }), env, { sendMail: async () => { throw new Error("smtp down"); } });
  assert.equal(failing.status, 500);
  // the receipt sent by the webhook carries the intake link and VAT number
  const ref2 = await seedOrder(env, 12500); const sent = [];
  await handleWebhook(signed(makeCb(ref2)), env, { sendMail: async (_e, m) => { sent.push(m); } });
  const receipt = sent.find(m => m.to === "sara@example.com");
  assert.ok(receipt.text.includes(`/shop/intake?ref=${ref2}&t=${await intakeToken(env, ref2)}`), "receipt links to the intake page");
  assert.ok(receipt.text.includes("VAT registration: OM1100000000"));
}

// ---- Basket helpers ----
const { sanitizeBasket, addToBasket, setQty, removeLine, basketCount, basketTotalBaisa } = await import("../src/lib/shop/basket.ts");
const s1 = sanitizeBasket([{ id: "gone", qty: 1 }, { id: A, qty: 2 }, { id: A, qty: 1 }, { id: B, qty: -4 }, null, { id: C, qty: 1.5 }, { id: D, qty: 99 }]);
assert.deepEqual(s1.lines, [{ id: A, qty: 3 }, { id: D, qty: getItem(D).maxQty }]);
assert.equal(s1.dropped, 4);
assert.equal(sanitizeBasket([{ id: REC.id, qty: 1 }]).lines.length, 0, "a WhatsApp-only item cannot be in the basket");
assert.deepEqual(sanitizeBasket("junk"), { lines: [], dropped: 1 });
assert.deepEqual(sanitizeBasket(null), { lines: [], dropped: 0 });
let b = addToBasket([], A, 2);
b = addToBasket(b, A);
assert.deepEqual(b, [{ id: A, qty: 3 }]);
assert.deepEqual(addToBasket(b, "nope"), b);
assert.deepEqual(addToBasket([], D, 99), [{ id: D, qty: getItem(D).maxQty }]);
assert.deepEqual(setQty(b, A, 999), [{ id: A, qty: getItem(A).maxQty }]);
assert.deepEqual(setQty(b, A, 0), [{ id: A, qty: 1 }]);
assert.deepEqual(setQty(b, A, NaN), b);
assert.equal(basketCount(b), 3);
assert.equal(basketTotalBaisa(b), 3 * getItem(A).unitBaisa);
assert.deepEqual(removeLine(b, A), []);

// ---- Review fixes ----
// C1: one real payment must not book other orders (HMAC does not cover merchant_order_id).
{
  const env = mkEnv(); sentLog.length = 0;
  const refA = await seedOrder(env, 5000);
  const refB = await seedOrder(env, 5000);
  await setIntentionId(env.DB, refB, "int-b", "5555");
  const genuine = signed(makeCb(refA, { amount_cents: 5000 }));
  const hmacA = new URL(genuine.url).searchParams.get("hmac");
  const forged = post(makeCb(refB, { amount_cents: 5000 }), "https://x.test/api/paymob-webhook?hmac=" + hmacA);
  assert.equal((await handleWebhook(forged, env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, refB)).status, "pending", "replayed signature must not pay another order");
  assert.equal(sentLog.length, 0, "no emails for a replayed signature");
  const forgedFail = post(makeCb(refB, { amount_cents: 5000, success: false }), "https://x.test/api/paymob-webhook?hmac=" + createHmac("sha512", hmacSecret).update(paymobHmacString(makeCb(refB, { amount_cents: 5000, success: false }))).digest("hex"));
  await handleWebhook(forgedFail, env, { sendMail: recMail() });
  assert.equal((await getOrder(env.DB, refB)).status, "pending", "a failure for someone else's Paymob order must not fail this order");
  assert.equal((await handleWebhook(genuine, env, { sendMail: recMail() })).status, 200);
  assert.equal((await getOrder(env.DB, refA)).status, "paid");
  assert.equal(sentLog.length, 2);
  // belt and braces: a Paymob transaction id can pay only one order
  const x1 = newOrderRef(), x2 = newOrderRef();
  for (const r of [x1, x2]) await createOrder(env.DB, { ...base, ref: r });
  assert.equal(await markPaid(env.DB, x1, "same-txn"), true);
  assert.equal(await markPaid(env.DB, x2, "same-txn"), false);
  assert.equal((await getOrder(env.DB, x2)).status, "pending");
}
// I1: concurrent deliveries (slow SMTP) send each email once.
{
  const env = mkEnv(); const ref = await seedOrder(env, 5000); sentLog.length = 0;
  const slow = async (_e, msg) => { await new Promise(r => setTimeout(r, 40)); sentLog.push(msg.to + "|" + msg.subject); };
  const c = makeCb(ref, { amount_cents: 5000 });
  const rs = await Promise.all([handleWebhook(signed(c), env, { sendMail: slow }), handleWebhook(signed(c), env, { sendMail: slow }), handleWebhook(signed(c), env, { sendMail: slow })]);
  assert.deepEqual(rs.map(r => r.status), [200, 200, 200]);
  assert.equal(sentLog.length, 2, "exactly one work order and one receipt across concurrent deliveries");
  const row = await getOrder(env.DB, ref);
  assert.ok(row.work_order_sent_at && row.receipt_sent_at);
  // claims: one holder at a time, stale claims can be retaken, sent mail can never be claimed again
  const r2 = await seedOrder(env, 5000); await markPaid(env.DB, r2, "tx-claim");
  const t0 = 1_800_000_000_000;
  assert.equal(await claimEmail(env.DB, r2, "receipt", t0), true);
  assert.equal(await claimEmail(env.DB, r2, "receipt", t0 + 1000), false);
  assert.equal(await claimEmail(env.DB, r2, "receipt", t0 + 6 * 60_000), true, "stale claim is retaken");
  await releaseEmailClaim(env.DB, r2, "receipt");
  assert.equal(await claimEmail(env.DB, r2, "receipt", t0 + 7 * 60_000), true);
  await markEmailSent(env.DB, r2, "receipt");
  assert.equal(await claimEmail(env.DB, r2, "receipt", t0 + 99 * 60_000), false);
}
// I4 + C2: checkout gating and abuse limits.
{
  const body = { items: [{ id: A, qty: 1 }], customer: cust };
  const off = mkEnv(); off.SHOP_ENABLED = undefined;
  assert.equal((await handleCheckout(post(body), off, { fetchImpl: okFetch })).status, 503, "shop closed until SHOP_ENABLED=true");
  assert.equal(await countRows(off), 0);
  const env = mkEnv();
  const textPlain = new Request("https://x.test/api/checkout", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(body) });
  assert.equal((await handleCheckout(textPlain, env, { fetchImpl: okFetch })).status, 415);
  const evil = new Request("https://x.test/api/checkout", { method: "POST", headers: { "content-type": "application/json", origin: "https://evil.example" }, body: JSON.stringify(body) });
  assert.equal((await handleCheckout(evil, env, { fetchImpl: okFetch })).status, 403);
  const good = new Request("https://x.test/api/checkout", { method: "POST", headers: { "content-type": "application/json", origin: "https://aiwamediagroup.example" }, body: JSON.stringify(body) });
  assert.equal((await handleCheckout(good, env, { fetchImpl: okFetch })).status, 200);
  assert.equal((await handleCheckout(post({ ...body, customer: { ...cust, note: "x".repeat(30000) } }), env, { fetchImpl: okFetch })).status, 413, "oversize body");
  assert.equal(await countRows(env), 1);
  // pending-order cap per hour
  const flood = mkEnv();
  for (let n = 0; n < 100; n++) await createOrder(flood.DB, { ...base, ref: "AIWA-FLOOD" + String(n).padStart(5, "0") });
  assert.equal(await countRecentPending(flood.DB, new Date(Date.now() - 3600_000).toISOString()), 100);
  assert.equal((await handleCheckout(post(body), flood, { fetchImpl: okFetch })).status, 429);
  await flood.DB.prepare("UPDATE orders SET created_at = '2020-01-01T00:00:00.000Z'").run();
  assert.equal((await handleCheckout(post(body), flood, { fetchImpl: okFetch })).status, 200, "old pending orders do not count");
}
// C2: Shop is an explicit header action, not a mega-menu item; the launch flag still controls footer/indexing.
{
  const { shopLaunched } = await import("../src/lib/shop/launch.ts");
  const { megaMenuGroups } = await import("../src/lib/site-navigation.ts");
  const { footerGroups } = await import("../src/lib/footer-navigation.ts");
  const { publishedRoutes } = await import("../src/lib/public-routes.ts");
  const inNav = megaMenuGroups.some(g => g.items.some(i => i.href === "/shop"));
  const inFooter = footerGroups.some(g => g.links.some(l => l.href === "/shop"));
  assert.equal(inNav, false, "owner-approved menu excludes Shop; the header provides its own Shop CTA");
  assert.equal(inFooter, shopLaunched, "footer shows Shop only after launch");
  assert.equal(publishedRoutes.find(r => r.path === "/shop").index, shopLaunched, "/shop is indexable only after launch");
  assert.equal(publishedRoutes.find(r => r.path === "/shop/checkout").index, false);
  assert.equal(publishedRoutes.find(r => r.path === "/shop/thanks").index, false);
}

console.log("SHOP_DATA_PASS");
