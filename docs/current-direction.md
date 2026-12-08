# Current direction — Aiwa V3

**Baseline: 24 November 2026**, main commit `e9ac47468305cd86710d7337a588a4fda091f6e2`. This records current product decisions and verified repository state, not a claim that every change has been deployed or visually approved. Refresh route and PR status from main when starting a new task.

## IA 2.0 route policy — 8 December 2026

Owner-approved route structure is recorded in [IA 2.0 route contract](ia2-route-contract.md) and implemented in PR #90. This supersedes historical route names below after merge. The public registry is `src/lib/public-routes.ts`; the canonical origin is `src/lib/seo.ts`. Six services live under `/services`, all individual projects under `/work/[slug]`, development collection under `/portfolio/development`, SaaS under `/products/saas`, and booking under `/contact/book`. Corporate is retired without redirect; SEO/GEO remains dormant. `/products/website` and `/shop` are reserved, not published. Do not publish new paths without meaningful content and route checks. The main domain migration and sitemap/robots are subsequent phases. Deployment is not claimed by this document.

## SEO 2.0 search publication policy

The SEO-1–10 implementation is described in [Search discovery](search-discovery.md). Build-generated sitemap index, XML children, robots.txt, llms.txt and search headers consume the published route registry. The HTML directory is `/resources/sitemap`. Production indexing is opt-in; identifiable AI training crawler blocking is the reversible default. Do not publish dormant SEO services or placeholders. Confirm owner-approved production origin and console ownership before enabling indexing or submitting URLs. The live domain migration is governed by [SEO-11 cutover gates](production-migration.md). The owner approved apex canonical, WordPress preservation, and cutover only after all gates pass. No DNS cutover is implied by code.

## Creative direction

Aiwa should feel like a bold, finished, Muscat-rooted creative agency: confident editorial typography, vivid accents, tactile artwork, cinematic but intentional motion, real client evidence and equally polished light/dark presentations. Beyond the Noise is the identity. Benchmark The Romans for editorial pacing, grid, proportion and motion quality; exceed it through Aiwa's own stories, illustration, Arabic identity and accessible interactions. Avoid generic SaaS cards, oversized competing text, stock filler and unnecessary animation.

### Design decisions

