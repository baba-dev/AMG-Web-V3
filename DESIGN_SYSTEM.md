# Aiwa V3 editorial design system

The approved homepage is the visual authority. Inner routes may vary composition, not brand semantics. Existing homepage rendering is the baseline, not a redesign target.

## Canonical sources

- `src/styles/typography.css`: Anton 400 display, Barlow Condensed 900 italic emphasis, Space Grotesk reading and UI, Geist Mono true technical/index metadata. Use semantic sizes and shared tracking. No route-level font palettes or arbitrary heading clamps.
- `src/styles/editorial-tokens.css`: root-loaded editorial paper, raised surface, ink, muted text, rule, spacing and control roles. `src/components/aiwa-polish.css` applies them to the existing components. Dark paper #0f0f0f, raised #171716, ink #f5f5f3, muted #aaa9a2; light paper #f5f5f3, raised #e9e7df, ink #0a0a0a, muted #4f514a. Homepage film and art may have intentional image-specific colors.
- Shared global header, mega menu, global ending and footer remain authoritative. No duplicate page-ending sales poster.
- Use neutral inverse controls, hairline rules, visible focus, 44px touch targets and the editorial arrow/link vocabulary. Do not introduce a dashboard theme for a portfolio.

## Geometry and motion

Keep the established horizontal gutter. Choose compact, standard or cinematic section spacing; preserve meaningful asymmetric layouts and responsive media. A local grid, asset aspect ratio or optical adjustment is not a brand token. Use shared motion duration/easing for interface states; artistic timelines may vary and must respect reduced motion. No scroll hijacking.

## Exceptions and verification

Project media, client artwork, logos and bespoke illustrations can use their own colors; they do not define page chrome. Device bezels and screenshot mattes are media-specific exceptions. Any new UI role belongs in the canonical source, with documented rationale. Existing route-local artistic and fit-specific exceptions are not automatically normalized by this change.

For every changed route inspect light/dark at 320, 390, 768, 1024 and 1440px; verify computed typography and palette, overflow, focus, and representative motion. Compare homepage screenshots against the base revision in the same browser and review portfolio screenshots; never claim visual parity from source inspection alone. Preserve the current static export and browser regression gates.

## Automated scope

`node scripts/technology-design-contract.mjs` checks technology CSS palette aliases, literal chrome colors and typography declarations, plus the Work technology callout. Device presentation rules have a deliberately narrow exception. This is a targeted source guard, not a general CSS parser or a site-wide style linter. Existing technology media CI invokes it. The existing Playwright suite compares homepage tokens and display family in both themes, captures paired homepage/portfolio references and checks all detail pages for overflow. A human must review screenshot artifacts; no pixel-perfect comparison is implied. Future routes must adopt the contract before expanding the guard.

## Homepage type and editorial labels

The homepage keeps the hero as the largest type event, while `src/components/aiwa-home-typography.css` provides one shared, fit-aware chapter heading role for About, Selected Work, SaaS, and the closing invitation. Specialisms rows are the intermediate display tier; campaign hooks, product names, supporting copy and metadata step down consistently. This is homepage-only; it does not redefine page-specific typography contracts elsewhere.

Homepage section labels are **unnumbered and descriptive** (About Us, Work, Software & Services). Do not reintroduce index prefixes, decorative archive-disclosure copy or mismatched pill-style headings. Card categories communicate subjects rather than card order. Keep Aiwa's Anton, Barlow italic, Space Grotesk and Geist Mono roles, responsive fit, kinetic behavior and both theme palettes. The footer copyright is written conversationally, while the Ahmed Al Ajmi Trading attribution stays present. The nine-breakpoint `homepage-design-audit.cjs` now checks chapter sizes, font roles, removed copy and copyright.

## Work W0 — canonical editorial foundation

