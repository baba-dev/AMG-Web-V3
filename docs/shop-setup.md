# Shop setup and launch checklist

The shop is static pages plus three Cloudflare Pages Functions (`functions/api/*`) and one D1 table. Everything fits the free tiers. No `wrangler.toml` is committed on purpose: a Pages project with one lets the file override dashboard settings. Bindings and secrets are set in the Cloudflare dashboard.

## 1. Create the database
```bash
npx wrangler d1 create aiwa-shop
npx wrangler d1 execute aiwa-shop --remote --file migrations/0001_orders.sql
npx wrangler d1 execute aiwa-shop --remote --file migrations/0003_order_vat_intake.sql
```
Then in Cloudflare: Workers & Pages, the `amg-web-v3` project, Settings, Bindings, add a D1 binding named exactly `DB` for both Production and Preview.

## 2. Secrets and variables (Pages project, Settings, Variables and Secrets)
| Name | Type | Value |
| --- | --- | --- |
| `PAYMOB_SECRET_KEY` | Secret | Paymob Oman secret key |
| `PAYMOB_PUBLIC_KEY` | Secret or text | Paymob Oman public key |
| `PAYMOB_HMAC_SECRET` | Secret | HMAC secret from the Paymob dashboard |
| `PAYMOB_INTEGRATION_IDS` | Text | Comma-separated card integration IDs |
| `PAYMOB_BASE_URL` | Text (optional) | Defaults to `https://oman.paymob.com` |
| `SITE_ORIGIN` | Text | Public site origin, e.g. `https://aiwamediagroup.com` (no trailing slash) |
| `SHOP_ENABLED` | Text | Must be exactly `true` for checkout to accept orders; anything else returns 503. Set on Production only at launch |
| `SHOP_VAT_NUMBER` | Text (optional) | Omani VAT registration number, printed on receipts when set. Not yet supplied |
| `SHOP_ORDER_EMAIL` | Text (optional) | Defaults to `imaad@aiwamediagroup.com` |
| SMTP settings | Secret | See [email setup](email-setup.md) |

Use test keys and test integrations on Preview, live ones on Production. Never commit keys; for local runs put them in `.dev.vars` (git-ignored).

## 3. Paymob dashboard
Set the transaction processed callback to `https://<site>/api/paymob-webhook`. The intention request also sends `notification_url` and `redirection_url`.

## 4. Email
The shared SMTP transport is implemented; follow [email setup](email-setup.md) and complete live acceptance before enabling commerce.

## 5. Run locally
```bash
npm run build
npx wrangler pages dev out --d1 DB
```
`wrangler` is run through `npx` and is not a project dependency.

## 6. Verify before launch (see `docs/shop-paymob-notes.md`)
- [ ] A test payment on Preview marks the order `paid` exactly once and sends both emails.
- [ ] Oman base URL, OMR amount unit (`OMR_MINOR_UNITS_PER_OMR` in `functions/_lib/paymob.ts`), Unified Checkout URL and the `hmac` delivery location match Paymob's real behaviour.
- [ ] A declined card then a successful retry ends `paid`.
- [ ] Replaying the webhook sends no duplicate emails.
- [ ] Real catalog replaces the PLACEHOLDER items in `src/lib/shop/catalog.ts`; the data check's placeholder assertion is then updated deliberately.
- [ ] Refund and cancellation wording on `/terms` and the retention note on `/privacy` approved by the owner.

## 7. Launch gate
The pages and `/api/checkout` always exist, but the shop is dark until launch: `src/lib/shop/launch.ts` (`shopLaunched`, now `true`) controls the mega-menu and footer links and `/shop` indexing, and checkout answers 503 until `SHOP_ENABLED=true`. **Legacy commerce hold is a hard prerequisite.** The old WooCommerce site previously used the same `/shop` pathname. Its unresolved migration hold in `src/lib/legacy-site-migration.ts` must not be dropped to silence CI. Before launch, independently verify preservation, migration or explicit approved retirement of the old store, customer orders/accounts and payment callbacks. Record that disposition in a reviewed change to the migration inventory and tests.

To launch, in one reviewed PR: complete the historical `/shop` hold disposition, replace the PLACEHOLDER catalogue, set `shopLaunched = true`, and validate the resulting production sitemap, shop page robots metadata and `_headers`. Only then set `SHOP_ENABLED=true` on Production, with the real D1 binding in place. Do not launch until every box in section 6 is ticked **and live SMTP acceptance has passed**.

