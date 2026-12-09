# Privacy, security and accessibility release gate — 10 December 2026

Status: **implementation and evidence pending review; do not interpret this as legal approval, live security certification or WCAG conformance**. Baseline main 2faa857dead3aa690dbf5d19ee796269b2b12d8e. Never enable payment or public email flags to run these tests.

## 1. Legal review and owner decisions

Oman PDPL Royal Decree 6/2022, Executive Regulation 34/2024 and the amendment Royal Decree 68/2026 (issued 3 September, effective 7 September 2026) must be reviewed together. The amendment includes processing grounds, human review of automated decisions, and erasure at end of purpose unless a dispute or legal obligation justifies retention. Verify the application of consent, its evidence, the contract exception, children/sensitive data restrictions, DPO contact, breach reporting, records, transfers and subject rights with qualified Oman counsel. Do not treat a form submission or a link to privacy notes as proof of explicit consent. Do not collect special-category data. Confirm bilingual Arabic/English disclosures, e-commerce licensing, supplier identity, VAT and consumer rights (including the display of inclusive prices), payment, cancellation/refund timing, delivery and complaint mechanisms under Consumer Protection Law 66/2014, E-commerce Regulation 499/2023, and Electronic Transactions Law 39/2025. No blanket non-refundable rule or arbitrary cancellation charge.

Sources: https://mtcit.gov.om/library-3/legislations-policies-8/royal-decree-71/personal-data-protection-law-1034 ; https://www.mtcit.gov.om/library-3/legislations-policies-8/regulations-72/executive-regulations-of-the-personal-data-protection-law-1035 ; https://decree.om/2026/rd20260068/ ; https://decree.om/2023/mociip20230499/ ; https://www.w3.org/TR/WCAG22/ . The English commerce regulation is access-limited; obtain authoritative Arabic text and legal review before approval.

**P0 controller identity:** email brand uses owner-supplied Al Wasl Integrated Business LLC, Office 308, Aseel Business Center, Ruwi, Muscat 112. Site terms and footer identify Ahmed Al Ajmi Trading; location/schema say HGRW+VMV, 3711 Way. See email-design-acceptance.md. Require commercial registration, contracting entity, CR/VAT details, registered and public office addresses, correct map pin, and designated privacy officer/contact. Do not assume the two entities are identical. The existing public info mailbox is the interim contact channel; verify it is monitored and assign an accountable privacy officer. Update the site, email, schema, checkout, receipts and legal copy together only after confirmation. No new legal identity is inferred.

## 2. Processing inventory

| Flow | Data and destination | Control / open evidence |
| --- | --- | --- |
| Contact / meeting | Name, email, optional phone/company/message, selected rep/slot/topic; Pages Functions -> EMAIL_DB -> authenticated SMTP at aiwamail.com -> authorised team and requester | Turnstile, strict origin, throttling, validated payload, retries; prove consent/appropriate lawful basis and live routing before activation |
| Checkout | Contact details, notes, items, amount, currency, payment reference/status; DB and Paymob hosted page | No card data on Aiwa; signed webhook binds amount/currency/provider order, status reference has limited fields; check production WAF and reconciliation |
| Paid intake | Business, contact preference, per-item answers, extra; DB and team email | HMAC capability in URL; no expiry/revocation mechanism currently; no-referrer/no-store added; require expiring/revocable link and independent signing key design, no sensitive data |
| Mail | SMTP sender, internal team and customer recipients; provider and mailbox copies | TLS, restricted sender, test mode, no transactional pixels; review recipients, mailbox access, DPA, backups and deletion |
| Cloudflare | Hosting, D1, security, Turnstile (IP/security signal), Access ops | Inspect actual configuration, log access, D1 role permissions, preview isolation, retention, transfers and processor terms |
| Google Maps / YouTube | Lazy Maps embed, opt-in film embed youtube-nocookie.com | Maps loads without explicit click; review external transfer/consent; YouTube only mounts when requested |
| Meta WhatsApp / social | External outbound link or drafted request | Third-party notices and transfer risk; no automatic message |
| Analytics | work-enquiry-link.tsx emits local non-PII CustomEvent; no provider transmission in that function. Verification and merchant feeds are not analytics | Inspect Cloudflare dashboard, actual network requests and any tag injection; do not assert Google Analytics active without evidence; optional tracking requires approved consent and revocation |