Work consumes shared paper, raised, ink, muted and rule roles through compatibility aliases. Shared strong rule, subtle ink hover wash and the existing theme-aware warm accent are opt-in roles, not a second route palette. Project artwork keeps its own colors. Ordinary portfolio chapters use `--type-portfolio-chapter`; hero and closing poster retain distinct display roles. Section and chapter spacing consumes shared tokens. Reading copy may use optional licensed Regular Roc via `--aiwa-font-body`; controls always use Space Grotesk. List default, project content, artwork, filters and hero choreography remain unchanged in W0.

The Work directory browser suite checks Home/Work tokens, computed surface colors, chapter sizing, contrast, font selection, and viewport fit in both themes, and captures paired screenshots. The normal build checks fallback; licensed builds check the loaded face when protected configuration is enabled. Existing interaction and static route checks are retained.

## Work W1 — cinematic editorial opening

The hero features three curated projects without duplicating the catalogue. MYMO and Casabella use existing published archive images; Vitamin Phones uses the existing explicitly labelled conceptual artwork until an approved public project capture exists. The headline, calligraphy and shared editorial type remain; redundant sparkles, continuous depth and decorative motion are removed in favor of one restrained image cut and clear resting states. Browsing the archive and opening the featured project are separate actions. Playback pauses on focus, hover, hidden tabs, offscreen and reduced motion; manual controls stop automatic cycling. The existing directory browser suite checks media provenance, selection, wraparound, reduced motion and mobile controls. No new dependency or unverified client media.

## Work W2 — visual portfolio index

List remains the server-rendered default. Both List and Grid show permanent artwork, titles, factual summaries, capability labels and conceptual artwork provenance. List uses an in-flow media column; Grid uses a modest alternating editorial rhythm without negative offsets or hover-only content. Shared neutral controls, accessible focus, lazy local images, and restrained image-scale/arrow interactions replace the old overlay, 3D tilt and reveal masking. Existing route-transition portal markup is retained.

Capability filtering is explicitly multi-valued and source-backed. Branding, Marketing, Production, Technology and Featured Brands are discoverable; the historic `category=digital` key remains valid for Technology, now reflecting verified website/system work (Aqua and Vitamin), rather than attributing unconfirmed digital marketing to BEST. MYMO and Casabella are documented marketing projects as well as identity projects. BEST appears only under Featured Brands and All. Existing category/view query keys, persisted view, native history and direct project routes remain supported. No visual result-count strip (owner decision); the result announcement remains available to assistive technology. W3 owns the wider media provenance/asset expansion.

## Work W3 — source-aware portfolio media

The canonical Work project records now include a typed media collection with stable IDs, explicit roles, responsive WebP variants, intrinsic dimensions, focal points, provenance, publication status and disclosure copy. MYMO and Casabella may use material recovered from Aiwa's former public site, labelled as published archive. All newly commissioned raster scenes are labelled conceptual editorial art and never imply that a generated product, facility, store, interface or campaign was delivered client work. Pending-rights technology captures and client marks do not enter the public Work registry.

The Work hero preserves W1's three-project composition; List/Grid preserve W2 behavior while selecting role-specific responsive media. Project pages use a distinct opening, portrait detail, landscape detail, social preview and, when available, a separately framed archive-evidence chapter. The case-study showcase consumes the same canonical project media. Runtime image optimization remains disabled for static export; `srcset`, `sizes`, local WebP variants and measured budgets provide responsive delivery. `scripts/work-media-check.mjs` is the release guard. The audit and unresolved publication approvals are recorded in `docs/work-media/w3-media-audit.md`.

## Work W4 — evidence, capabilities and technology

The Work route replaces the decorative client ticker with a static, linked selection of five names from the documented project catalogue and an explicit path to the complete Client Directory. No directory-only or pending-rights logo is republished. The selected gallery now comes before the agency statement. A compact proof chapter reads MYMO and Casabella's historical reported metrics from the canonical case-study registry, preserving source and period, and links to the full showcase. BEST remains a featured brand, not a results claim.