| Area | Current contract |
| --- | --- |
| Type | Anton display; Barlow Condensed 900 true italic emphasis; Space Grotesk reading/UI; Geist Mono metadata. Optional licensed Roc only where deliberately scoped, with reliable fallback. |
| Theme | Shared semantic tokens, both modes across every route, theme-aware controls and artwork. Do not hardcode a light-only section. |
| Hero | Three-stage first-view reveal (headline, expanding inline film slot, navigation), approximately 3.2 seconds, separate scroll-driven film projection. Preserve its geometry and interaction escape; reduced motion settles immediately. |
| Navigation | Six mega-menu groups (Work, About, Creatives, Campaigns, Development, Start Here), two desktop columns: links and original line-art illustration. No left filler. Submenu hierarchy smaller than primary navigation, mobile accordion, real hit targets above film. |
| Work | Editorial project directory, List default, Grid optional and explicit preferences retained. Case-study templates and relevant work connections. |
| Specialisms | Creatives, Marketing, Development, IT Support, Branding, Events in this order. Creatives is the redesigned detail and motion lab; Development is the choreographed fly-through experience at /specialisms/tech (PR #60; see the section below). Marketing, IT Support, Events and Branding have their own signature experiences (sections below); the remaining detail experiences need migration. Consumer retired. |
| About | Beyond the Noise narrative, real Aiwa content, editorial story/values/capabilities. |
| Contact | Muscat Signal hero (approved Find Us / Start Here direction), local illustrative cartography, coherent enquiry and office sections. |
| Footer | One shared ending; no redundant homepage CTA or shared office gallery. Unified legal-link typography for footer text/contact, four-column desktop rhythm, accessible responsive accordion, compact social icon strip and inline Arabic Optical Echo artwork. |
| Motion | Consistent Signal Cut / route transition language, deliberate easing, reduced motion and offscreen pause. Preserve interaction over spectacle. |
| Assets | Real Aiwa archive and original illustration. Responsive WebP and SVG preferred. Source records and rights required; no invented client work or results. |

Decision evidence: [typography #37](https://github.com/baba-dev/AMG-Web-V3/pull/37), [footer #40](https://github.com/baba-dev/AMG-Web-V3/pull/40), [six disciplines #42](https://github.com/baba-dev/AMG-Web-V3/pull/42), [Creatives #43](https://github.com/baba-dev/AMG-Web-V3/pull/43), [hero #44](https://github.com/baba-dev/AMG-Web-V3/pull/44), [Contact #45](https://github.com/baba-dev/AMG-Web-V3/pull/45), [mega menu #46](https://github.com/baba-dev/AMG-Web-V3/pull/46) and [#47](https://github.com/baba-dev/AMG-Web-V3/pull/47).

## What is on main

The verified baseline App Router tree has `/`, `/about`, `/contact`, `/work`, `/work/[slug]`, `/specialisms`, `/specialisms/[slug]`, `/privacy`, `/terms`, and not-found handling. Check static params/content registries for actual slugs. Old service routes may remain for compatibility; their presence does not mean their redesign is complete.

The current mega-menu uses `src/lib/site-navigation.ts`; some destinations deliberately point to the legacy site, legacy service routes, contact anchors or mailto. Footer placeholders are in `src/lib/footer-navigation.ts`. Do not silently imply unfinished destinations are complete.

The client logo library is merged ([#48](https://github.com/baba-dev/AMG-Web-V3/pull/48)): main contains 58 WebP files (29 client marks at each of 300 and 600 px). This verifies file presence, not decoding, rights, final image quality or a shipped directory UI.

## Execution priorities

This is a directional backlog, not permission to invent scope or mark work done. Inspect open PRs before claiming or starting a slice.

| Priority | Outcome | Completion gate |
| --- | --- | --- |
| P0 | Client Directory | Original, visually distinctive directory using approved paired assets, searchable/browsable where useful, theme-safe white logo panels and verified client metadata; link from Work mega-menu only after the static route exists. |
| P1 | Case Studies hub | Curate verified legacy case-study data and real work, connect to existing project pages, replace legacy menu link when destination is ready. No fabricated metrics or client relationships. |
| P1 | Team & Culture / Join Us | Confirm prior PR status; team routes absent from baseline main. Use owner-approved staff names, roles and role icons rather than portraits; verify copy, careers CTA and navigation. |
| P1 | Remaining five Specialisms | Migrate to the six-discipline taxonomy with original service content/artwork, relevant work and controlled legacy compatibility. Update routes, nav and export assertions together. |
| P2 | Offices and supporting pages | Dedicated office experience, useful resources, brochure/downloads and remaining planned destinations once content is verified. |
| P2 | Media and launch readiness | Audit missing authentic media, responsive images, accessibility, metadata, internal links, performance, legal content and end-to-end theme/motion. |

Client Directory and team/case-study requirements must be grounded in confirmed content; unknown work categories, employment details, dates, endorsements and outcomes should be omitted or held for review, not inferred from a logo. No empty placeholder route solely to tick a roadmap box.

## Subsequent implementation

Main at `777a26ab3480b3667d46f473f02d737ad012e612` includes the Client Directory at `/work/clients`. The Proof in Motion showcase PR adds `/work/case-studies`, links it from Work and enriches existing project detail pages. See [showcase evidence and acceptance](case-study-showcase.md); merge and deployment status must be verified separately. BEST remains a featured brand, not a results-backed case study.

## Updating this file

Change this document when the owner approves a new durable direction or a merge changes the verified route/asset/workflow state. Include the PR link or source, distinguish approved plans from merged implementation, and leave historical release notes intact.

## Approved technology portfolio direction

The Systems Showcase is the approved design for the technology portfolio. PR #55 supplied 18 public-facing desktop/mobile screenshot pairs. The implementation branch corrects misplaced Creators images and restores the inventory, adds /work/technology and 18 static detail routes, and integrates the Work and Development menus. Creators is the flagship. Publication scope is owner-supplied captures and conservative experience descriptions; private POS images remain excluded. The technology ecosystem and cloud certification copy is owner-supplied and does not assert a formal vendor partnership or specific credential title. Dedicated service pages remain follow-up work. Do not treat this implementation as merged or deployed until verified.

## Development division P2

- Canonical service landing: `/specialisms/tech`; preserve the existing public URL rather than introduce a competing overview. The separate `/work/technology` portfolio stays the evidence-led gallery.
- Six service pillars: Web & App Development, SaaS & Business Software, Cloud & DevOps, Professional & Dedicated Email Hosting, AI & Business Automation, IoT & Connected Hardware.
- Owner-described industrial hardware work includes flow sensors, AI-enabled multi-site central surveillance command centres, automated lighting and power tracking. We sell the centralized intelligence system rather than individual cameras. Illustrations are conceptual diagrams, not client deployment media. Detailed five-piece motion artwork series deferred by owner.
- Relationships: Cloudflare, Oracle, BytePlus, Gallabox. Team certification platforms: AWS, Google Cloud, Oracle. No partner tier, credential name, numerical claim or unapproved badge.
- P2 connects completed Development from homepage, service directory and mega menu; individual service anchors open native disclosures. Dedicated commercial service pages remain later slices.

## Development page rebuild (PR #60)

`/specialisms/tech` was rebuilt as a one-off choreographed page; its design is `docs/superpowers/specs/2026-11-26-tech-page-design.md` and its plan `docs/superpowers/plans/2026-11-26-tech-page-flythrough.md`. This section records the durable decisions, not the visual detail.

- **Structure:** hero with a PCB signal graphic; a pinned 3D fly-through of the 18 technology screens with six service stations and a project popup; six 50/50 service scenes; Industrial IoT as a pinned horizontal strip; managed technology, ecosystem (vendor logos), FAQ and finale. Below 900px wide, below 800px tall for the IoT strip, with reduced motion or without JavaScript, the wall becomes a gallery and the IoT strip a swipe row with identical content.
- **Dependencies (owner-approved for this page):** `gsap` (ScrollTrigger), `lenis`, `ogl`, all pinned exactly; `pngjs` dev-only for the calligraphy tracer. Flight code loads only in the fly mode; Lenis is scoped to this route and a watchdog revives it if it is ever left paused.
- **Asset contracts:** Thuluth calligraphy sources live in `public/media/calligraphy/source/` and are traced by `node scripts/calligraphy-build.mjs` into `public/media/calligraphy/svg/` and `src/lib/calligraphy-data.ts` (checked by `scripts/calligraphy-check.mjs`; rights in `SOURCES.md`). Black artwork is greyed in dark mode. Development images and vendor logos live in `public/media/development/` with rights in its `SOURCES.md`.
- **Tests:** `scripts/tech-flight-qa.cjs` (registered in `scripts/ci-browser.cjs`, runnable per section with `TECH_QA_ONLY=<n>`) plus the pure check `scripts/tech-flight-data-check.mjs`. The older Specialisms and theme suites were updated in place.
- **Open items at merge:** live screen-recording loops on wall tiles (plan Task 10) are not built and need owner recordings; the four IoT card hooks and rewritten descriptions need owner copy approval; vendor logos (sourced from vendor sites and Wikimedia Commons) need a brand-guideline check before launch; a stuck-scroll report near the IoT section could not be reproduced (see the PR) and needs the owner's browser, input device and steps. Merge and deployment status must be verified separately.

## Specialism widget kit and Marketing

Design: `docs/superpowers/specs/2026-12-02-specialism-widget-kit-marketing-design.md`; plan: `docs/superpowers/plans/2026-12-02-specialism-widget-kit-marketing.md`. Owner approved the design on 2 Dec 2026 (design and plan merged in #69; the implementation is a separate PR). Merge and deployment status must be verified separately.

- **Direction:** every specialism gets one signature scroll-driven widget in the spirit of Eighteen Screens (owner interaction vocabulary: scroll-triggered, expanding sections, parallax, exploded/dissected views). Built from a shared kit, not bespoke per page.
- **Kit (`src/components/widget-kit/`, `src/lib/widget-kit.ts`):** `ScrollRuntime` (Lenis + ScrollTrigger lifecycle and mode), `PinnedStage` (one pin; writes `--stage-p`, `data-phase`, `data-active-layer` to the DOM so scrolling causes no React renders), `ExplodedLayers`, `ParallaxStack`, `ExpandingPanels` (native `<details>` accordion, or the stage rail). A new widget is a config plus art.
- **Dependencies:** owner approved extending `gsap` and `lenis` (already pinned exactly) beyond `/specialisms/tech` to routes that use the kit. No new dependencies. The tech page keeps its own runtime.
- **Mode:** "fly" only at ≥900px wide AND ≥700px tall with motion allowed; SSR, narrow, short, reduced-motion and no-JS get the same content as native expanding sections. Heavy code loads only in fly mode; a watchdog revives a paused Lenis.
- **Marketing:** `/specialisms/marketing` (index 8, cloned from Social content; Social stays live with its canonical pointing to Marketing). Campaign Anatomy dissects the Casabella campaign into its five documented disciplines. Reported figures (105K total reach, 35K organic) always carry the provenance label "Historical figure reported in Aiwa's published case study" and are never presented as current results. Layer copy is service-capability wording only.
- **Scroll position:** static and pinned layouts differ in height by thousands of pixels, so `ScrollRuntime` re-anchors the reader to the widget's section (`[data-scroll-anchor]`, pure `remapScroll`) on every mode change, scrolls to a URL hash once the pin exists, and restores the position across a reload itself (the browser restores against the short layout and clamps). Lenis is deliberately not used for these jumps: it clamps to the page height it last measured.
- **Reported figures** sit just below the pinned stage in both modes (one copy, no duplicate content), not counting up inside the stage's reassemble phase.
- **Type and contrast:** headings, rail labels and figures use the canonical `--type-display-*` roles; inactive rail items are dimmed with token colours (not opacity) to keep kicker text at 4.5:1; the pale accent is darkened for text in the light theme; the 3D scene is clipped to its own cell so planes never draw over the heading on 1366×768 and 900×700 screens.
- **Tests:** `scripts/widget-kit-data-check.mjs` (pure; uses the test-only `scripts/ts-extless-loader.mjs`) and `scripts/marketing-widget-qa.cjs` (registered in `scripts/ci-browser.cjs`; `MARKETING_QA_ONLY=<n>` runs one section; `?widgetdebug` exposes `window.__widgetDebug`). `specialisms-p2c-qa.cjs` and the workflow route check cover the new route.
- **Ambient motion:** the hero scene drifts at ≤0.5 Hz while on screen (paused offscreen/hidden) and has no pause control; ruled exempt as slow background motion with a static resting state, same as Events and IT Support. Revisit if the owner wants a shared pause control.
- **Open items:** owner approval of the five layer descriptions and of showing the Casabella archive image; the mega-menu "Advertising" link still points to `/specialisms/social`; the other specialisms (Branding, IT Support, Events, plus a Creatives add-on) still need their widgets and detail experiences.

## IT Support Control Room

Design: `docs/superpowers/specs/2026-12-03-it-support-control-room-design.md`; plan: `docs/superpowers/plans/2026-12-03-it-support-control-room.md`. Owner approved the design on 3 Dec 2026. Merge and deployment status must be verified separately.

- **Route:** `/specialisms/it-support` (index 9), a bespoke page like Development. The directory and homepage IT Support links point to it. It is built on the widget kit (`ScrollRuntime`, `PinnedStage`, `useStage`, scroll anchoring); `PinnedStage` gained an optional `onProgress`. Its page, scene lifecycle and QA now run on the shared **pillar-stage** modules (see "Events Venue of Light" below).
- **Owner-confirmed pillars** (3 Dec 2026, all from the approved Development scope): Cloud & hosting care, Business email, Application care, Systems review, Connected monitoring. **Not offered, and must not appear:** helpdesk or device support, office networks or cabling, response-time or uptime promises or 24/7 cover, named certifications or partner tiers. No numbers, metrics, client deployments or security-badge imagery. Pillar hooks and the closing line are proposals awaiting owner copy approval.
- **Experience:** a pinned (800vh) WebGL "Control Room" built with `ogl` (already pinned for the tech page; the owner said "3js" and `ogl` was chosen instead of adding three.js): a particle field assembles into a network, and the camera flies through one cluster per pillar (batched quads, nine draw calls in total, DPR capped at 1.5). Pure data and camera math live in `src/lib/it-support.ts`; the scene is under `src/components/it-support/scene/`.
- **Runtime:** `ScrollRuntime` takes `requireWebgl`, so a browser without WebGL never enters fly mode (no pin or scroll takeover, native scroll restoration); a scene failure mid-session or a failed scene chunk calls `release()` and falls back to the static layout.
- **Fallback:** below 900×700, with reduced motion, no JavaScript, no WebGL or a lost context, the page shows the same five pillars as a static layout with an original SVG poster. A lost context is not restored in-session.
- **Tests:** `scripts/it-support-data-check.mjs` (pure) and `scripts/it-support-qa.cjs` (registered in `scripts/ci-browser.cjs`; `IT_QA_ONLY=<n>` runs one section; `?stagedebug` exposes `window.__stageDebug`). Headless Chromium uses software GL, so frame rate is deliberately not asserted.
- **Ambient motion:** the hero scene drifts at ≤0.5 Hz while on screen (paused offscreen/hidden) and has no pause control; ruled exempt as slow background motion with a static resting state, same as Events and IT Support. Revisit if the owner wants a shared pause control.
- **Open items:** owner approval of the pillar hooks and closing line; no WebGL on phones or short screens (a lighter mobile scene is a possible later slice); no real-device performance measurement yet; Branding and Events pages still to build.

## Events Venue of Light

Design: `docs/superpowers/specs/2026-12-03-events-venue-of-light-design.md`; plan: `docs/superpowers/plans/2026-12-03-events-venue-of-light.md`. Owner approved the design on 3 Dec 2026. Merge and deployment status must be verified separately.

- **Shared pillar-stage modules:** the page-independent parts of IT Support were extracted, and both pages now run on them: `src/lib/pillar-stage.ts` (camera path, projection, pillar index), `src/components/pillar-stage/` (`webgl-stage.ts` renderer lifecycle, `scene-kit.ts`, `scene-colors.ts`, `stage-shaders.ts`, and the React tree `pillar-experience.tsx`, overlays, rail, scene loader, runtime, `pillar-stage.css` with the `ps-` classes) and `scripts/lib/` (`stage-qa-helpers.cjs`, `pillar-stage-suite.cjs`: the parameterised QA suite). A new pillar page is content data, SVG art, a scene (`StageConfig.build`), and a QA config. The debug hook is `window.__stageDebug` (enabled by `?stagedebug`).
- **Route:** `/specialisms/events` (index 10), bespoke like IT Support. Directory, homepage and the footer "Events Orchestration" links point to it; the legacy `/specialisms/sports` canonical now points to Events (as Social does for Marketing).
- **Owner-confirmed pillars** (3 Dec 2026, from Aiwa's published event offering and its documented event coverage): Event planning, Branded experiences, Esports events, Event-day production, Coverage and content. **Not offered, and must not appear:** ticketing, venue booking, catering, audio-visual hire, staffing, sponsorship sales, attendance or event-count claims. No numbers, scores, logos, game IP, named clients or events, or real-event media. Pillar hooks, the hero and the closing line are proposals awaiting owner copy approval.
- **Experience:** a pinned (800vh) `ogl` scene, a venue made of light: a run-of-show ribbon through five zones, a crowd that assembles and ripples at 2 Hz (time-based; no sound), a hero spotlight, and five motifs (self-drawing blueprint, branded arch corridor, esports arena, truss rig with sweeping beams and a chasing cue row, viewfinders with aperture rings and a film strip). Eleven draw calls per frame, 280 quads in total, DPR capped at 1.5.
- **Photosensitivity guard:** every blink, pulse and sweep rate is a named constant in `eventRates` (each at most 3 Hz, mostly well under 1 Hz) fed to the shaders as uniforms; `scripts/events-data-check.mjs` also scans the shader source and fails if any literal time multiplier exceeds 3.
- **Fallback:** the same as IT Support (static layout under 900×700, with reduced motion, no JavaScript, no WebGL, a failed scene chunk or a lost context).
- **Tests:** `scripts/events-data-check.mjs` and `scripts/events-qa.cjs` (registered in `scripts/ci-browser.cjs`; `EVENTS_QA_ONLY=<n>` runs one section).
- **Ambient motion:** the hero scene drifts at ≤0.5 Hz while on screen (paused offscreen/hidden) and has no pause control; ruled exempt as slow background motion with a static resting state, same as Events and IT Support. Revisit if the owner wants a shared pause control.
- **Open items:** owner approval of the Events copy; no WebGL on phones or short screens; no real-device performance measurement; inactive zones share the stage's 0.3 baseline brightness, so neighbouring zones show faintly behind the active one; Branding is the remaining specialism page.

## Branding Identity Forge

Design: `docs/superpowers/specs/2026-12-08-branding-identity-forge-design.md`; plan: `docs/superpowers/plans/2026-12-08-branding-identity-forge.md`. Owner approved the design on 8 Dec 2026. Merge and deployment status must be verified separately.

- **Route:** `/specialisms/branding` (index 11), bespoke like Events. Directory, homepage and the footer "Digital Branding" link and the mega-menu "Brand & Identity" entry point to it; the legacy `/specialisms/global` canonical now points to Branding.
- **Media rule (owner decision, 8 Dec 2026):** only the Casabella and MYMO archive artwork (`public/media/archive/`, labelled as material from Aiwa's former website, never as new deliverables) plus original motion graphics. No brand films, team photography, results, awards, extra clients or logos. Deliverables are the documented ones: Casabella (logo design, brand identity, theme design, business cards) and MYMO (brand guidelines, digital marketing, advertising management, signage and print). Hero, section titles, closing line and concept note are proposals awaiting owner copy approval.
- **Hero:** an `ogl` scene on the shared `createWebglStage` lifecycle (no clusters): 1,400 points scatter, pull into an original mark (a ring cut by a diagonal) and spread into a 3×3 identity grid as the reader scrolls. The hero is 150svh tall with a native CSS `position: sticky` inner (not a GSAP pin or scroll hijack); progress comes from the sticky travel. Three draw calls, DPR capped at 1.5, paused offscreen and in hidden tabs. Fly mode only at ≥900×700 with motion and WebGL; otherwise an original SVG poster.
- **Reader sections (all modes):** the idea (animated identity-system parts), Casabella and MYMO story blocks (archive image with no overlaid markers, deliverables as toggle buttons that highlight their row; MYMO adds a channel diagram), a three-step process strip with looping SVG graphics and a pause control, then one contact CTA and the pager. GSAP reveals run in fly mode only; everywhere else the resting state is fully visible. Loops use one five-second period and never run under reduced motion.
- **Scroll anchoring:** `data-scroll-anchor` sits on the hero (the only part whose height changes between layouts), the hero calls `pinReady()` once Lenis is up, and `.spec-detail--branding` sets `overflow-anchor: none` so the browser does not correct the reader's place a second time.
- **Photosensitivity guard:** every rate is a named constant in `brandingRates` (each at most 3 Hz) fed to the shaders as uniforms; `scripts/branding-data-check.mjs` also scans the shader source for time multipliers above 3.
- **Tests:** `scripts/branding-data-check.mjs` (run in CI before the build) and `scripts/branding-qa.cjs` (registered in `scripts/ci-browser.cjs`; `BRANDING_QA_ONLY=<n>` runs one section).
- **Ambient motion:** the hero scene drifts at ≤0.5 Hz while on screen (paused offscreen/hidden) and has no pause control; ruled exempt as slow background motion with a static resting state, same as Events and IT Support. Revisit if the owner wants a shared pause control.
- **Open items:** owner approval of the Branding copy; no WebGL on phones or short screens; no real-device performance measurement; the hero adds 50svh of scroll before the content starts.

## Customer Testimonials Constellation

Design: `docs/superpowers/specs/2026-12-08-customer-testimonials-constellation-design.md`; plan: `docs/superpowers/plans/2026-12-08-customer-testimonials-constellation.md`. Owner approved the approach and the title on 8 Dec 2026. Merge and deployment status must be read from GitHub, not from this file.

- **Route:** `/testimonials` (top-level, not a specialism). The footer "Customer Testimonials" link and a mega-menu About entry point to it.
- **Pull-quotes:** only on pages without owner rules against results or named clients/events: Development, Creatives and Corporate. Branding, Marketing, Social and Events get none (ruled, 8 Dec 2026).
- **Content (owner decisions, 8 Dec 2026):** twelve statements supplied by the owner and rewritten for presentation, all attributed to the company only (no person names or roles). No stat tiles and no traffic-growth figure; the 3,000 downloads (MyMo) and 105,000 / 35,000 reach (Casabella) appear only inside those two quotes. Burger Master carries no production, attendance, sponsor or logistics claims. The two Aqua Petrochemicals entries (website 2023, OPES 2024 event) stay separate. `src/lib/testimonials.ts` is the single source for the page and every integration; copy approval from the owner is still outstanding.
- **Hero:** an `ogl` constellation on the shared `createWebglStage` lifecycle (twelve nodes in four sector clusters, dust, cluster links and faint bridges that draw as the reader scrolls); same fly/static gates, sticky 150svh hero and place-preserving fallback as Branding.
- **Reader sections (all modes):** featured statement (previous/next only, never auto-advances), all twelve statements with a sector filter (every card is in the markup, so no JS shows all), per-sector onward links, one contact CTA.
- **Integrations:** client directory dossier link "Read testimonial" (for clients with a match), a pull-quote on `/work/[slug]` case-study pages and on specialism pages (from `forWork` / `forSpecialism`), and a homepage "Client Voices" carousel built on the shared homepage type roles (no autoplay, so no pause control). Ace Pack, Global Phone Technology and Burger Master have no directory entry yet, so they get no directory link.
- **Ambient motion:** the hero scene drifts at 0.5 Hz or less (each rate is a named constant in `testimonialsRates`, at most 3 Hz) and has no pause control, ruled exempt as with Events, IT Support and Branding.
- **Tests:** `scripts/testimonials-data-check.mjs` (run in CI before the build) and `scripts/testimonials-qa.cjs` (registered in `scripts/ci-browser.cjs`; `TESTIMONIALS_QA_ONLY=<n>` runs one section).
- **Open items:** owner copy approval; no WebGL on phones or short screens; no real-device performance measurement; Ace Pack, Global Phone and Burger Master directory entries and logos.

## Book a Meeting (`/contact/book`)

- Static page, a five-step motion-led flow (Agent, Day, Time, Details, Review) with a live "booking pass" card. Design: `docs/superpowers/specs/2026-12-08-book-a-meeting-design.md`.
- Agents (owner supplied): Mehmoud, Sales Executive (default, mehmoud@aiwamediagroup.com) and Imaad, Project Manager (imaad@aiwamediagroup.com). Availability: Sunday to Thursday, 09:00 to 17:00 Muscat time (UTC+4), 30-minute slots, the next five working days, 60-minute lead time. No conflict checking, no public-holiday calendar; the agent confirms, and the copy says "request" and "draft ready", never "booked" or "confirmed".
- Logic is pure and CI-checked in `src/lib/booking.ts` (`scripts/booking-data-check.mjs`, fake-clock cases). Dates are computed in the browser at runtime, so the static build never bakes in a date.
- **Sending is a swap point:** `src/lib/booking-send.ts` exposes `BookingSender` and `bookingSender`. Today it is `mailtoSender`, which opens the visitor's own mail app with the draft addressed to the agent; nothing is transmitted by the site. The later email feature supplies another `BookingSender` (and the Privacy Notes "Booking a meeting" paragraph must then be updated). The contact forms can reuse the same step and field components.
- Personal details are never stored; only agent, day and time live in `sessionStorage`.
- Integrations: menu "Start here" item, footer "Get Started", a secondary link on the contact page, a Privacy Notes paragraph (`/legal/privacy`). `scripts/booking-qa.cjs` covers the flow, validation, drafts, injection, motion, reduced motion, GSAP-failure and integrations.
- **Open items:** owner copy approval; the 60-minute lead time and fixed 30-minute length are defaults; holidays, an `.ics` file and real email sending are later slices; no real-phone or real-mail-client check yet.

## Downloadables (`/downloads`)

- Static page listing every owner-supplied PDF in `public/downloads/brochures/` (Aiwa Creators brochure, MenuMinute brochure and user guide, BabaBuilds ERP sales brochure) with a cover, kind, page count, size, languages, "Download PDF" / "Read online" and a link to the product. Footer "Downloadables" and an About-menu item point here.
- `src/lib/downloads.ts` is the single source; names, sizes and product links come from `src/lib/saas-products.ts`, so the SaaS page and this page cannot drift. A new PDF needs a `saasProducts` doc entry, a `downloads.ts` entry and a cover WebP (page 1 of the PDF, 720px wide) in `public/media/downloads/covers/`.
- `scripts/downloads-data-check.mjs` (CI pure checks) verifies files, size labels, covers and that the two pages list the same documents; `scripts/downloads-qa.cjs` covers layout, themes, 320px+, links and focus.
- The footer's "Service Brochure" link is still a placeholder: no service brochure PDF has been supplied.

## Shop (`/shop`, Paymob, OMR)

Owner decision (December 2026): sell Aiwa services, professional email accounts and credits for Aiwa tools online, paid through Paymob in Omani rials. Design: `docs/superpowers/specs/2026-12-08-shop-design.md`; plan: `docs/superpowers/plans/2026-12-08-shop-paymob.md`; setup and launch checklist: [shop-setup.md](shop-setup.md); verified and unverified Paymob facts: [shop-paymob-notes.md](shop-paymob-notes.md). The shop is dark until launch: `src/lib/shop/launch.ts` (`shopLaunched`) gates the menu/footer links and `/shop` indexing, and `SHOP_ENABLED=true` gates checkout (setup doc, section 7).

- **Scope:** payment capture and order booking only. No user accounts, admin panel, inventory or automatic fulfilment; the team does the work manually. Each paid order emails a work order to the Aiwa order address and a receipt to the client.
- **Architecture exception:** the site stays a static export. Cloudflare Pages Functions in `functions/` (`/api/checkout`, `/api/paymob-webhook`, `/api/order-status`) plus D1 (`migrations/0001_orders.sql`) provide the server side, within free tiers. This is the only permitted server-side code.
- **Catalog:** `src/lib/shop/catalog.ts`, shared by UI and API; prices are integer baisa and always computed server-side. The seeded items and prices are PLACEHOLDERs until the owner supplies the real catalog.
- **Email:** one `sendMail()` seam (`functions/_lib/mail.ts`); the owner's SMTP implementation replaces its body. Until then it throws unless `MAIL_STUB=log`.
- **Open before launch:** sandbox verification of the Paymob Oman base URL, OMR minor-unit factor, checkout URL shape and callback HMAC delivery; real catalog and refund wording; SMTP; D1 binding and secrets in the Pages dashboard. Merge and deployment status must be verified separately.

## Development portfolio hero (`/portfolio/development`)

- The hero sits over an ogl "circuit field" (`src/components/technology/hero-field.tsx`, lazy-loaded by `hero-field-loader.tsx`): orthogonal traces and pads with travelling signal pulses and a pointer glow. Original shader art, ink colour read from the page token in both themes, no new dependency.
- Fallback: a server-rendered CSS dot lattice (`.tech-hero__field`) stays until the first WebGL frame draws and remains when WebGL is unavailable or the context is lost. Reduced motion draws one still frame. The loop pauses offscreen and when the tab is hidden.
- The right-hand copy sits on a soft paper halo for legibility. `scripts/technology-portfolio-qa.cjs` covers the mounted field, the no-WebGL fallback, reduced motion and headline legibility.
- Open items: no real-device GPU measurement; the shared header is unchanged by design (global chrome is a single source of truth).
