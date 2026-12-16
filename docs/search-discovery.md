# SEO 2.0 — Search discovery and publication contract

This implements SEO-1–10 on top of the IA 2.0 route registry. It does not perform production domain migration, submit URLs, verify search accounts, change Cloudflare dashboard settings, or promise rankings.

## Build and publication

Use the pinned Node version and `npm ci`, then `npm run build`. The npm postbuild generates the discovery files in `out/` from the exported HTML and the same canonical published-route registry used by IA checks. Cloudflare Pages must run **npm run build**, not bare next build. The deployment output remains out/. No server, new package or crawler service is required.

| Build environment | Default/meaning |
| --- | --- |
| AIWA_SITE_ORIGIN | Existing V3 canonical fallback https://next.aiwamediagroup.com; explicitly set to approved origin before enabling indexing |
| AIWA_INDEXING | disabled by default; enabled only on the approved production deployment |
| AIWA_AI_TRAINING | block (default), or allow |
| CF_PAGES_BRANCH | Cloudflare-provided; non-main builds force indexing disabled |
| AIWA_GOOGLE_SITE_VERIFICATION | Optional Google HTML meta verification value |
| AIWA_BING_SITE_VERIFICATION | Optional Bing msvalidate.01 value |
| AIWA_INDEXNOW_KEY | Optional public ownership key; 8–128 ASCII alphanumeric/hyphen characters |

Set verification variables only for the correct property. DNS verification is preferable for domain-wide Google ownership. Never paste API account credentials into this repository. Cloudflare build variables are not runtime functions. Production index enablement is a separate owner decision. Preview host HTTP noindex is essential even when robots allow crawlers. Cloudflare preview responses also have platform noindex; test deployed hosts independently. Generated _headers adds root and versioned pages.dev host rules and a global noindex,nofollow rule on disabled builds. It also excludes PDF brochures from indexing, while preserving access/downloads and keeping HTML descriptions indexable. If a separate _headers is introduced later, merge its rules deliberately; the generator refuses to overwrite a source _headers.

## SEO-1/2/5/7 discovery

- Primary XML sitemap index and six disjoint page groups: pages, services, portfolio, products, shop (the shop and every service page), resources. Candidate indexable canonical URLs only; no noindex, retired or redirected paths, queries or placeholder pages.
- Optional image sitemap (generated when eligible media is found). Image URLs come from actual exported img elements with alt text and existing local media under the editorial/technology/case-study/service-art/brochure-cover paths. No claim that every image is licensed for reuse or original client campaign proof. The image sitemap can repeat page URLs from the main sitemap; those are image associations, not duplicate canonical pages.
- No invented lastmod dates, priorities or change frequencies. Add genuine content modification dates only when supported by a maintained source.
- No video sitemap at this stage: existing cinematic and decorative videos are not dedicated, verified watch pages. Publish one only when a genuine video landing page, accessible thumbnail, title, description and video source meet search-engine requirements.
- PDFs remain accessible and are linked from the download shelf; no standalone PDF sitemap or standalone PDF indexing before approval. Brochure URLs are unchanged.
- robots.txt permits crawling so crawlers can see noindex responses. The sitemap directive is emitted only when indexing is enabled. The default wildcard allows conventional and search-assistant discovery; explicit GPTBot, Google-Extended, ClaudeBot, CCBot and Bytespider groups block those declared training crawlers. This does not enforce copyright, stop all training or provide access control. Review Cloudflare managed robots/Bot controls so they do not contradict this policy.
- llms.txt is an experimental, factual directory generated from canonical metadata. It is not a recognized guarantee of GEO performance, a replacement for robots.txt, or a training opt-out.

## SEO-3/4/6/8 metadata, entity identity and internal links

Central canonical URLs and social metadata fallbacks; explicit title and description for home and catalogue; service titles with Oman intent; unique nonempty titles/descriptions and valid social images are export gates. Length warnings are advisory, not arbitrary ranking guarantees. Organization and WebSite identifiers use the configured origin. Office identity reuses published address, telephone and email; LocalBusiness markup on the office route has no invented opening hours, reviews, geo coordinates or prices. BreadcrumbList is emitted per non-home route and checked against canonical destinations. Service schema refers to the organization. SoftwareApplication entries describe the actual linked catalogue, not invented offers, ratings or developer ownership. No claim of eligibility for rich results.

The HTML directory at /resources/sitemap is reachable from /resources. It includes each indexable route (except itself) exactly once; no unapproved service child pages. Related services on documented editorial work come from approved service work associations. Technology projects link to development services and portfolio. No synthetic claims or fabricated associations.

## SEO-12 answer-engine (AEO) and geographic (GEO) enhancements

