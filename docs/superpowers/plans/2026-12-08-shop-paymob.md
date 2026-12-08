# Aiwa Shop (Paymob, Oman/OMR) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let visitors pay in OMR via Paymob for Aiwa services and products, booking each paid order in D1 and emailing a work order to the team and a receipt to the client.

**Architecture:** The site stays a static export. Cloudflare Pages Functions (`functions/`) provide three endpoints (checkout, Paymob webhook, order status) backed by D1. Pure logic (pricing, HMAC, order state, email templates) lives in testable `.ts` modules shared with the UI where needed. Email goes through one `sendMail()` interface whose SMTP body is built in another chat.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Cloudflare Pages Functions, D1 (SQLite), WebCrypto, Node `node:test`-free `.mjs` assert scripts (repo style), Playwright suites (repo style). No new npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-08-shop-design.md`

## Global Constraints

- Static export stays: `next.config.ts` `output: "export"` unchanged; server code only under `functions/`.
- Free tiers only (Pages Functions, D1); no paid add-ons; no new dependencies.
- Currency OMR; money is integer **baisa** (1 OMR = 1000 baisa) everywhere in code and D1; displayed as `OMR 12.500`.
- Prices are always computed server-side from the catalog; the browser sends only `{id, qty}`.
- Order recipient: `imaad@aiwamediagroup.com` (default of `SHOP_ORDER_EMAIL`).
- No user accounts, no admin UI, no automatic fulfilment.
- Secrets only as Cloudflare secrets / gitignored `.dev.vars`: `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_HMAC_SECRET`, SMTP credentials. Never in repo or client bundles.
- Design system: use `src/styles/typography.css` roles and `src/components/aiwa-polish.css` tokens; both themes, 320px to wide desktop, keyboard focus, reduced motion; shared header/footer/nav single sources (`AiwaInnerHeader`, `src/lib/site-navigation.ts`, `src/lib/footer-navigation.ts`).
- Catalog items, prices and copy are placeholders marked `PLACEHOLDER` until the owner supplies them; no invented real prices or client claims ship as final.
- Every `scripts/*-data-check.mjs` must be listed in `.github/workflows/verify-static-export.yml` (enforced by `scripts/ci-guards-check.mjs`). Keep required check names unchanged.
- Env vars: `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_HMAC_SECRET`, `PAYMOB_INTEGRATION_IDS` (comma list), `PAYMOB_BASE_URL` (default `https://oman.paymob.com`), `SHOP_ORDER_EMAIL`, `SITE_ORIGIN`; D1 binding name `DB`.

## Review Focus

- Replayed webhook delivery (Paymob retries) sends the work order and receipt exactly once each. (Task 3, 5)
- Webhook with bad HMAC, unknown order ref, or amount/currency not matching the stored order never marks paid or emails. (Task 2, 5)
- Tampered basket: unknown id, qty 0/negative/fractional/over limit, duplicate ids (merged), empty basket all rejected or normalised with a clear error. (Task 1, 5)
- Customer name/note containing HTML or newlines cannot inject markup or headers into either email. (Task 4)
- Paid but an email fails: order stays `paid`, the unsent email is retried on the next webhook delivery, nothing is double-sent. (Task 3, 5)
- Stale basket in localStorage (item removed from catalog) and a late webhook on the thanks page degrade gracefully ("confirming"). (Task 6, 7)

---

### Task 1: Catalog and pricing core

**Files:**
- Create: `src/lib/shop/catalog.ts`, `src/lib/shop/pricing.ts`, `scripts/shop-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add `node scripts/shop-data-check.mjs` to the "Pure safety" step)

**Interfaces:**
- Produces (`catalog.ts`): `type ShopKind = "service" | "email" | "credits"`; `type ShopItem = Readonly<{ id: string; kind: ShopKind; title: string; summary: string; unitBaisa: number; maxQty: number; unitLabel: string }>`; `const shopItems: readonly ShopItem[]`; `getItem(id: string): ShopItem | undefined`.
- Produces (`pricing.ts`): `type BasketLine = { id: string; qty: number }`; `type PricedLine = { item: ShopItem; qty: number; lineBaisa: number }`; `priceBasket(lines: unknown): { ok: true; lines: PricedLine[]; totalBaisa: number } | { ok: false; error: string }` (merges duplicate ids; rejects unknown ids, non-integer/<1 qty, qty over `maxQty` after merge, empty basket, more than 20 distinct lines); `formatOmr(baisa: number): string` returns `OMR 12.500`.

- [ ] **Step 1: Write failing checks in `scripts/shop-data-check.mjs`** (use the `register("./ts-extless-loader.mjs", import.meta.url)` pattern from `scripts/events-data-check.mjs`). Assertions: `formatOmr(12500) === "OMR 12.500"`, `formatOmr(500) === "OMR 0.500"`; `priceBasket([{id:X,qty:2},{id:X,qty:1}])` merges to qty 3 and `totalBaisa === 3*unitBaisa`; each of these returns `ok:false`: `[]`, `[{id:"nope",qty:1}]`, qty `0`, `-1`, `1.5`, `"2"`, qty `maxQty+1`, a non-array input, 21 distinct ids; every catalog id unique, every `unitBaisa` a positive integer, every item title/summary starts without the word `PLACEHOLDER` stripped (assert the placeholder marker is present in `summary` for now so shipping unreviewed copy is a conscious edit).
- [ ] **Step 2: Run `node scripts/shop-data-check.mjs`.** Expected: FAIL (module not found).
- [ ] **Step 3: Implement `catalog.ts` and `pricing.ts`** with the signatures above. Seed the catalog with 3 placeholder items per kind (service quote deposits, professional email mailbox per month, credits packs of 100/500/1000), `summary` ending ` (PLACEHOLDER)`.
- [ ] **Step 4: Run the check.** Expected: prints `SHOP_DATA_PASS`.
- [ ] **Step 5: Add the check to the workflow, run `node scripts/ci-guards-check.mjs` (expect `CI_GUARDS_PASS`), commit** `feat(shop): catalog and server-side pricing`.

### Task 2: Paymob client and HMAC verification

**Files:**
- Create: `functions/_lib/types.ts`, `functions/_lib/paymob.ts`
- Modify: `scripts/shop-data-check.mjs` (add Paymob sections)

**Interfaces:**
- Consumes: `PricedLine`, `formatOmr` from Task 1.
- Produces (`types.ts`): `Env = { DB: D1Like; PAYMOB_SECRET_KEY: string; PAYMOB_PUBLIC_KEY: string; PAYMOB_HMAC_SECRET: string; PAYMOB_INTEGRATION_IDS: string; PAYMOB_BASE_URL?: string; SHOP_ORDER_EMAIL?: string; SITE_ORIGIN: string }`; `D1Like` = minimal structural subset (`prepare(sql).bind(...).run()/first()/all()`, `batch`) so no `@cloudflare/workers-types` dependency is needed.
- Produces (`paymob.ts`): `createIntention(env: Env, input: { orderRef: string; totalBaisa: number; items: PricedLine[]; customer: { name: string; email: string; phone: string }; fetchImpl?: typeof fetch }): Promise<{ checkoutUrl: string; paymobIntentionId: string }>`; `verifyCallbackHmac(env: Pick<Env,"PAYMOB_HMAC_SECRET">, payload: unknown, receivedHmac: string): Promise<boolean>` (constant-time compare, SHA-512 via WebCrypto); `parseCallback(payload: unknown): { orderRef: string; success: boolean; amountBaisa: number; currency: string; paymobTxnId: string } | null`.

- [ ] **Step 1: Verify Paymob Oman facts from current official docs** (use the `web-fetch` agent or WebSearch): intention endpoint and auth header, unified-checkout URL shape, whether OMR `amount` is baisa, the transaction-callback HMAC field list and order, the callback JSON shape (`obj.merchant_order_id` or intention `special_reference`). Record the answers, with doc URLs, in a new `docs/shop-paymob-notes.md` and use them in the next steps. If any fact contradicts the spec, stop and report to the owner.
- [ ] **Step 2: Write failing checks:** `verifyCallbackHmac` returns true for an HMAC computed in the test with the documented field order (build the fixture by the documented concatenation, not by calling the code under test), false for a one-character change in any field, false for empty/short `receivedHmac`; `parseCallback` returns `null` for malformed payloads and the right fields for a fixture; `createIntention` with a fake `fetchImpl` sends `Authorization: Token <secret>` (or the documented scheme), body amount equals `totalBaisa` in the documented unit and currency `OMR`, one item per line, and returns the built `checkoutUrl`; a non-2xx fake response throws an `Error` whose message contains no secret key.
- [ ] **Step 3: Run the check.** Expected: FAIL.
- [ ] **Step 4: Implement `types.ts` and `paymob.ts`** per the verified docs; `orderRef` goes in Paymob's merchant reference field so the webhook can find the order.
- [ ] **Step 5: Run `node scripts/shop-data-check.mjs`** (expect `SHOP_DATA_PASS`) and commit `feat(shop): Paymob intention and callback HMAC`.

### Task 3: Order store (D1)

**Files:**
- Create: `migrations/0001_orders.sql`, `functions/_lib/orders.ts`
- Modify: `scripts/shop-data-check.mjs`

**Interfaces:**
- Consumes: `Env`/`D1Like`, `PricedLine`.
- Produces: SQL table `orders(ref TEXT PRIMARY KEY, status TEXT NOT NULL CHECK(status IN ('pending','paid','failed')), total_baisa INTEGER NOT NULL, currency TEXT NOT NULL, customer_name TEXT, customer_email TEXT, customer_phone TEXT, customer_note TEXT, items_json TEXT NOT NULL, paymob_intention_id TEXT, paymob_txn_id TEXT, work_order_sent_at TEXT, receipt_sent_at TEXT, created_at TEXT NOT NULL, paid_at TEXT)`. `orders.ts`: `newOrderRef(): string` (e.g. `AIWA-` + 10 uppercase base32 chars from `crypto.getRandomValues`); `createOrder(db, o): Promise<void>`; `getOrder(db, ref): Promise<OrderRow | null>`; `markPaid(db, ref, txnId): Promise<boolean>` (true only for the call that changes `pending`->`paid`, via `UPDATE ... WHERE ref=? AND status='pending'` and `changes === 1`); `markFailed(db, ref): Promise<void>` (only from `pending`); `markEmailSent(db, ref, which: "work_order" | "receipt"): Promise<void>`.

- [ ] **Step 1: Write failing checks using `node:sqlite`** (in-memory DB, adapted to `D1Like` by a ~15-line adapter in the script, running the real `migrations/0001_orders.sql`): create then get round-trips items; `markPaid` returns true then false on the second call; concurrent-style double call (`Promise.all` of two `markPaid`) yields exactly one true; `markFailed` after paid leaves status `paid`; refs are unique across 1000 calls and match `/^AIWA-[A-Z2-7]{10}$/`; `markEmailSent` sets only its own column.
- [ ] **Step 2: Run the check.** Expected: FAIL.
- [ ] **Step 3: Implement the migration and `orders.ts`.** Timestamps ISO strings from `new Date().toISOString()`.
- [ ] **Step 4: Run the check.** Expected: `SHOP_DATA_PASS`.
- [ ] **Step 5: Commit** `feat(shop): D1 order store with atomic paid flip`.

### Task 4: Mail interface and templates

**Files:**
- Create: `functions/_lib/mail.ts`, `functions/_lib/mail-templates.ts`
- Modify: `scripts/shop-data-check.mjs`

**Interfaces:**
- Consumes: `OrderRow`, `formatOmr`, `PricedLine`-shaped items parsed from `items_json`.
- Produces (`mail.ts`): `type MailMessage = { to: string; subject: string; text: string; html: string }`; `type SendMail = (env: Env, msg: MailMessage) => Promise<void>`; `export const sendMail: SendMail` (stub that throws `Error("sendMail not configured")` unless `env.MAIL_STUB === "log"`, in which case `console.log`s the message; the owner's SMTP implementation replaces its body). (`Env` gains optional `MAIL_STUB?: string`.)
- Produces (`mail-templates.ts`): `buildWorkOrderEmail(order: OrderRow, to: string): MailMessage`; `buildReceiptEmail(order: OrderRow): MailMessage`; `escapeHtml(s: string): string`.

- [ ] **Step 1: Write failing checks:** the work-order email goes to the given address, subject contains the order ref, text lists every item with qty and line total, customer name/email/phone/note, and total in `OMR x.xxx`; the receipt goes to `customer_email`, shows ref, items, total, and paid date; a note of `<img src=x onerror=alert(1)>\nBcc: x@y.z` and a name of `"A <b>`: html contains `&lt;img` and no raw `<img`, subject has no CR/LF.
- [ ] **Step 2: Run the check.** Expected: FAIL.
- [ ] **Step 3: Implement both files.** Plain, brand-neutral HTML (inline styles, no remote assets); strip CR/LF from anything placed in a subject.
- [ ] **Step 4: Run the check.** Expected: `SHOP_DATA_PASS`. Commit `feat(shop): mail interface and templates`.

### Task 5: API handlers and Pages Functions routes

**Files:**
- Create: `functions/_lib/handlers.ts`, `functions/api/checkout.ts`, `functions/api/paymob-webhook.ts`, `functions/api/order-status.ts`
- Modify: `scripts/shop-data-check.mjs`

**Interfaces:**
- Consumes: Tasks 1-4.
- Produces (`handlers.ts`, all pure of platform globals other than `Request`/`Response`, taking `deps?: { fetchImpl?: typeof fetch; sendMail?: SendMail }`): `handleCheckout(req: Request, env: Env, deps?): Promise<Response>`; `handleWebhook(req: Request, env: Env, deps?): Promise<Response>`; `handleOrderStatus(req: Request, env: Env): Promise<Response>`.
- Route files each export only `onRequestPost` / `onRequestGet` delegating to the handler with `context.env` (only `onRequest*` exports create routes).
- Contracts: `POST /api/checkout` body `{items:[{id,qty}], customer:{name,email,phone,note?}}` -> `200 {checkoutUrl, ref}`; `400 {error}` on invalid basket/customer (name 1-100, email shape and <=254, phone 6-20 digits/`+ -()` chars, note <=500); `502 {error}` if Paymob fails and the order is marked `failed`. `POST /api/paymob-webhook` (HMAC in query `hmac`): `401` bad HMAC; `404`-free: unknown ref or amount/currency mismatch -> `200` with no state change (logged); success -> `markPaid`, then for each email whose `*_sent_at` is null: send, then `markEmailSent`; any send error -> `500` (Paymob retries; already-sent emails are not resent); failure txn -> `markFailed`, `200`. `GET /api/order-status?ref=` -> `{status, totalBaisa, items:[{title,qty}]}` only (no customer data), `404` unknown ref, `Cache-Control: no-store`.

- [ ] **Step 1: Write failing checks** against the handlers with the Task 3 sqlite adapter, a fake `fetchImpl`, and a recording `sendMail`: checkout happy path stores a `pending` order priced from the catalog even when the body includes a bogus `price`/`total`; each Review Focus input for the basket and customer fields yields 400 and no order row; webhook with bad HMAC -> 401, no change; valid success replay x3 -> one work order and one receipt (recording mailer count 1 each); amount mismatch -> no paid flip, no mail; first send throws on the receipt -> 500, order `paid`, work order marked sent, second delivery sends only the receipt then 200; failure callback -> `failed`; order-status omits customer fields and returns `Cache-Control: no-store`.
- [ ] **Step 2: Run the check.** Expected: FAIL.
- [ ] **Step 3: Implement handlers and the three route files.** `ORDER` email address = `env.SHOP_ORDER_EMAIL ?? "imaad@aiwamediagroup.com"`; JSON responses with `Content-Type: application/json`; never include secrets or stack traces in responses.
- [ ] **Step 4: Run the check** (expect `SHOP_DATA_PASS`) and `npx tsc --noEmit` (expect no errors, confirming `functions/` typechecks against `tsconfig.json`'s `**/*.ts`). Commit `feat(shop): checkout, webhook and status endpoints`.

### Task 6: Shop and basket UI

**Files:**
- Create: `src/app/shop/page.tsx`, `src/components/shop/shop-catalog.tsx`, `src/components/shop/basket-provider.tsx` (client; localStorage key `aiwa-shop-basket-v1`; exposes `useBasket(): { lines: BasketLine[]; add(id: string, qty?: number): void; setQty(id: string, qty: number): void; remove(id: string): void; clear(): void; count: number }`), `src/components/shop/basket-summary.tsx`, `src/components/shop/shop.css`
- Modify: `scripts/shop-data-check.mjs` (basket reducer sanity if the reducer is pure and exported from `src/lib/shop/basket.ts`)

**Interfaces:**
- Consumes: `shopItems`, `priceBasket`, `formatOmr`.
- Produces: route `/shop`; `BasketProvider` wraps shop routes via `src/app/shop/layout.tsx`; `basket-summary.tsx` exports `BasketSummary` used on `/shop` and `/shop/checkout`.

- [ ] **Step 1: Write a failing browser suite `scripts/shop-qa.cjs`** in the style of `scripts/downloads-qa.cjs` (same static preview server and helpers): `/shop` renders item cards grouped by kind; adding an item updates the basket count and total; quantity changes respect `maxQty`; reload keeps the basket; a localStorage line with an unknown id is dropped with a visible notice; at 320px and 1440px in light and dark there is no horizontal overflow and all buttons are >=44px; controls are keyboard operable with visible focus; with `prefers-reduced-motion: reduce` nothing animates.
- [ ] **Step 2: Run it against a fresh `npm run build` + `node scripts/work-static-preview.cjs`.** Expected: FAIL (404 on `/shop`).
- [ ] **Step 3: Implement the page and components** using `AiwaInnerHeader`, canonical typography roles and `aiwa-polish.css` tokens (follow `src/app/downloads/page.tsx` for page shell); semantic list markup; prices from `formatOmr`; basket totals are display-only (server re-prices).
- [ ] **Step 4: Run lint (`npm run lint`), build and the suite.** Expected: all pass.
- [ ] **Step 5: Render screenshots in both themes at 390px and 1440px and inspect them**; commit `feat(shop): catalog page and basket`.

### Task 7: Checkout and result pages

**Files:**
- Create: `src/app/shop/checkout/page.tsx`, `src/app/shop/thanks/page.tsx`, `src/components/shop/checkout-form.tsx`, `src/components/shop/order-status.tsx`
- Modify: `scripts/shop-qa.cjs`

**Interfaces:**
- Consumes: `useBasket`, `/api/checkout`, `/api/order-status`.
- Produces: `/shop/checkout` (form: name, email, phone, optional note; inline field errors with `aria-describedby`; submit posts to `/api/checkout`, then `window.location.assign(checkoutUrl)` and stores the `ref` in `sessionStorage`); `/shop/thanks?ref=...` (polls `/api/order-status` every 3s up to 60s: shows "Confirming your payment" then "Payment received, order <ref>" or "Payment failed, nothing was charged"; clears the basket only on `paid`).

- [ ] **Step 1: Extend `scripts/shop-qa.cjs` with failing cases** using Playwright `route` mocks for `/api/*`: invalid email blocks submit with a visible, announced error; empty basket redirects to `/shop` with a message; successful checkout navigates to the mocked Paymob URL and sends only `{id,qty}` plus customer fields (assert no price in the request body); thanks page shows confirming, then paid after the mock flips, and failed state; thanks without `ref` shows a helpful state; double-click on submit sends one request.
- [ ] **Step 2: Run the suite.** Expected: FAIL.
- [ ] **Step 3: Implement the pages**; add `export const metadata` with `robots: { index: false }` on checkout and thanks.
- [ ] **Step 4: Run lint, build and the suite.** Expected: all pass. Commit `feat(shop): checkout and result pages`.

### Task 8: Navigation, legal, CI, docs, Cloudflare config

**Files:**
- Modify: `src/lib/site-navigation.ts` (add a Shop link in the Start Here group), `src/lib/footer-navigation.ts` (add `Shop` to "Get Started"), `src/app/terms/page.tsx` (payments/refunds section, wording marked for owner approval), `src/app/privacy/page.tsx` (order data: what is kept in D1 and for what), `.github/workflows/verify-static-export.yml` (add `shop shop/checkout shop/thanks` to the route loop), `scripts/ci-browser.cjs` (register `shop-qa.cjs` with patterns `/^src\/(app|components|lib)\/shop\//`, `/^functions\//`, `/^scripts\/shop/`, and the shared set), `scripts/all-pages-theme-qa.cjs` (include the shop routes), `.gitignore` (add `.dev.vars`), `AGENTS.md` and `docs/current-direction.md` (amend the static rule: static export stays; only `functions/` checkout API may run server-side), `docs/ci-policy.md` (mention the new suite)
- Create: `wrangler.toml` (`name`, `pages_build_output_dir = "out"`, `compatibility_date`, `[[d1_databases]] binding = "DB"`; D1 id placeholder), `docs/shop-setup.md` (create D1, apply `migrations/0001_orders.sql` with `npx wrangler d1 migrations apply`, set secrets, configure the Paymob callback URL `https://<site>/api/paymob-webhook`, local run via `npx wrangler pages dev out` with `.dev.vars`, test-mode checklist, how to plug in the SMTP `sendMail`)

**Interfaces:** consumes all earlier tasks; produces no new code interfaces.

- [ ] **Step 1: Write failing assertions first:** extend `scripts/ci-guards-check.mjs` to assert the workflow route loop includes `shop` and `ci-browser.cjs` registers `shop-qa.cjs`; run it, expect FAIL.
- [ ] **Step 2: Make the edits above.** Confirm with the owner before committing any real Paymob Oman IDs; none belong in the repo.
- [ ] **Step 3: Run the full local gate:** `npm ci`, `npm run lint`, `node scripts/ci-guards-check.mjs`, every `*-data-check.mjs` from the workflow, `npm run build`, the workflow's `out/` route checks (including `out/shop.html` or `out/shop/index.html`), then the browser suites via `node scripts/ci-browser.cjs` with `CI_EVENT=workflow_dispatch`. Expected: all pass; report anything not run and why.
- [ ] **Step 4: Verify the static export is unchanged in kind:** `out/` contains no `api/` folder and `next.config.ts` is untouched (`git diff --stat main -- next.config.ts` empty).
- [ ] **Step 5: Commit** `feat(shop): navigation, legal, CI and setup docs`. In the PR description state: unverified against live Paymob until the owner supplies sandbox keys, `sendMail` is a stub, catalog is placeholder.
