# Shop setup and launch checklist

The shop is static pages plus three Cloudflare Pages Functions (`functions/api/*`) and one D1 table. Everything fits the free tiers. No `wrangler.toml` is committed on purpose: a Pages project with one lets the file override dashboard settings. Bindings and secrets are set in the Cloudflare dashboard.

## 1. Create the database
```bash
npx wrangler d1 create aiwa-shop
npx wrangler d1 execute aiwa-shop --remote --file migrations/0001_orders.sql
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
| `SHOP_ORDER_EMAIL` | Text (optional) | Defaults to `imaad@aiwamediagroup.com` |
| SMTP settings | Secret | Whatever the `sendMail` implementation needs |

Use test keys and test integrations on Preview, live ones on Production. Never commit keys; for local runs put them in `.dev.vars` (git-ignored).

## 3. Paymob dashboard
Set the transaction processed callback to `https://<site>/api/paymob-webhook`. The intention request also sends `notification_url` and `redirection_url`.

## 4. Email
Replace the body of `sendMail` in `functions/_lib/mail.ts` with the SMTP implementation (Workers can open outbound SMTP only on ports 465 and 587). Keep the signature. Local development: `MAIL_STUB=log`.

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
