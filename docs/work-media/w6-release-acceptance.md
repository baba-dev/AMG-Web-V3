# Work W6 acceptance and release checklist

- PR #85, branch work/w0-design-system-consolidation. Upstream integration: f2cc803, reconciled Branding and Testimonials without discarding W0–W5.
- W3 historical acceptance: run 48012898519 succeeded; do not transfer that result to W4–W6.
- Run the existing required static export workflow on the exact latest head. It includes media and design checks, full/changed-scope browser suites, and the new Work release suite. Run npm run lint locally as well.
- Inspect retained Work visual evidence in both themes and at 320, 390, 768, 1024, 1440 and wide desktop; W6 release screenshots augment the existing matrix. Do not equate automatic screenshot capture with human visual review.
- Check all portfolio and contact links, keyboard focus, URL restoration, media loading, historical attribution and no-JS fallback. The W6 suite verifies the full set of project enquiry links without sending mail.
- Core Web Vitals targets for real users: p75 LCP <= 2500ms, CLS <= 0.1, INP <= 200ms. Local Chromium samples are diagnostics only. Establish field measurement after deployment with approved privacy settings; no external analytics collector is enabled by W5.
- Publication ledger: docs/work-media/w3-media-audit.md. Pending Aqua/BEST captures and Vitamin POS/screenshots/marks remain excluded from the Work registry. No fabricated output, no new unapproved rights. Obtain approvals before replacing conceptual support art.
- Review social cards and canonicals, static paths, JSON-LD, and limited-profile noindex behavior. No claims of rich-result eligibility.
- Verify mergeability and required checks on the final head, review visual artifacts, then merge only with owner authorization. Verify Cloudflare production deployment independently.