The three-part identity/attention/experience chapter replaces the misleading discipline count and scroll-dependent manifesto on Work only; shared ScrubStatement and WorkTicker consumers remain unchanged. The raised-paper technology chapter previews Aiwa's own Creators public desktop/mobile captures using the existing Technology registry and responsive image component, not pending client media or fabricated interfaces. The process chapter specifies typical outputs and removes decorative perpetual motion. Existing W3 artwork, W2 filters, W1 hero and global chrome remain intact. W5 owns conversion-specific changes. The existing Work browser matrix covers the new trust, source attribution, routes, decoded media, and section overflow in both themes.

## Work W5 — contextual conversion

The Work hero retains the primary browse action and adds a secondary project enquiry. The compact closing invitation offers four service entry points and a general project link, leaving the global footer intact. Case-study, Technology and Client Directory conversion links carry only allowlisted public origin, project slug and interest codes to the existing static Contact route. Contact progressively enhances the new-business email draft with a readable reference and editable brief prompts. The default contact route, other enquiry tabs and official WhatsApp destination are unchanged. Invalid project identifiers fall back to generic contact; no personal data is passed in the URL.

A local `aiwa:enquiry-intent` CustomEvent exposes click intent (enquiry_open, email_intent, whatsapp_intent) with public catalogue IDs and bounded placement metadata; no external collector, storage, cookies, free text, tracking request or conversion-success claim is introduced. Integrating an approved consent-aware analytics collector remains a separate configuration decision. A mailto click is not evidence of an email being sent or a qualified lead. The existing Contact and Work browser suites cover context routing, email encoding, safe fallback, clear reference and intent event payloads.

## Work W6 — release acceptance

The upstream Branding and Testimonials routes are retained; the project testimonial (when present in the approved registry) precedes project navigation and the enquiry invitation. Collection and project metadata carry dedicated social imagery and breadcrumb JSON-LD; no new ratings or performance claims. Work's closing text is static and process descriptions are never animation-dependent. Enquiry events use the same normalized public context as the email draft, and restored pages resubscribe on pageshow. The media guard checks publication status against provenance and project-local paths.

The release browser suite runs within the single existing export preview. It verifies all six Work and every registered Technology project enquiry, collection routes, social media references and canonical/structured data, keyboard focus, no-JS fallback, screenshots and local navigation performance samples. Lab LCP/CLS are diagnostic, not field p75 Core Web Vitals; the latter require real traffic and are an operational release follow-up. No unapproved client assets are added.

## F2 shared interface contract

Root editorial tokens are loaded by the static layout in every route, including the generic directory and global footer. Keep the shadcn operational palette and media-specific surfaces distinct. Prefer `--aiwa-paper`, `--aiwa-paper-raised`, `--aiwa-paper-ink`, `--aiwa-paper-muted` and the warm accent pair for text and surfaces. Do not use translucent decorative rules as the only visible boundary for input controls; use `--aiwa-control-border`. Use `--aiwa-media-ink` on the fixed light project-thumbnail chrome regardless of theme. Decorative outline-only words are aria-hidden artwork, not reading text.

Use `--aiwa-gutter`, the section rhythm roles, `--aiwa-reading-width`, `--aiwa-card-gap` and `--aiwa-card-padding` for editorial directories and generic UI. `--type-index-hero`, `--type-index-title`, `--type-index-description`, `--type-field-label`, `--type-field-value` and `--type-control` alias the canonical scale. The target role is 44px, field height 52px and field value at least 16px; use shared border, radius, focus width and offset tokens. An underline contact field and boxed checkout/booking field are intentional geometry variants, not separate design systems.

F2's computed-style regression runs inside the existing IA browser lane and writes `test-artifacts/design-f2/report.json` plus representative screenshots. Existing site-wide theme checks and specialist tests remain authoritative. The new checks are targeted, not a WCAG conformance statement. Full manual visual comparison is still required; see docs/f2-design-system.md.