## 3. Purpose-based retention proposal (owner/counsel approval required)

Do not treat the following operational ceilings as a legal entitlement to keep data. Erase earlier when purpose ends, unless active dispute or documented legal obligation applies. Record the basis, owner, purpose-ended date, legal-hold reason and expiry/review date. No destructive production operation is authorised by this PR.

| Category | Proposed trigger / limit | Mechanism and evidence |
| --- | --- | --- |
| Accepted delivery payload | As soon as both messages accepted by SMTP | Existing queue clears payload; verify actual scheduled worker and mailbox copies separately |
| Fully delivered metadata / exhausted queue | Minimise on resolution; current cleanup 30 days; exhausted payload cleared after 30 days, dead metadata remains | Existing retry endpoint; reconcile dead jobs promptly, add separately reviewed purge for obsolete dead metadata; don't delete a live lease |
| Abuse counters | Once security purpose ends; existing 2-day expiry | Retry cleanup; confirm scheduler and Cloudflare logs |
| Lead and booking mailbox records | Close/cancel/reject request and remove once response/follow-up purpose ends; review open requests at least monthly | Owner assigns human case owner; record closure, delete mailbox copies and attachments, review archives/backups |
| Unpaid/failed checkout | Reconcile with Paymob first; erase abandoned data once payment/chargeback risk and dispute purpose end; 30-day review ceiling | No blind delete: late successful callbacks can still mark failed orders paid; reconcile provider IDs and status, dry-run counts, approval and transaction-safe purge |
| Paid order / receipt | Keep only fields and duration necessary for service, statutory VAT/accounting or dispute | Finance confirms actual Omani legal retention; minimise unnecessary phone/notes and intake after delivery; restrict finance access |
| Intake | End of service/accepted deliverables or resolution of dispute | Redact unnecessary answers and revoke intake capability; mailbox copies separately |
| Operational logs and backups | Minimum operational need; verify configured expiry and deletion from restored backups | No raw payload, token, email address, payment secret or request query logging; redact URL query at platform; documented restore suppression |
| Privacy request | Keep minimum proof of request fulfilment and legal basis, not unnecessary identity copies | Verify identity proportionately, search both D1 databases/mailboxes/provider records and backups, record completion and exceptions |

Procedure: acknowledge via designated privacy channel; verify identity without collecting excessive proof; assign owner; identify all stores and third parties; check legal hold/retention; export/correct/delete as appropriate; document outcome and notify requester; escalate incidents and complaints. Preserve only required accounting records and active disputes. Maintain a deletion register containing minimal pseudonymous references; never log body or tokens. Test with synthetic records in isolated preview; no production deletes or new schedules until approved.

## 4. Security acceptance

Static generated headers now include nosniff, frame deny, no-referrer, disabled camera/mic/geolocation/payment APIs, report-only CSP, transaction noindex/no-store and corrected operator noindex. Functions have independent response middleware because Cloudflare Pages _headers does not cover Functions. CSP is intentionally **report-only**: static Next inline hydration/theme and animation styles require separate inventory/hash evaluation; allow explicit Maps/YouTube/Turnstile frames, inspect actual requests and violations, enforce on preview then production only after zero unexplained violations. A report-only header without a report collector is browser-console evidence only; no remote report storage added. Check live HSTS and HTTPS redirect in Cloudflare; do not set preload/includeSubDomains without inventory of mail and other subdomains. See https://developers.cloudflare.com/pages/configuration/headers/ .

Request-size limit uses UTF-8 bytes and early stream cancellation on checkout/webhook/intake; API errors suppress raw exceptions and non-cacheable responses. Existing tests check HMAC, idempotency, body sizes and public status fields. Review residual risks: capability URLs in browser history and Cloudflare/Paymob logs, status enumeration and global-only checkout rate cap, repeated intake submission and email abuse, secret separation, preview D1 isolation, operator temporary external mailbox allowlist, Access JWT verification, retry secret and SMTP roles. Use WAF per-client limits plus tests; enforce expiry/revocation and scoped data access before claiming production hardening complete. Never list values of secrets. No real payments, mail, flags, DNS, WAF or database settings changed by this PR.

