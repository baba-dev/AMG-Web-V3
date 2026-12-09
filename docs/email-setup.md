# Aiwa V3 email activation (MAIL-0–12)

The site remains a Next.js static export on Pages. The existing shop mail seam now uses authenticated implicit TLS to aiwamail.com:465. No changes to MX, DNS, WordPress or Paymob launch gates are required.

## Provisioning record (2026-12-08)
Production and preview D1 databases are created, migrated and bound as EMAIL_DB. Separate Turnstile widgets are configured. Production retry Worker aiwa-v3-email-retry is deployed with a one-minute cron and shared secret; ENABLED=false. All Pages sending flags remain false. Remaining owner inputs: dedicated SMTP mailbox/password, approved destination addresses, preview test recipient. Confirm with dashboard before enabling.

## Provision
1. In MIAB create a dedicated non-admin mailbox website@aiwamediagroup.com. Confirm SMTP AUTH PLAIN over TLS, DNS-only hostname, trusted certificate, authorized sender, SPF/DKIM/DMARC.
2. Apply migrations/0002_enquiry_mail.sql to the dedicated EMAIL_DB binding separately in preview and production. Never use production data in preview.
3. Pages runtime variables: SMTP_HOST=aiwamail.com, SMTP_PORT=465, SMTP_SECURE=true, SMTP_USER and EMAIL_FROM both equal the dedicated mailbox. SMTP_PASSWORD is a secret. Set SITE_ORIGIN to the exact deployed origin, EMAIL_CONTACT_TO, EMAIL_CAREERS_TO, EMAIL_COLLABORATION_TO and SHOP_ORDER_EMAIL to approved single mailboxes. EMAIL_RETRY_SECRET is a random secret of at least 32 characters. TURNSTILE_SECRET_KEY is a secret. Set EMAIL_ENABLED=false, EMAIL_ENQUIRY_ENABLED=false, EMAIL_BOOKING_ENABLED=false until activation.
4. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY at build time to the public key for a widget permitting the exact site hostname; use action enquiry. Preview must use separate credentials and EMAIL_TEST_TO set to a controlled test inbox before enabling. No public keys or secrets need to enter source control. Check CSP allows challenges.cloudflare.com for script and frame.
5. Set up an authenticated scheduled caller (e.g. separate Cloudflare Cron Worker) to POST /api/enquiry-retry every minute with Authorization: Bearer <EMAIL_RETRY_SECRET>. Do not place this secret in a URL. Alert on non-2xx or exhausted >0. Pages Functions themselves do not provide cron triggers. The caller source is ops/email-retry/worker.mjs; configure RETRY_URL, RETRY_SECRET, ENABLED=false and schedule */1 * * * * before activation. Enable only after Pages deployment and acceptance.

## Acceptance
- Verify real TLS connection from Pages, authentication and SMTP acceptance; inspect actual inbox and headers for both internal and acknowledgement emails.
- Verify failed CAPTCHA, foreign Origin, malformed/oversized payload, throttling, unavailable mail and recipient rejection. No customer-provided From or arbitrary team recipient.
- Test both shop messages on a signed test payment, retry after a failed send, replay, and preserve shop launch gates.
- Verify pending rows drain on schedule, alert on exhausted jobs, and document manual recovery. SMTP cannot guarantee exactly-once across a crash between remote acceptance and D1 commit; stable Message-ID helps reconciliation but is not a deduplication guarantee.
- Verify contact form keyboard, mobile, both themes, fallback mailto, and production CSP. Booking now supports online meeting requests with server-validated agent and slot, retaining mailto fallback; never represents the appointment as confirmed.
- Check privacy retention and approval before activation. Successful enquiry payload is cleared immediately; metadata purged after 30 days by retry drain. Exhausted payloads are cleared after 30 days; operators must review and reconcile within that window.
- Production EMAIL_ENABLED=true and individual feature flags true only after owner approves addresses, live acceptance and scheduler. Remove EMAIL_TEST_TO only in production. Roll back by setting EMAIL_ENABLED=false; do not drop the queue tables.

## Internal notification routing
Set EMAIL_INTERNAL_TO=imaad@aiwamediagroup.com,sameer@aiwamediagroup.com in production. This overrides all department, booking and shop internal destinations. Customer acknowledgements and receipts retain their own recipient and reply to the primary team address. The SMTP sender is never an internal destination. EMAIL_TEST_TO supports the same comma-separated list for controlled acceptance only; remove it before public activation. SMTP requires acceptance of every RCPT before submitting DATA; acceptance is not a guarantee of final inbox delivery. Existing public direct email links remain unchanged.

## Recovery
Inspect counts without printing payloads: SELECT team_sent,customer_sent,attempts,COUNT(*) FROM enquiry_mail GROUP BY 1,2,3;
After investigating exhausted records, reset attempts and next_attempt for the specific reference only if the payload remains present and the unsent message has not already arrived. SMTP logs contain status categories, not credentials or message bodies.

### Retry runtime compatibility
Use `redirect: "manual"` and reject non-2xx responses rather than relying on the optional `fetch_redirect_error` compatibility flag. Validate the JSON result before recording success. Production retry endpoint is fixed to the canonical HTTPS site. On 2026-12-09 production logs confirmed that the old redirect option threw before the request; the Worker was patched and its existing secret retained.

## Email Experience 2.0 release process

For PR #99, use [`docs/email-release-runbook.md`](email-release-runbook.md) as the acceptance and rollback source. `EMAIL_REPLY_TO` is required and validated. `EMAIL_TEST_TO` remaining on the canonical production site prevents public forms from accepting submissions; keep both public feature flags false until controlled evidence passes. The authoritative email-layout brand configuration and documented address discrepancy are in [`docs/email-design-acceptance.md`](email-design-acceptance.md). Email screenshot previews are offline fixtures only, not inbox compatibility proof.
