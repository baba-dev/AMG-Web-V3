# Paymob integration notes (verified against official docs, 2026-12-08)

Sources: developers.paymob.com — [Create Intention](https://developers.paymob.com/paymob-docs/developers/intention-apis/create-intention), [HMAC transaction callback](https://developers.paymob.com/paymob-docs/developers/webhook-callbacks-and-hmac/hmac/hmac-transaction-callback), [Transaction callbacks](https://developers.paymob.com/paymob-docs/manage-callback/transaction-callbacks).

## Stated by the docs
- Create intention: `POST <base>/v1/intention/` (path from Paymob's public examples), header `Authorization: Token <secret key>`.
- Body: `amount` (in the currency's minor unit, the docs say "cents"), `currency` (must match the integration), `payment_methods` (integration IDs), `items` (each needs `name` and `amount`), `billing_data` (`phone_number` required), `special_reference` (returned as `obj.order.merchant_order_id` in the callback), `notification_url`, `redirection_url`.
- Response `201` has `client_secret`, `id`, `intention_order_id`.
- Processed callback: POST JSON `{type, obj: {...}}`. HMAC = SHA-512 (keyed with the HMAC secret) over the concatenated values, in this exact order and with no separator: `amount_cents, created_at, currency, error_occured, has_parent_transaction, obj.id, integration_id, is_3d_secure, is_auth, is_capture, is_refunded, is_standalone_payment, is_voided, order.id, owner, pending, source_data.pan, source_data.sub_type, source_data.type, success`. Unprefixed keys read from `obj`. Booleans are lowercase `true`/`false`. Output compared against the `hmac` query parameter.

## NOT stated by the docs (must be confirmed with Paymob sandbox keys before launch)
1. Oman base URL (`https://oman.paymob.com` assumed; configurable via `PAYMOB_BASE_URL`).
2. OMR minor unit: assumed 1 OMR = 1000 baisa (`OMR_MINOR_UNITS_PER_OMR` in `functions/_lib/paymob.ts`). If Paymob expects another factor, change that one constant.
3. Unified Checkout URL shape `<base>/unifiedcheckout/?publicKey=<pk>&clientSecret=<cs>` (from Paymob public examples, not these pages).
4. HMAC for POST callbacks arrives in the `hmac` query parameter (the page describes the query form; the POST sample JSON has no hmac field). The handler also accepts `hmac` in the JSON body as a fallback.
5. Null values in the HMAC string: treated as empty string.
6. HMAC output encoding: lowercase hex.

## Added by the final review
- Verified in docs, still to confirm on a test payment: the intention response carries `intention_order_id`, and the processed callback signs `order.id` with that same value. The webhook refuses any callback whose `order.id` does not match the stored one (merchant_order_id is NOT signed, so it alone cannot bind a payment to an order).
- Unverified: Paymob's retry behaviour on a non-2xx webhook response (we return 500 on email failure so it redelivers; if it does not, use the resend query in `docs/shop-setup.md`).
- Unverified: the redirect query format after payment (`merchant_order_id` is accepted as well as `ref`; both must match `AIWA-[A-Z2-7]{10}`).
