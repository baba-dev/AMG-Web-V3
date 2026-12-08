# SEO-11 — Legacy website migration and production cutover

Status: **owner-approved strategy and conditional launch authorization** (8 December 2026). Canonical production origin: https://aiwamediagroup.com. Preserve WordPress at https://legacy.aiwamediagroup.com. Switch production only after all technical and operational acceptance gates pass. Approval does not establish that a backup, archive or commerce workflow works.

## Discovery evidence (8 December 2026)

- Public homepage, navigation/footer and shop links: https://aiwamediagroup.com/ ; https://aiwamediagroup.com/shop/ . Cached public pages were available for about, team, careers, branding, marketing, development, case study, testimonials, events, contact and staff portal. Some linked targets could not be fetched individually; their URLs were still observed in the published navigation.
- Direct current crawl of the legacy homepage, shop, robots and common WordPress sitemap endpoints was bot-blocked. A cached search result is not a current 200 response; absence of a sitemap result is not evidence that a sitemap does not exist. Complete the authoritative inventory using WordPress export, Google/Bing coverage and server access logs before launch. Do not change bot/WAF settings merely to make an audit work.
- Cloudflare read-only inspection: active zone, apex proxied A record to existing origin, www proxied CNAME to apex; next proxied CNAME to amg-web-v3.pages.dev. Pages project `amg-web-v3`, source `baba-dev/AMG-Web-V3`, production branch main, command npm run build, output out, next custom domain active. SEO #92 merged at 4e507cfda14fc3aecd1d4ff1583482ff991a8e1d. No apex or legacy custom-domain migration performed. No production/preview environment variables listed at inspection. Existing mail and application subdomains are out of scope. Do not copy sensitive zone configuration or legacy origin IPs into the public repository.

The exact public-path records live in `src/lib/legacy-site-migration.ts`. Twelve legacy marketing aliases are integrated into the existing route registry and Pages _redirects. This adds 36 exact rules for slashless, trailing slash and .html variants. Original V3 migration aliases remain intact. Use permanent redirects only for relevant successors, not homepage catchalls. The case-study collection consolidates documented work but is not a complete reproduction of the old case study; preserve the original publication separately.

Known unresolved inventory: 24 exact paths (3 editorial, 1 staff portal, 19 commerce/account/product paths, 1 historical PDF). Additional WordPress API, query-based content, category/tag/archive, checkout/cart, payment callbacks and uploaded asset families need authoritative enumeration. Do not treat these 24 as the full legacy site. V3 /shop remains reserved and PR #91's shop design is a separate scope; no checkout or account data is migrated here.

## Release gates (no live changes without approval)

| Gate | Required evidence |
| --- | --- |
| G1 source inventory | WP page/post/product/attachment/permalink export, XML sitemaps if present, Search Console/Bing URL reports, high-traffic/backlink URLs and server logs; every discovered path classified keep/301/retire |
| G2 legacy continuity | Database/files backup with restore test, retained legacy hostname validated with old origin, source references and historical PDF; explicit decisions for staff portal, team/careers/social wall and commerce |
| G3 commerce and accounts | Owner approves continued availability on old origin or migration/retirement; preserve order records, logins, payment callback/webhook routes and statutory records; validate using test credentials and payment sandbox, never real charges |
| G4 repository | PR #92 green and merged, SEO-11 diff reconciled, all current-head CI checks green, rehearsal build with candidate apex origin |
| G5 environment | Approved canonical domain, noindex on preview/legacy, verified source archive, Google/Bing ownership plan, SSL/DNS and redirect inventory reviewed; backup existing DNS and rules |
| G6 live cutover | Owner-approved window and rollback authority, old origin retained; no DNS changes outside apex website routing; validate exact 301s and 200 targets, sitemap/indexing policy, all retained workflows |
| G7 postlaunch | Search Console and Bing submission, canonical/index coverage, monitoring and redirects retained for at least one year; no guaranteed ranking/traffic outcomes |

## Server inventory and archive gate

From the existing WordPress server, as the normal site service account (not root), use WP-CLI to run the repository's `scripts/legacy-wordpress-inventory.php`:

```bash
wp --path=/actual/wordpress/root eval-file /path/to/legacy-wordpress-inventory.php > legacy-public-paths.json
```

Share only the URL inventory, not SQL backups, WordPress config, secrets, order/customer exports or raw access logs. It enumerates published public content, public taxonomy archives, WooCommerce core page routes and published-parent attachment candidates, without changing WordPress. Reconcile with Search Console, server logs (sanitized URLs only), plugin callback endpoints and sitemap URLs. This is not an authoritative HTTP crawl or a backup.

Before creating or changing DNS, prepare a verified virtual host and TLS certificate on the existing origin, make a tested database/files backup, and rehearse domain-aware WordPress configuration on an isolated clone. Do not run a blind search-replace on production, change payment endpoints or disable authentication. Verify that the archive host serves the real legacy site, not the apex redirect or default virtual host. Once the archive is configured, run:

```bash
AIWA_LEGACY_ARCHIVE_ORIGIN=https://legacy.aiwamediagroup.com node scripts/migration-preflight.mjs --archive
```

The read-only archive gate checks known preserved public/operational entry paths, same-host redirects, noindex for HTML, canonical host if emitted, and PDF signature. It does not prove checkout, customer authentication, staff access, original PDF byte identity or webhook continuity. Record those checks separately. The archive hostname is approved but still unconfigured; direct origin connection was unavailable from the current execution environment. Keep the apex website untouched until G1–G7 prerequisites are met.

## Legacy evidence and continuity

