# F0 — Production reconciliation

Observed 10 December 2026 (IST); evidence is time-bound. No production writes, purges, DNS changes, checkout or form submissions.

## Recorded production identity

- Main: `e267bbf5afd7f9b29401c3b69451786d5b1aed18` (merge #122, campaigns portfolio).
- Cloudflare Pages project `amg-web-v3`, production branch `main`.
- Canonical production deployment ID `8bd876fe-438e-4014-8825-d8edee26f54a`, same commit, successful deploy ended 2026-12-09T19:23:22.304889Z.
- Immutable URL: https://8bd876fe.amg-web-v3.pages.dev.
- Bound domains: apex, next, project pages.dev. Apex and next proxied CNAMEs point to the Pages project; www proxied CNAME points at apex. DNS does not prove HTTP redirects.
- Cloudflare zone active; cache level basic; browser cache TTL 31536000 seconds; development mode off. No zone cache-settings entrypoint found (API 404 / 10003). Two existing Page Rules affect unrelated dev33/dev14 hosts only. Account-level rules and actual delivered headers remain to be verified. Do not change shared-zone TTL based on this alone.

## Drift and parallel work

- Main's canonical mega-menu source reflects the owner-approved 9 December menu. Homepage vs inner-page markup differences are not yet reproduced in a live browser.
- Main footer is old: Brochures & Guides, Book a Meeting, Social Media, Shop label, IT Support position/spelling, portfolio/office ordering and products/testimonials ordering. PR #123 already owns the correction including inert Legal placeholder. Do not duplicate or merge it through F0.
- Open PR #121 owns privacy/security/accessibility; #111 owns shop media. No overlap with their source files intended.
- README describes apex as legacy; current-direction contains historical conflicting shop-launch and route statements. Reconcile only after fresh evidence and coordinate edits with #123.
- A public search retrieval returned a months-old WordPress homepage; this is not evidence of current Cloudflare edge cache or a production regression. Direct network access from the execution environment was unavailable; no live HTTP statuses, screenshots or regression pass are asserted here.

## Reproducible evidence

The new `scripts/production-reconciliation.mjs` imports the canonical public route registry, including all service catalogue items and project slugs, reads every exact redirect variant in public/_redirects, includes reserved/retired paths, protected operator shell, a synthetic not-found route and core search discovery files. It performs bounded, read-only production GETs without following redirects; it records status, selected headers, canonical, noindex, static asset signature and expected state. The inventory scope is the V3 public HTML contract and declared legacy aliases, not arbitrary historical WordPress URLs, private APIs or every static asset. No authentication bypass or POST requests.

It compares ten representative apex pages against the immutable deployment and next alias, records normal and revalidation-request HTML hashes, checks asset signatures, captures top and footer screenshots in light/dark at 1440x900 and 390x844, and checks footer consistency, Shop action, horizontal overflow and page errors. Exact HTML hashes are diagnostic; differences are not by themselves proof of stale caching. Screenshot comparisons require human inspection. Alternate-host results are recorded for review; www redirects, regional PoP coverage and effective account cache rules require separate verification. A single runner does not represent all visitors.

Run the dedicated Production reconciliation evidence workflow on this PR, or dispatch it after merge with the immutable deployment URL matching the registry revision. For local execution use the pinned Node version, npm ci, the existing Playwright install convention, and:

```sh
AIWA_SITE_ORIGIN=https://aiwamediagroup.com AIWA_INDEXING=enabled AIWA_IMMUTABLE_ORIGIN=https://8bd876fe.amg-web-v3.pages.dev node scripts/production-reconciliation.mjs
```

Evidence artifact: production-reconciliation-evidence; contains route-inventory.json, cache-and-html.json, visual-baseline.json, summary.json and PNGs. Failures produce nonzero status and retain diagnostics. Review the recorded registry commit and live deployed SHA together; if production advances, repeat against the new immutable deployment from the matching registry. Existing mandatory static-export and browser QA remain unchanged. The external production evidence lane is separate from the deterministic local regression gate.

## Acceptance ledger

| Gate | State |
| --- | --- |
| Inventory every production route/status | Implementation ready; actual evidence pending |
| Compare deployed commit with main | Verified at recorded SHA |
| Cache and HTML version consistency | Zone configuration inspected; HTTP/PoP evidence pending |
| Stale nav/footer deployments | Source footer drift confirmed; #123 owns fix; live comparison pending |
| Baseline screenshots and regression tests | Automation added; CI and visual review pending |

F0 is not accepted until the evidence artifact is collected, reviewed and any discrepancies classified. No claim of green CI or visual acceptance. No production settings changed.
