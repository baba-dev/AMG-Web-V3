# Information Architecture 2.0

Owner-approved 8 December 2026. Target public namespaces: services, portfolio, work, products, about, contact, resources, legal; shop reserved. Service label "Specialisms" may remain in the UI. Six active services: creative-production, marketing, development, it-support, branding, events. Corporate retired with no equivalent redirect; SEO/GEO dormant. Social, Sports, Global and Studio retire as standalone pages; see route contract for proposed equivalents. Products/website (not products/de) is reserved pending actual commercial content.

## Integration sequence
- IA-0: audit main and overlapping work. PR #85 (portfolio) and #89 (booking) both modify route and CI files; do not overwrite or merge unchecked changes.
- IA-1: shared canonical origin and target route contract.
- IA-2: six services and legacy retirement.
- IA-3: portfolio collections and single work project registry (reject duplicate slugs).
- IA-4: products and SaaS.
- IA-5: about, clients and testimonials.
- IA-6: contact, booking and office; preserve fragment anchors.
- IA-7: resources and legal; leave existing PDF asset URLs intact.
- IA-8: header/footer/CTA/internal links; no dormant SEO nav or placeholder hrefs.
- IA-9: metadata, breadcrumbs, social and schema consistency.
- IA-10: exact Cloudflare redirects; no blanket redirect for Corporate.
- IA-11: exported HTML/link/redirect/route validation and browser/CI regression.
- IA-12: release evidence and final route/indexing inventory for subsequent sitemap/robots PR.

Target route definitions are not a claim that target pages are live. Avoid making unpublished directories indexable. The existing main domain cutover and its old website URL audit are separate. Set AIWA_SITE_ORIGIN to the approved production origin at deployment. The preview indexing policy is not changed by this foundation.

Acceptance requires the actual static export and current-head CI, not a source-only review.
