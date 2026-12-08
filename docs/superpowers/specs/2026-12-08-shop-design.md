# Aiwa shop (Paymob, Oman/OMR) — design

Status: draft for owner approval. Not implemented.

## Intent
Let visitors pay online for Aiwa services and special products (professional email accounts, credits for Aiwa tools). Money is collected through Paymob. Fulfilment is manual: each paid order emails the Aiwa team a work order and emails the client a receipt. The owner wants payment capture and order booking only.

## Goals
- Basket + checkout in the existing design system (both themes, 320px up, keyboard/focus, reduced motion).
- Server-side pricing; the browser can never set a price.
- Paid orders recorded once (idempotent), then two emails: work order to imaad@aiwamediagroup.com, receipt to the client.
- Everything on Cloudflare free tiers.

## Non-goals
- No user accounts, logins, order history pages, saved cards, admin panel, inventory, subscriptions/recurring billing, automated provisioning, refunds UI, or multi-currency.

## Anti-goals (failure even if it "works")
- Trusting client-sent prices or totals.
- Fulfilling or emailing an order that was not confirmed paid by a verified Paymob callback.
- Duplicate work orders from webhook retries.
- Secrets (Paymob secret key, HMAC secret, SMTP credentials) in the repo or in client bundles.
- Breaking the static export of the existing site.

## Constraints
- Site stays a static Next.js export (`output: "export"`). Server code lives in a separate Cloudflare Pages Functions folder (`functions/`), deployed with the site. `AGENTS.md` / `docs/current-direction.md` must be amended: static export remains; only the checkout/webhook API may run server-side (owner approved: "we can use other Cloudflare offerings").
- Free tiers only: Pages Functions (Workers free limits), D1 free. No paid add-ons.
- No new dependencies unless clearly needed; prefer platform APIs (fetch, WebCrypto HMAC).
- Currency OMR, which has 3 decimals (1 OMR = 1000 baisa).
- Secrets via Cloudflare environment secrets; local dev via `.dev.vars` (gitignored).

## Approaches considered
- **A. Pages Functions in this repo + D1 (chosen).** One deploy, same origin, no CORS. Cost: relaxes the "no runtime server" rule, narrowly.
- B. Separate Worker on its own subdomain. Keeps the site literally static, but two deploys, CORS and split secrets. Not chosen.
- C. Paymob payment links, no backend. Cannot book orders or send the two emails reliably. Rejected.

## Design
**Catalog:** a typed file in `src/lib/shop/catalog.ts`, imported by both the shop UI and the functions so there is one source of truth. Each item: id, kind (service | email | credits), title, description, unit price in baisa, optional pack sizes/quantity limits. Prices and copy are placeholders until the owner supplies real ones; no invented prices ship.

**Pages (static):** `/shop` (catalog), `/shop/checkout` (basket summary + customer form: name, email, phone, optional note), `/shop/thanks` (result, reads order status by opaque order reference). Basket lives in localStorage. Shared header/footer/nav data gain a Shop entry from the single source files. Terms/privacy get a short payments/refund note (owner to approve wording).

**API (Pages Functions):**
1. `POST /api/checkout`: validate items against catalog, compute total server-side, validate customer fields, insert order (status `pending`, random order reference) into D1, create a Paymob payment (Unified Checkout "intention", Oman region) with amount in baisa and the order reference as merchant order id, return the hosted checkout URL; the browser redirects there.
2. `POST /api/paymob-webhook`: verify Paymob HMAC (WebCrypto SHA-512) with the configured secret, look up the order, check amount/currency match the stored order, atomically flip `pending -> paid` (only the request that wins the flip sends emails), then `sendMail` twice (work order, receipt). On failure status, mark `failed`.
3. `GET /api/order-status?ref=`: returns only status and public receipt fields for the thanks page.

**D1:** `orders` (id, ref, status, total_baisa, currency, customer_name/email/phone/note, items JSON, paymob ids, created/paid timestamps, email_sent flags). No other tables.

**Email:** a single `sendMail({to, subject, text, html})` interface in `functions/_lib/mail.ts`. Its SMTP implementation is being built in a separate chat and is plugged in later (Workers can only open outbound SMTP on 465/587). Until then a stub logs. Email send results are stored; if a send fails, the order stays `paid` with a flag so it can be retried, never silently lost.

**Failure handling:** webhook is idempotent; emails are sent only after the paid flip; payment return page polls status and shows "confirming" if the webhook has not arrived yet; the customer always sees an order reference.

**Testing:** pure unit checks for pricing, HMAC verification and the paid-flip logic (scripts in the repo's existing style); static export assertion that shop routes exist; browser smoke for basket/checkout in both themes at mobile and desktop widths with Paymob mocked.

## Decisions I made (owner may overrule)
- Basket supports several items; credits sold as fixed packs.
- Customer form fields as above; no accounts.
- D1 + localStorage basket; catalog as code, no admin UI.

## To verify at implementation time (not assumed)
- Paymob Oman API base URL, intention endpoint, public/secret key usage, and that the amount unit for OMR is baisa.
- Exact HMAC field list/order and callback format for Oman.
- D1 and Pages Functions free-tier limits at the time of build.
- Whether Pages Functions need a `wrangler`/binding config alongside the existing CI (workflow check names preserved).

## Left to the builder
File layout inside `functions/`, UI composition from existing components/tokens, validation library choice (prefer none), test harness details, copy for shop pages once the owner supplies it.

## Needed from the owner
Paymob Oman keys (as Cloudflare secrets, never in chat/repo), the real catalog (items, descriptions, OMR prices), refund/terms wording, and the SMTP `sendMail` implementation.