## 5. Acceptance evidence checklist (14 original tasks)

| # | Task | Status and required evidence |
| --- | --- | --- |
| 1 | Privacy Notes | Source update; owner/legal review before release |
| 2 | Provider inventory | Source-derived; dashboard and network audit pending |
| 3 | Oman requirements | Research recorded; counsel approval pending |
| 4 | Retention / deletion | Proposal and existing queue documented; approved executable deletion and verification pending |
| 5 | Refund, cancellation, fulfilment | Draft terms; finance/counsel approval incl price display and timeframes pending |
| 6 | Legal attribution / privacy contact | P0 discrepancy, registry and officer confirmation pending |
| 7 | Headers/CSP | Source changes and pure assertions; live headers/HSTS and CSP enforcement pending |
| 8 | Dependency and Functions security | CI npm audit and tests; audit result / residual risks and live Functions validation pending |
| 9 | Secrets/access/logs | Raw errors redacted in commerce; platform RBAC, log/query redaction and secrets review pending |
| 10 | Keyboard/focus/announcements | Corrected error IDs, copy fallback focus, legal focus; browser and screen-reader manual acceptance pending |
| 11 | Contrast / typography | 4.5:1 threshold for representative theme surfaces; computed/browser and manual contrast evidence pending |
| 12 | WCAG 2.2 AA | axe sample and manual protocol; no conformance claim |
| 13 | Reduced motion / WebGL | Existing booking, development, transition tests plus axe sample under no WebGL; inspect representative actual fallbacks |
| 14 | Mobile touch/scroll | Existing touch layout and scroll restoration suites; real touch/browser testing required |

### Manual protocol (record browser, OS, exact commit, route, viewport, theme, evidence, finding, fix, retest)

Desktop 1440 and 1024; tablet 768; mobile 390 and 320; both themes, 200% zoom and 320 CSS-pixel reflow. Tab/Shift+Tab and Enter/Space, skip links, menu/dialog Escape and returned focus, no obscured focus under sticky bars, labels and error links, live announcements of submission/basket/booking states, readable payment instructions, status and intake, no keyboard traps. NVDA + Firefox/Chrome and VoiceOver + Safari (real devices if available), including CAPTCHA and external hosted payment as separate scope. WCAG AA text 4.5:1 (large 3:1), non-text 3:1, target minimum 24px with allowed exceptions, preferred 44px design target, no reliance on color. Pause/autoplay, reduced motion toggled before and during navigation, blocked WebGL, no JS, back/forward and scroll restoration, wheel/touch across pinned scenes and dialogs. Capture actual screenshots and axe JSON; investigate incomplete findings and all violations. No screenshot-only, automated-only or source-only compliance claims.

CI uses existing pure checks, static export and browser matrix, adds npm audit at high/critical threshold and pinned axe-core only in the browser test environment (not a runtime dependency). Use synthetic fixtures only; block third-party requests in axe sample. The audit is a representative baseline including empty checkout and invalid intake states; also test populated checkout, all booking steps, valid intake and errors manually or with mocked API fixtures. Do not waive a genuine failure to merge. No merge until all applicable gates and legal/operational blockers accepted.

### Dependency audit — first CI result (10 December 2026)

Run [48378490207](https://github.com/baba-dev/AMG-Web-V3/actions/runs/48378490207) reported one critical and four moderate vulnerabilities. The follow-up lockfile-only change updates cross-spawn 7.0.6 to 7.1.2 and the TypeScript ESLint nested minimatch 11.0.9 to 11.0.11, using exact registry tarball integrity and unchanged dependency ranges. The remaining @ts-morph/common dependency requires minimatch ^10.0.1; the available fixed 11.x is outside that range. Do not force a major transitive override: investigate a supported upstream upgrade or remove the unused generator dependency only after verifying its build-time CSS and other consumers. Audit high/critical remains blocking; pure checks also execute independently if the audit fails. A fresh CI result is required before closure.