The V3 source data cites the original WordPress site. On an apex/www build those links would redirect to V3, misleadingly citing the new page as historical evidence. The rendered source links are therefore remapped to a separately verified archive hostname, proposed `https://legacy.aiwamediagroup.com`. An apex/www build fails unless `AIWA_LEGACY_ARCHIVE_ORIGIN` is explicitly set to that origin. The original source records remain unchanged. This is a proposed hostname, not an existing configured site. Build validation alone cannot prove the archive is online.

Provision and test legacy origin/TLS/WordPress host configuration before replacing the current apex website. Do not expose an administrative interface or private data publicly. Use noindex for archived editorial pages, but do not treat robots/noindex as access control. If existing commerce/staff workflows are still in use, preserve authenticated behavior, sessions and payment callback compatibility; a simple hostname redirect alone may break them. Decide whether to retain via controlled legacy routing or complete their migration before launch. Keep the original indexed PDF accessible at its exact URL or map it to the exact preserved file, not a generic downloads page. Preserve attribution, asset rights and historical provenance.

## Rehearse without affecting live DNS

Run on a clean checkout of the accepted migration branch with the pinned Node version:
```bash
npm ci --no-audit --no-fund
node scripts/migration-data-check.mjs
AIWA_SITE_ORIGIN=https://aiwamediagroup.com AIWA_INDEXING=disabled AIWA_LEGACY_ARCHIVE_ORIGIN=https://legacy.aiwamediagroup.com npm run build
AIWA_SITE_ORIGIN=https://aiwamediagroup.com AIWA_INDEXING=disabled AIWA_LEGACY_ARCHIVE_ORIGIN=https://legacy.aiwamediagroup.com node scripts/ia-export-check.mjs
AIWA_SITE_ORIGIN=https://aiwamediagroup.com AIWA_INDEXING=disabled AIWA_LEGACY_ARCHIVE_ORIGIN=https://legacy.aiwamediagroup.com node scripts/seo-export-check.mjs
node scripts/migration-preflight.mjs --inventory
```
The archive value above is only a candidate for a local rehearsal. Never interpret it as permission to configure DNS or publicly link to an unverified archive. Normal CI uses the current next canonical origin; one build per PR is preserved. Full browser regressions are required before merge. The migration inventory CSV and JSON are retained as CI artifacts.

## Cloudflare cutover sequence (manual, deliberately not automated)

1. Verify G1–G5 and keep a recoverable legacy server. Record the exact pre-change apex web record, Pages domain settings, redirect/WAF rules and deployment ID in a private operational record. Do not remove MX, TXT, SRV, nameservers, mail/autodiscovery, creator, ERP or any other application DNS. Avoid account-wide rule changes.
2. Verify the proposed archive and the explicitly chosen preservation routes/hostnames. Test staff and existing checkout/account journeys separately. If any unresolved hold remains, stop. Resolve it in the migration registry before cutover.
3. Configure Pages production build variables for the approved canonical origin and verified archive. Keep `AIWA_INDEXING=disabled` through rehearsal. Verify the new build at an approved test hostname, not via the live apex. Preserve `npm run build` and `out`. Preview builds remain excluded.
4. Add the apex as a custom domain in the existing Pages project, following the Pages custom domain flow, coordinate replacing only the existing apex web A record with the Pages-managed flattened CNAME, and verify domain activation/TLS. Keep the old origin and rollback record. Do not blindly create a conflicting CNAME first.
5. After the approved production smoke, configure indexing enabled on the production deployment only. Confirm the correct apex canonical, no global noindex header, robots sitemap directive and sitemap origin; preserve noindex on pages.dev and alternate hosts. Coordinate indexing enablement as close to cutover as practical to avoid leaving the public replacement noindexed. Do not enable indexing when old-path continuity is unresolved.
6. Canonicalize www and next HTTP traffic with host-scoped Cloudflare rules to the apex, preserving path and query. Do not match other subdomains or legacy. Prefer direct exact alias redirects across alternate hosts if available (bulk list scoped only to the approved hosts); otherwise an alternate-host alias may have a host normalization hop followed by one path redirect. Verify no loops, no unrelated host routing and no more than two hops. Never use a zone-wide wildcard redirect. Keep permanent marketing redirects in Pages _redirects.
7. Run read-only validation from a network allowed to access the site:
```bash
AIWA_SITE_ORIGIN=https://aiwamediagroup.com AIWA_LEGACY_ARCHIVE_ORIGIN=https://legacy.aiwamediagroup.com node scripts/migration-preflight.mjs --live
```
The command checks all registry pages, all 147 exact alias variants and query preservation, sitemap child membership, robots, alternate hosts and archived source HTTP/noindex. It does not validate accounts/payments or approve G1–G7. A blocked crawler or failed check is a blocker, not a successful response. Before cutover use `node scripts/migration-preflight.mjs --preview` against next after SEO-11 is deployed there. Use matching canonical origin; noindex is mandatory. No automatic external submissions.
8. Use the existing Google Search Console property for the apex (same domain replacement), submit the new sitemap, and submit IndexNow changed URLs only after approval. Monitor old/retired URL requests and canonical coverage. SEO-12 is the post-launch operational acceptance.

## Rollback

If TLS, core enquiries, redirect routing, commerce/staff continuity or indexability is wrong: disable only the new host-normalization rules, restore the exact previous apex web routing and legacy site, return Pages production canonical/indexing configuration to next/disabled, and validate the original website. Revert only the changed website resources; never restore the whole DNS zone over unrelated changes. Keep the old database and uploads. Rollback is not instantaneous because of DNS caches, certificates and cached permanent redirects; avoid broad 301s until continuity has been proven.

References: [Google site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes), [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/), [Cloudflare redirect rules](https://developers.cloudflare.com/rules/url-forwarding/), [Bulk Redirect parameters](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/parameters/).
