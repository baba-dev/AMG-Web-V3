# Aiwa V3 email activation (MAIL-0–12)

The site remains a Next.js static export on Pages. The existing shop mail seam now uses authenticated implicit TLS to aiwamail.com:465. No changes to MX, DNS, WordPress or Paymob launch gates are required.

## Provision
1. In MIAB create a dedicated non-admin mailbox website@aiwamediagroup.com. Confirm SMTP AUTH PLAIN over TLS, DNS-only hostname, trusted certificate, authorized sender, SPF/DKIM/DMARC.
2. Apply migrations/0002_enquiry_mail.sql to the existing DB binding separately in preview and production. Never use production data in preview.
3. Pages runtime variables: SMTP_HOST=aiwamail.com, SMTP_PORT=465, SMTP_SECURE=true, SMTP_USER and EMAIL_FROM both equal the dedicated mailbox. SMTP_PASSWORD is a secret. Set SITE_ORIGIN to the exact deployed origin, EMAIL_CONTACT_TO, EMAIL_CAREERS_TO, EMAIL_COLLABORATION_TO and SHOP_ORDER_EMAIL to approved single mailboxes. EMAIL_RETRY_SECRET is a random secret of at least 32 characters. TURNSTILE_SECRET_KEY is a secret. Set EMAIL_ENABLED=false until activation.
4. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY at build time to the public key for a widget permitting the exact site hostname; use action enquiry. Preview must use separate credentials and EMAIL_TEST_TO set to a controlled test inbox before enabling. No public keys or secrets need to enter source control. Check CSP allows challenges.cloudflare.com for script and frame.
5. Set up an authenticated scheduled caller (e.g. separate Cloudflare Cron Worker) to POST /api/enquiry-retry every minute with Authorization: Bearer <EMAIL_RETRY_SECRET>. Do not place this secret in a URL. Alert on non-2xx or exhausted >0. Pages Functions themselves do not provide cron triggers. This caller is an operational prerequisite, not deployed by this PR.

## Acceptance
- Verify real TLS connection from Pages, authentication and SMTP acceptance; inspect actual inbox and headers for both internal and acknowledgement emails.
- Verify failed CAPTCHA, foreign Origin, malformed/oversized payload, throttling, unavailable mail and recipient rejection. No customer-provided From or arbitrary team recipient.
- Test both shop messages on a signed test payment, retry after a failed send, replay, and preserve shop launch gates.
- Verify pending rows drain on schedule, alert on exhausted jobs, and document manual recovery. SMTP cannot guarantee exactly-once across a crash between remote acceptance and D1 commit; stable Message-ID helps reconciliation but is not a deduplication guarantee.
- Verify contact form keyboard, mobile, both themes, fallback mailto, and production CSP. Existing booking mailto remains a separate workflow; it must not be represented as confirmed meeting delivery.
- Check privacy retention and approval before activation. Successful enquiry payload is cleared immediately; metadata purged after 30 days by retry drain. Failed payloads require operator review and deletion under the approved policy.
- Production EMAIL_ENABLED=true only after owner approves addresses, live acceptance and scheduler. Remove EMAIL_TEST_TO only in production. Roll back by setting EMAIL_ENABLED=false; do not drop the queue tables.

## Recovery
Inspect counts without printing payloads: SELECT team_sent,customer_sent,attempts,COUNT(*) FROM enquiry_mail GROUP BY 1,2,3;
After investigating exhausted records, reset attempts and next_attempt for the specific reference only if the unsent message has not already arrived. SMTP logs contain status categories, not credentials or message bodies.
