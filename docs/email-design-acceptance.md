# Aiwa V3 — email identity and release evidence

## Authority and address discrepancy (2026-12-09)

The owner explicitly supplied **Al Wasl Integrated Business LLC**, **Office 308 · Aseel Business Center · Ruwi, Muscat 112, Oman** as the current legal name and full office address for this email upgrade. These are recorded as **owner-provided** identity values, not independently checked against an official registry.

**Published-content discrepancy:** as inspected on 2026-12-09, the live Contact page, footer, contact map, and Organization JSON-LD still say **HGRW+VMV, 3711 Way, Muscat** and identify **Ahmed Al Ajmi Trading** in the copyright attribution. Do not infer that the two premises, legal entities or addresses refer to the same entity. The owner must verify the current legal/office details and initiate a separate coordinated update of published site location, maps, metadata and legal notices. This email PR must not independently mutate the location/SEO service contracts.

Verified from the existing site and owner-approved Aiwa presence module:
- Phone: +968 9613 8461
- WhatsApp: https://wa.link/emp9fe
- Web: https://aiwamediagroup.com
- Contact: https://aiwamediagroup.com/contact
- Privacy notes: https://aiwamediagroup.com/legal/privacy
- Socials: Facebook aiwamediagroup.om; Instagram aiwamediagroup.om; official YouTube channel.
- **No unverified postal box, street number, or alternate phone** is introduced.

The owner-supplied identity is deliberately isolated in email/brand.ts pending organization-wide reconciliation. Do not claim third-party corporate verification.

## Required operational evidence (not established by a source checkout)

- [ ] CI checks pass on final PR head and main.
- [ ] Static output contains an image/png email logo; public 200 response and correct dimensions checked.
- [ ] Production SMTP TLS/authentication and both internal deliveries verified on controlled messages.
- [ ] Client dark-mode inbox proof for Roundcube, Gmail, Outlook and Apple Mail (record untested clients explicitly).
- [ ] Actual delivered SPF/DKIM/DMARC Authentication-Results and spam score.
- [ ] Cloudflare Pages production deployment and D1 retry worker run evidence.
- [ ] Remove EMAIL_TEST_TO before enabling public forms; verify forms remain disabled while it exists.
- [ ] Publish only after public end-to-end browser and reply-routing acceptance.

Use docs/email-setup.md for activation and rollback. Production environment secrets are never dumped into logs or PR comments.

## DNS observation (Cloudflare account, 2026-12-09)

- `aiwamediagroup.com` MX points to `aiwamail.com`.
- SPF TXT exists: `v=spf1 mx -all`.
- DKIM TXT selector `mail._domainkey.aiwamediagroup.com` exists.
- DMARC TXT on `_dmarc.aiwamediagroup.com`: `v=DMARC1; p=quarantine;`.
- SMTP host `aiwamail.com` has a DNS-only A record. PTR, HELO, actual TLS/auth and SPF/DKIM/DMARC alignment on a **delivered** message still need explicit verification.
- No DNS records were modified.

## Published email fallback scope

The website-originated direct *enquiry* mailto CTAs on Contact and Work direct messages to Imaad with Sameer in CC via a shared public constant. Published sales, legal, footer, privacy and individual employee contact identities remain unchanged. The booking wizard's optional mail-app draft deliberately retains its selected employee recipient; the protected online booking submission sends a separate dual-recipient internal notification. This exception preserves an employee-specific address and is not a website-generated transactional message.

The Privacy Notes page now truthfully describes protected online submissions, D1 queue processing, and direct-email alternatives. The older website metadata implying that bookings are only drafted has been updated.