- **Social card.** All pages without their own artwork now share an original 1200 × 630 card, `public/branding/aiwa-social-card.webp` (`socialCard` in `src/lib/seo.ts`), with `summary_large_image` Twitter cards. Pages with documented project media keep their own previews. The 480 px logo is no longer a fallback preview.
- **Entity graph.** The sitewide Organization now carries `alternateName`, `slogan`, `foundingLocation`, `areaServed` (Oman), `knowsAbout` and an `OfferCatalog` linking the thirteen published service pages (`organizationServices` in `src/lib/organization-schema.ts`; no prices, ratings or invented scope). Home, About, Team, Contact and Services also emit a `WebPage`-family node (`webPageSchema`) linked to the WebSite and Organization by `@id`.
- **Direct answers.** Each service page emits an `OfferCatalog` mirroring its visible capabilities and a `FAQPage` with the visible "point of view" question and answer on the standard service pages (not the bespoke experience pages, which do not show it). This is machine-readable structure for answer engines, not a claim of rich-result eligibility.
- **Geographic signals.** `geo.region` (OM-MA), `geo.placename` and `geo.country` meta, `en` language, Oman `areaServed` on services and the Muscat LocalBusiness office entity. These are hints, not ranking guarantees.
- **Snippets and theme.** `max-image-preview:large`, `max-snippet:-1` robots hints only when indexing is enabled; light/dark `theme-color` viewport hints.
- **llms.txt.** Adds an about paragraph, key facts (name, address, phone, email, services) and a crawler policy note to the generated directory. Still experimental and not a training opt-out.
- **Crawler policy.** The declared AI-training blocklist adds `anthropic-ai`, `Applebot-Extended`, `Meta-ExternalAgent` and `cohere-ai`. Search and answer crawlers (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot and others) remain allowed. `AIWA_AI_TRAINING=allow` still reverts the block.
- **Validation.** `scripts/seo-export-check.mjs` asserts the organization entity, service FAQ and offer catalogue, linked WebPage nodes, default social card and llms.txt facts.

## SEO-9 validation and performance

CI keeps the existing required workflow/job names and one build/preview. Pure policy tests verify safe defaults, preview override, AI crawler rules, route membership, XML encoding and dry-run submission. Export checks validate sitemap membership, local social/media files, schema/breadcrumbs, title/description duplication, internal-link reachability and HTML directory coverage. Browser checks parse XML as XML, confirm HTTP endpoints, simulated indexing headers, and no-JS responsive directory screenshots in both themes. Review the search-discovery-review artifact. Existing full browser, media, route and theme tests remain active.

CI retains a bounded local Chromium lab performance report (LCP observation, layout shifts, navigation timing and transferred resource bytes) for representative mobile pages. These are advisory measurements, not field metrics, and do not certify real-user Core Web Vitals or WCAG compliance. Measure LCP, INP and CLS from the deployed production site via Search Console/CrUX and use Lighthouse accessibility/performance review on real responsive routes before launch. Motion-heavy pages require particular review; do not infer performance from a successful export. See SEO-11/12 for live acceptance.

## SEO-10 search integration runbook

1. Confirm the canonical domain and build settings with the owner; deploy and verify host response, redirect chain, canonical, robots, sitemap and noindex behavior. Check that preview remains excluded.
2. Add/verify the correct Google Search Console property and Bing Webmaster Tools property (DNS or optional HTML meta values above). Submit only the canonical origin /sitemap.xml index in each console after live production indexing approval. Inspect reports for discovery, exclusions and errors. No credentials or external submission are embedded in the build.
3. For IndexNow, generate a new public key (for example 32 hex characters), configure AIWA_INDEXNOW_KEY in the approved production build and deploy. The ownership file is generated at /KEY.txt only when indexing is enabled.
4. Dry-run changed URLs from repository root:
   ```bash
   AIWA_SITE_ORIGIN=https://aiwamediagroup.com node scripts/submit-indexnow.mjs /services/development /portfolio/development
   ```
   Replace this example origin with the approved origin. After verifying real production and using matching environment variables, append --submit and explicitly set AIWA_INDEXING=enabled and AIWA_INDEXNOW_KEY. The command checks live key, robots, noindex and canonical before posting to IndexNow. Only explicitly supplied indexable current canonical paths are submitted; never a bulk crawl or automatic submission on CI. IndexNow acceptance is not proof of indexing. Removed URLs and old-domain migrations need a separate reviewed process.
5. Check actual Google/Bing ownership and IndexNow responses. Record the result; no external integration is treated as active merely because source support exists.

References: https://developers.openai.com/api/docs/bots ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps ; https://developers.cloudflare.com/pages/configuration/preview-deployments/ ; https://developers.cloudflare.com/pages/configuration/headers/ ; https://www.indexnow.org/documentation .

## SEO-11 dependency

See [Production migration](production-migration.md) for the legacy route inventory, source-archive requirements, explicit cutover gates and rollback. For apex/www builds, AIWA_LEGACY_ARCHIVE_ORIGIN must be explicitly configured; this does not itself prove archive availability. The 8 December apex cutover and production indexing were carried out before legacy archive/commerce continuity was accepted. This is an open operational risk, not an approved waiver of the migration gates. The newly exported `/shop` is noindex while `shopLaunched=false`; `/shop/checkout` and `/shop/thanks` must always be excluded from sitemaps and search.
