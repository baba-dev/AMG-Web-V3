# Information Architecture 2.0

Owner-approved 8 December 2026. Target public namespaces: services, portfolio, work, products, about, contact, resources, legal; shop routes built 8 December 2026 (owner decision: Paymob shop, see current-direction.md) and dark until `shopLaunched` in `src/lib/shop/launch.ts` is flipped. Service label "Specialisms" may remain in the UI. Six active services: creative-production, marketing, development, it-support, branding, events. Photography has its own owner-requested page, `/services/photography` (12 December 2026): a dedicated static route under Creatives, not a seventh core service slug; its listing is read from the photography shop catalogue and its hero is the shared pillar-stage "Light Study". Corporate retired with no equivalent redirect; SEO/GEO dormant. Social, Sports, Global and Studio retire as standalone pages; see route contract for proposed equivalents. Products/website (not products/de) is reserved pending actual commercial content.

## Integration sequence
- IA-0: audit main and overlapping work. PR #85 (portfolio) and #89 (booking) both modify route and CI files; do not overwrite or merge unchecked changes.
- IA-1: shared canonical origin and target route contract.
- IA-2: six services and legacy retirement.
- IA-3: portfolio collections and single work project registry (reject duplicate slugs).
- IA-4: products and SaaS.
- IA-5: about, clients and testimonials.
- IA-6: contact, booking and office; preserve fragment anchors.
- IA-7: resources and legal; leave existing PDF asset URLs intact.
- IA-8: header/footer/CTA/internal links; no dormant SEO navigation or generic placeholders. The sole owner-authorized exception as of 9 December 2026 is About → Our Team (`#`), rendered disabled without navigation until a real route is approved.
- IA-9: metadata, breadcrumbs, social and schema consistency.
- IA-10: exact Cloudflare redirects; no blanket redirect for Corporate.
- IA-11: exported HTML/link/redirect/route validation and browser/CI regression.
- IA-12: release evidence and final route/indexing inventory for subsequent sitemap/robots PR.

The registry describes static output, not proof of a deployed or operational commerce product. Avoid making unlaunched directories indexable. The apex cutover occurred separately from the outstanding historical WordPress/commerce inventory. Set AIWA_SITE_ORIGIN to the approved production origin at deployment. The preview indexing policy is not changed by this foundation.

Acceptance requires the actual static export and current-head CI, not a source-only review.

## IA-12 release and index inventory

The 8 December integrated registry contains 53 public HTML routes, including three shop routes; indexability is computed from `src/lib/public-routes.ts` and asserted against the exported metadata and sitemaps. `/shop` is statically published but noindex while `shopLaunched=false`; `/shop/checkout` and `/shop/thanks` are never indexed. BEST by Genetco retains its evidence-based noindex rule. There are 49 legacy aliases (147 explicit Cloudflare 301 variants: clean, slash and .html); Corporate remains a true 404. `/products/website` remains reserved. The historical WooCommerce `/shop` is a separate unresolved migration hold, not an unregistered V3 route. Do not clear this hold by deleting an assertion.

| Category | Canonical locations |
| --- | --- |
| Home | / |
| Services | /services and the six approved service slugs |
| Shop | /shop, /shop/checkout (noindex), /shop/thanks (noindex); API under /api/* is Pages Functions, not static HTML |
| Work | /work, /work/case-studies, /work/[slug] |
| Portfolio | /portfolio, /portfolio/development, /portfolio/creatives, /portfolio/campaigns |
| Products | /products, /products/saas |
| Company | /about, /about/clients, /about/testimonials |
| Contact | /contact, /contact/book, /contact/office |
| Resources | /resources, /resources/downloads |
| Legal | /legal, /legal/privacy, /legal/terms |

### Release gates

1. Run `npm ci`, `node scripts/ia-route-data-check.mjs`, `npm run build`, and `node scripts/ia-export-check.mjs` with the same AIWA_SITE_ORIGIN. The registry check has passed on PR #90; current-head build and browser status must be read from Actions, not inferred from this document.
2. Run the full existing browser suites via `scripts/ci-browser.cjs` against the static preview; the additional IA HTTP suite checks all published routes, alias variants, and reserved/retired paths.
3. Before production domain cutover, audit the old public website separately and set AIWA_SITE_ORIGIN to the final approved HTTPS origin. Check Cloudflare preview and production response status, canonical, redirect chains, query handling and the real custom 404. The CI preview only simulates the explicit redirect file, not every Cloudflare hosting behavior.
4. Build the sitemap from indexable registry records in the follow-up SEO phase, and keep robots policy separate. Never use robots.txt as a substitute for noindex or a proper HTTP redirect. Do not include aliases, noindex pages, reserved routes or retired pages.
5. Merge only on current-head acceptance. PR #85 is incorporated; PR #89's booking code was integrated here rather than independently merged. Resolve its redundant changes after IA merge to avoid reintroducing /book.

The booking flow requests a meeting via an email draft; it does not guarantee a confirmed appointment. The site remains statically exported with no booking backend.
