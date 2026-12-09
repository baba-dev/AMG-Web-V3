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
const priced = priceBasket([{ id: "credits-100", qty: 2 }, { id: "email-domain-setup", qty: 1 }]);
let seen;
const fakeFetch = async (url, init) => { seen = { url, init, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ client_secret: "cs_abc", id: "int_1", intention_order_id: 9876 }), { status: 201 }); };
const out = await createIntention(penv, { orderRef: "AIWA-ABCDEFGHIJ", totalBaisa: priced.totalBaisa, items: priced.lines, customer: { name: "Sara Al Balushi", email: "s@example.com", phone: "+96890000000" }, fetchImpl: fakeFetch });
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
assert.equal(seen.body.items.reduce((n, i) => n + i.amount, 0), seen.body.amount);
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
const base = { ref: "AIWA-AAAAAAAAAA", totalBaisa: 12500, currency: "OMR", customer: { name: "Sara", email: "s@example.com", phone: "+96890000000", note: "hello" }, items: [{ id: "credits-100", title: "100 tool credits", qty: 2, lineBaisa: 10000 }] };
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
for (const needle of ["100 tool credits", "2", "OMR 10.000", "OMR 12.500", "+96890000000", "s@example.com"]) assert.ok(wo.text.includes(needle), "work order text has " + needle);
assert.ok(wo.html.includes("&lt;img src=x onerror=alert(1)&gt;"));
assert.match(wo.html, /src="https:\/\/aiwamediagroup\.com\/branding\/email\/aiwa-logo\.png"/);
assert.ok(!wo.html.includes("<img src=x"));
assert.ok(!wo.html.includes('A <b>'));
assert.ok(wo.html.includes("A &lt;b&gt;&quot;x&quot;"));
const rc = buildReceiptEmail(evil);
assert.equal(rc.to, "s@example.com");
assert.ok(rc.subject.includes("AIWA-AAAAAAAAAA") && !/[\r\n]/.test(rc.subject));
for (const needle of ["AIWA-AAAAAAAAAA", "100 tool credits", "OMR 12.500"]) assert.ok(rc.text.includes(needle), "receipt has " + needle);
assert.match(rc.html, /src="https:\/\/aiwamediagroup\.com\/branding\/email\/aiwa-logo\.png"/);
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
  const res = await handleCheckout(post({ items: [{ id: "credits-100", qty: 2, price: 1, unitBaisa: 1 }], total: 1, customer: cust }), env, { fetchImpl: okFetch });
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.match(j.ref, /^AIWA-[A-Z2-7]{10}$/);
  assert.ok(j.checkoutUrl.includes("clientSecret=cs1"));
  const row = await getOrder(env.DB, j.ref);
  assert.equal(row.status, "pending");
  assert.equal(row.total_baisa, 2 * getItem("credits-100").unitBaisa);
  assert.equal(row.paymob_intention_id, "int1");
  assert.equal(row.paymob_order_id, "9876");
}
// checkout: invalid inputs -> 400, no row
for (const bad of [
  { items: [], customer: cust }, { items: [{ id: "nope", qty: 1 }], customer: cust }, { items: [{ id: "credits-100", qty: 0 }], customer: cust },
  { items: [{ id: "credits-100", qty: 1.5 }], customer: cust }, { items: [{ id: "credits-100", qty: 999 }], customer: cust },
  { items: [{ id: "credits-100", qty: 1 }], customer: { ...cust, email: "nope" } }, { items: [{ id: "credits-100", qty: 1 }], customer: { ...cust, name: "" } },
  { items: [{ id: "credits-100", qty: 1 }], customer: { ...cust, name: "x".repeat(101) } }, { items: [{ id: "credits-100", qty: 1 }], customer: { ...cust, phone: "12" } },
  { items: [{ id: "credits-100", qty: 1 }], customer: { ...cust, note: "x".repeat(501) } }, { items: [{ id: "credits-100", qty: 1 }] }, "not json", "[]",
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
  const res = await handleCheckout(post({ items: [{ id: "credits-100", qty: 1 }], customer: cust }), env, { fetchImpl: async () => new Response("sk_test_SECRET", { status: 500 }) });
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
  const priced2 = priceBasket([{ id: "credits-100", qty: 1 }]);
  const ref = newOrderRef();
  await createOrder(env.DB, { ref, totalBaisa: total ?? priced2.totalBaisa, currency: "OMR", customer: cust, items: [{ id: "credits-100", title: "100 tool credits", qty: 1, lineBaisa: priced2.totalBaisa }] });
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
  assert.deepEqual(j.items, [{ title: "100 tool credits", qty: 1 }]);
  assert.ok(!JSON.stringify(j).includes("sara@example.com"));
  assert.equal((await handleOrderStatus(new Request("https://x.test/api/order-status?ref=AIWA-NOSUCHORDER"), env)).status, 404);
  assert.equal((await handleOrderStatus(new Request("https://x.test/api/order-status"), env)).status, 404);
}

// ---- Basket helpers ----
const { sanitizeBasket, addToBasket, setQty, removeLine, basketCount, basketTotalBaisa } = await import("../src/lib/shop/basket.ts");
const s1 = sanitizeBasket([{ id: "gone", qty: 1 }, { id: "credits-100", qty: 2 }, { id: "credits-100", qty: 1 }, { id: "credits-500", qty: -4 }, null, { id: "credits-1000", qty: 1.5 }, { id: "email-domain-setup", qty: 99 }]);
assert.deepEqual(s1.lines, [{ id: "credits-100", qty: 3 }, { id: "email-domain-setup", qty: 1 }]);
assert.equal(s1.dropped, 4);
assert.deepEqual(sanitizeBasket("junk"), { lines: [], dropped: 1 });
assert.deepEqual(sanitizeBasket(null), { lines: [], dropped: 0 });
let b = addToBasket([], "credits-100", 2);
b = addToBasket(b, "credits-100");
assert.deepEqual(b, [{ id: "credits-100", qty: 3 }]);
assert.deepEqual(addToBasket(b, "nope"), b);
assert.deepEqual(addToBasket([], "email-domain-setup", 5), [{ id: "email-domain-setup", qty: 1 }]);
assert.deepEqual(setQty(b, "credits-100", 999), [{ id: "credits-100", qty: 20 }]);
assert.deepEqual(setQty(b, "credits-100", 0), [{ id: "credits-100", qty: 1 }]);
assert.deepEqual(setQty(b, "credits-100", NaN), b);
assert.equal(basketCount(b), 3);
assert.equal(basketTotalBaisa(b), 3 * getItem("credits-100").unitBaisa);
assert.deepEqual(removeLine(b, "credits-100"), []);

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
  const body = { items: [{ id: "credits-100", qty: 1 }], customer: cust };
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
// C2: the launch flag controls nav, footer and indexing; routes always exist.
{
  const { shopLaunched } = await import("../src/lib/shop/launch.ts");
  const { megaMenuGroups } = await import("../src/lib/site-navigation.ts");
  const { footerGroups } = await import("../src/lib/footer-navigation.ts");
  const { publishedRoutes } = await import("../src/lib/public-routes.ts");
  const inNav = megaMenuGroups.some(g => g.items.some(i => i.href === "/shop"));
  const inFooter = footerGroups.some(g => g.links.some(l => l.href === "/shop"));
  assert.equal(inNav, shopLaunched, "mega-menu shows Shop only after launch");
  assert.equal(inFooter, shopLaunched, "footer shows Shop only after launch");
  assert.equal(publishedRoutes.find(r => r.path === "/shop").index, shopLaunched, "/shop is indexable only after launch");
  assert.equal(publishedRoutes.find(r => r.path === "/shop/checkout").index, false);
  assert.equal(publishedRoutes.find(r => r.path === "/shop/thanks").index, false);
}

console.log("SHOP_DATA_PASS");