## 8. Operations
- **Abuse limits:** checkout refuses a foreign `Origin`, non-JSON and oversize bodies, and returns 429 after 100 pending orders in an hour. For more, add a Cloudflare WAF rate-limiting rule on `/api/checkout` or Turnstile (both free tier).
- **Paid order with an unsent email** (SMTP was down and Paymob stopped retrying): list them, then resend by hand or re-deliver the webhook from the Paymob dashboard.
  `SELECT ref, customer_email, work_order_sent_at, receipt_sent_at FROM orders WHERE status = 'paid' AND (work_order_sent_at IS NULL OR receipt_sent_at IS NULL);`
- **Amount mismatch alert:** a successful payment whose amount or currency differs from the order is NOT booked; the team gets an ATTENTION email. Check Paymob, then book or refund by hand.
- **Purging stale orders** (personal data minimisation): `DELETE FROM orders WHERE status IN ('pending','failed') AND created_at < datetime('now','-30 days');` run from the D1 console.
- **SMTP recipient quoting:** the receipt goes to the address the customer typed; the `sendMail` implementation must treat it as a single recipient and never build headers by string concatenation.

## 9. Catalogue (Phase A, 9 Dec 2026)
- Source: the owner's Service Catalogue (`Aiwa_Media_Group_Service_Catalogue_Import.csv`). `node scripts/import-shop-catalogue.mjs <csv>` regenerates `src/lib/shop/catalogue.generated.ts` (all 510 rows: 48 launch shortlist + 462 expansion). Never edit the generated file by hand.
- Routing: Fixed price, Configurable, Bundle and Usage-based items (32) are bought through Paymob. Recurring and quote-only items (16) open a drafted WhatsApp message to +968 9613 8461 (`wa.me`, built in `src/lib/shop/whatsapp.ts`); nothing recurring is charged online.
- Prices are the owner's draft "from" prices, not yet finance-approved (the file's Approved price column is empty). The owner decided to show them as from-prices and confirm the final scope and any difference after payment. VAT is 5%, added at checkout.
- Defaults I chose: max quantity 5 per item (30 for per-minute video editing); product images are placeholders (`ShopThumb`).
- After payment the receipt email links to `/shop/intake?ref=...&t=...`, a stateless HMAC link; the brief is stored on the order and emailed to the team.

## 10. Full catalogue, product pages and Google Merchant (Phase B, 9 Dec 2026)
- **Catalogue:** all 510 services are imported. 190 are bought through Paymob (Fixed price, Configurable, Bundle, Usage-based); 320 open WhatsApp (87 priced recurring plans, 233 quote-only). The import writes three generated files: `catalogue.generated.ts` (client-safe list), `catalogue-detail.generated.ts` (product page copy, server components only) and `catalogue-intake.generated.ts` (requirements for the intake function). Never edit them by hand.
- **Product pages:** `/shop/<slug>` for every service (static params, `dynamicParams = false`). Titles and descriptions are generated in `src/lib/shop/product-seo.ts` (unique, price and lead time included); each page emits `Product` + `Offer` JSON-LD (priced) or `Service` (quote-only) plus breadcrumbs. Prices are stated as excluding VAT. No ratings or invented identifiers. Social/feed image is one original text-free artwork per category in `public/media/shop/` (regenerate with `node scripts/shop-category-art.cjs`).
- **Filter:** `/shop` filters by department then category (wrapping chips with live counts, no sideways scrolling). State is shareable as `?department=` or `?category=`. 24 services render at a time with "Show more".
- **Sitemaps:** `sitemap-shop.xml` (the shop page and every product) is listed in the `sitemap.xml` index; the HTML directory `/resources/sitemap` links every product by category. `llms.txt` lists only `/shop`.
- **Google Merchant Center:** the build writes `/merchant/google-products.xml` (RSS 2.0, `g:` attributes) for the 277 priced services. The 233 quote-only services have no price and cannot be listed. `custom_label_0` is `buy-online` or `whatsapp-plan`, so WhatsApp-only plans can be excluded in Merchant Center if Google disapproves them for lacking on-site checkout. To use it: verify and claim the domain in Merchant Center, add a scheduled fetch of the feed URL, and review diagnostics. Google may restrict listings for services; eligibility in Oman and for services is the owner's to confirm in Merchant Center. Feed prices match the page price (excluding 5% VAT).
- Nothing is submitted to Google or Bing by the build.

## 11. Service page shop strips (9 Dec 2026)
Each of the six `/services/<slug>` pages ends with three featured shop services and a "View all ... services" link into the filtered shop. Picks and link targets live in `src/lib/shop/featured.ts` (change them there; the data check validates them). Creative Production links to its four non-branding categories (`?category=a,b,c,d`, 97 services) so Branding is not repeated; Branding links to its own category. The shop's category chips are multi-select, and `?category=` accepts a comma list. Picks reflect general market demand for each division, not a cited study.
