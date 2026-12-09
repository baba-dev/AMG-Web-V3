# Email Operations — protected release runbook

## Infrastructure configured (9 December 2026)
- Cloudflare account: the account hosting `aiwamediagroup.com`.
- Zero Trust organization: **Aiwa Media Group**, `crimson-star-46b0.cloudflareaccess.com`.
- Access application: **Aiwa Email Operations** (self-hosted), ID `bc3b5c47-da09-4a21-95af-cf68a049ed37`.
- Protected destinations: `aiwamediagroup.com/ops/*` and `aiwamediagroup.com/api/email-acceptance*` (including extension and trailing slash variants).
- Policy: `sameer@aiwamediagroup.com`, `imaad@aiwamediagroup.com`, and **temporarily** `coolsamandakon@gmail.com` may authenticate. The Gmail address is a break-glass recovery identity until delivery of Cloudflare PINs to the Aiwa mailboxes is repaired. This is *not* an email test recipient; acceptance deliveries remain restricted to the two Aiwa mailboxes.
- Remove the Gmail address from both the Cloudflare Access allow policy and `functions/_lib/email/access-auth.ts` as soon as Aiwa one-time PIN delivery works, then rerun CI and deploy. Do not remove either side in isolation.
- Identity provider: email one-time PIN; HttpOnly / SameSite=Strict; session duration 8h.
- Cloudflare Access JWT is independently verified inside the API with pinned issuer, audience, RSA signature, expiry and email identity. The production-origin check prevents Pages preview use.
- Public enquiry and booking switches remain disabled; the commerce launch flag is untouched.

## Operator verification

1. Once required GitHub checks are green, ensure Cloudflare Access is still configured and deny-by-default. Verify anonymous browser requests to `/ops/email`, `/ops/email.html`, and `/api/email-acceptance` are challenged; no direct unguarded production URL must exist.
2. Sign into `https://aiwamediagroup.com/ops/email` with an approved Aiwa mailbox using Cloudflare one-time PIN. Click **Connect with Access**; no shared password is required in a browser session.
3. Inspect configuration health, queue counts and 11 HTML/plain-text preview templates. Treat dark preview as a browser approximation only.
4. Select one template and approved recipient and send a single test. Confirm SMTP accepted status and actual inbox delivery.
5. Use **Send all 22** once per test run and review the persistent ledger. Never automatically retry an uncertain send: inspect the mailbox first. Export the JSON report for the release record.
6. Independently inspect both mailbox deliveries in Roundcube light and dark mode, mobile layout, logo, sender, Reply-To, message IDs, SPF/DKIM/DMARC and spam placement. SMTP acceptance does **not** establish inbox delivery.
7. Only after signed-off acceptance, remove production `EMAIL_TEST_TO`, enable `EMAIL_ENQUIRY_ENABLED` and `EMAIL_BOOKING_ENABLED`, verify Turnstile and live enquiries/bookings, then document and monitor retry failures. Keep preview test routing and commerce settings intact.
8. To roll back, set public enquiry/booking flags false and restore production test routing while investigating. Never roll back a payment/order configuration incident with email toggles.

## Automation and secrets
- Optional CLI testing is additionally supported using a **dedicated** `EMAIL_ACCEPTANCE_SECRET` (minimum 32 characters) and an explicitly configured Cloudflare Access service-token policy. CLI scripts without Access service authentication will be challenged by Cloudflare even if the bearer secret is valid. Do not reuse `EMAIL_RETRY_SECRET`.
- Do not write an acceptance secret, Cloudflare service token, D1 customer payload, or SMTP credential to a report, repository, log or browser storage. The operator UI does not require any of these shared secrets.
- `EMAIL_DB` is the sole operator ledger/queue datasource. There is no separate SMTP client or bypass of payment integrity.
- Send caps: 44 delivery claims per rolling 24-hour window; an uncertain delivery retains its claim to prevent duplicates.
- The report contains test IDs, status and timestamps only. Older ledger records need a retention policy before long-term growth.

## CI and production gates
- `scripts/email-access-auth-check.mjs` tests cryptographic JWT verification.
- `scripts/email-acceptance-check.mjs` tests authorization, fixed recipients, duplicate prevention and SMTP uncertainty.
- `scripts/email-ops-qa.cjs` tests the console on mobile/tablet/desktop in light and dark contexts with mocked API responses; it sends **no actual mail**.
- Required static export, route inventory, SEO, browser shards, and Cloudflare deployment must all pass on the same commit.
- Verify the actual Access login challenge on apex after deployment. Do not confuse PR preview success with production acceptance.
