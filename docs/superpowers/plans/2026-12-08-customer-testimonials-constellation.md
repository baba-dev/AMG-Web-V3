# Customer Testimonials "Constellation" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/testimonials`: an `ogl` constellation hero (12 nodes in four sector clusters) followed by reader-first editorial sections, and integrate the same data across the footer, menu, client directory, case studies, specialism pages and homepage.

**Architecture:** One pure data module (`src/lib/testimonials.ts`) is the source for the page and every integration. The page copies the Branding pattern (sticky 150svh hero, shared `createWebglStage`/`createSceneLoader`, `StageRuntime`, fly/static fallback, GSAP reveals in fly mode only) in a new top-level route wrapped like `/about` with `AiwaInnerHeader`. Integrations are small server components reading selectors from the data module.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 via `ScrollRuntime`, Playwright QA, Node native TS data checks (`scripts/ts-extless-loader.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-08-customer-testimonials-constellation-design.md` (model the work on `docs/superpowers/plans/2026-12-08-branding-identity-forge.md` and the merged `src/components/branding/*`).

## Global Constraints

- Static Cloudflare export; `/testimonials` is a plain static route (no dynamic params). No new dependencies.
- Fly mode only at ≥900px wide and ≥700px tall, motion allowed, WebGL available (same gates as Branding via `StageRuntime`); otherwise the SVG poster hero. All content readable without JS or WebGL.
- Attribution is company-level only: no person names, titles or roles anywhere. No stat tiles; no "170%" anywhere; figures 3,000, 105K and 35K occur only inside the MyMo and Casabella quote text. Burger Master carries no production, attendance, sponsor or logistics claim. Aqua Petrochemicals stays two separate entries (website 2023; OPES 2024 event, 22–24 April 2024, Oman Convention & Exhibition Centre, Muscat).
- Hero budget as Branding: ≤8 draw calls, ≤1,500 points, DPR ≤1.5, paused offscreen and in hidden tab, fully disposed. Every rate a named constant ≤3 Hz in `testimonialsRates`; no literal time multiplier >3 in shader source. No autoplay anywhere; carousel and featured quote change only on user action.
- Typography and tokens per `DESIGN_SYSTEM.md` and the Branding typography fix: Anton display, Space Grotesk 400 body at `--type-body-size` with `--leading-body`/`--tracking-body`, Space Grotesk 600 uppercase labels (`--type-eyebrow-size`), unnumbered descriptive kickers, no local font scale, one CTA reusing the shared contact CTA with href `/contact#enquiries`. Both themes; 320px to wide desktop; no horizontal overflow; 44px targets.
- Shared header, mega-menu, footer and navigation data stay single sources; do not recreate chrome. Existing QA scripts are updated in place, never weakened. New `*-data-check.mjs` files must be added to `.github/workflows/verify-static-export.yml` (`ci-guards-check.mjs` enforces it); new browser QA registered in `scripts/ci-browser.cjs`.
- Copy lives only in `src/lib/testimonials.ts`; owner final copy approval is still outstanding (record in docs).

## Review Focus

- Filter with no JS shows all 12; with JS, each sector button changes the visible set, `aria-pressed` is correct, and the result count is announced via a polite live region (Task 3).
- Featured quote previous/next wraps, is keyboard operable and never auto-advances, including under reduced motion (Task 3).
- Resize across 900×700 mid-scroll switches hero WebGL ↔ poster without losing the reader's place or leaking canvases/contexts (Task 2).
- Constellation framing at 390 (poster), 1366×768, 2560×1300: all 12 nodes inside the viewport at rest (Task 2).
- Every integration link target exists in the static export and no integration shows a quote for a client without a matching entry (Task 4).
- Homepage carousel: pause control, no motion under reduced motion, all short quotes reachable by keyboard (Task 5).
- Light-theme contrast of accent text over the scene (Task 2).

---

### Task 1: Data module, selectors and safety check

**Files:**
- Create: `src/lib/testimonials.ts`, `scripts/testimonials-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add the check to the pure-data list)

**Interfaces:**
- Produces from `src/lib/testimonials.ts`:
  - `type SectorId = "web" | "tech" | "marketing" | "events"`; `sectors: readonly { id: SectorId; label: string; line: string; href: string }[]` (href is the onward Work/Case-study/specialism link for the "Where this connects" section).
  - `type Testimonial = { id: string; company: string; sector: SectorId; sectorLine: string; period: string; headline: string; body: string; short: string; clientId?: string; workSlug?: string; specialisms: readonly string[]; seo: readonly string[]; event?: { dates: string; show: string; venue: string } }`.
  - `testimonials: readonly Testimonial[]` (12 entries in the spec's source order; `short` written for the 8 entries the owner supplied one for, otherwise derived by hand, ≤230 characters).
  - `selectors`: `getTestimonial(id)`, `forClient(clientId)`, `forWork(slug)`, `forSpecialism(slug)` (first match by placement order), `homepageShorts()` (all entries with a `short`).
  - `testimonialsContent: { rootId: "testimonials"; headingText: "Customer Testimonials"; kicker: string; heroHeadline: readonly [string, string]; lead: string; featuredLabel: string; closingLine: string; conceptNote: string }`.
  - `testimonialsRates: { driftHz: 0.15, linkHz: 0.2, shimmerHz: 0.5, loopHz: 0.2 }`, `flashRatesHz`, `testimonialsBudget: SceneBudget`, `testimonialsView: SceneView`, `testimonialsCameraAt(p): CameraPose` (via `makeCameraPath`), `nodeLayout: readonly { id: string; sector: SectorId; position: Vec3 }[]` and `testimonialsExtent: readonly Vec3[]` for the framing check.
- [ ] **Step 1: Write the failing check `scripts/testimonials-data-check.mjs`** (pattern: `scripts/branding-data-check.mjs`). Assertions: exactly 12 entries, ids unique, both Aqua entries present with distinct ids; no person-name or role markers (`/\b(CEO|Director|Manager|Mr|Mrs|Ms|Dr)\b/`); `170` and `%` absent everywhere; `3,000`, `105,000`, `35,000` appear only in the `mymo-express` and `casabella-oman` bodies; Burger Master body/short contain none of `/attendance|sponsor|logistics|production|tickets?/i`; OPES `event` equals the dates, show and venue above; every `short` ≤230 chars; every `clientId`/`workSlug` resolves against `clientRegistry` and `workProjects`; every sector has ≥1 entry; `testimonialsRates` values all ≤3; shader time-multiplier scan over `src/components/testimonials/scene/shaders.ts` when it exists; camera continuity and `projectToNdc` ≤0.9 for `testimonialsExtent` at five aspects including 2560/1300; `nodeLayout` has 12 nodes inside `testimonialsExtent`.
- [ ] **Step 2: Run** `node scripts/testimonials-data-check.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `src/lib/testimonials.ts`** with the owner-supplied statements rewritten for presentation (shorter headline, same claims, no additions), the signatures above, an explicit id map `Health Zone Padel`→`healthzone-oman`, `AquaPetro Chemicals`→both aqua entries, `Falcon Services & Logistics`, `Global Wealth Investments`, `Fundoo Toys`, `The Gulf Post`, `Vitamin Phones` excluded (no testimonial).
- [ ] **Step 4: Run** the check. Expected: `TESTIMONIALS_DATA_PASS`; run `node scripts/ci-guards-check.mjs` (must pass with the new workflow entry).
- [ ] **Step 5: Commit** `feat(testimonials): data, selectors and safety check`.

### Task 2: Route, constellation hero and static page shell

**Files:**
- Create: `src/app/testimonials/page.tsx` (`aiwa-site` wrapper like `/about`: `AiwaInnerHeader`, `StageRuntime`, `TestimonialsExperience`; metadata title "Customer Testimonials | Aiwa Media Group", canonical `/testimonials/`), `src/components/testimonials/{testimonials-experience.tsx,hero.tsx,hero-scene.tsx,static-poster.tsx,use-hero-progress.ts,use-reveal.ts,testimonials.css}`, `src/components/testimonials/scene/{build.ts,shaders.ts}`, `scripts/testimonials-qa.cjs` (sections 1–2)
- Modify: `scripts/ci-browser.cjs` (register `testimonials-qa.cjs`, scope `src/components/testimonials/**`, `src/lib/testimonials.ts`, `src/app/testimonials/**`)

**Interfaces:**
- Consumes: Task 1 data; `createWebglStage`, `createSceneLoader`, `useScrollRuntime`, `remapScroll`, and the Branding hero files as the structural template (`hero.tsx`, `hero-scene.tsx`, `use-hero-progress.ts`, `use-reveal.ts`).
- Produces: `TestimonialsExperience` (client; `data-widget-mode`, root id `testimonials`, heroRef with `data-scroll-anchor`, `pinReady()` when fly and Lenis up, `onFail` with `remapScroll`), `testimonialsStageConfig`.
- [ ] **Step 1: Write failing `scripts/testimonials-qa.cjs` section 1** (static tree at 390/320, light/dark, reduced motion: `#testimonials` present, h1 "Customer Testimonials", poster SVG has 12 `[data-node]` elements, no horizontal overflow, no console errors) and **section 2** (hero shell at 1440×900: header height `calc(150svh - 84px)`-style sticky behaviour matches Branding; scene canvas present; `?stagedebug` counters show ≤8 draw calls). Run `node scripts/testimonials-qa.cjs`. Expected: FAIL (route 404).
- [ ] **Step 2: Implement the scene** in `scene/build.ts`/`shaders.ts`: 1,400 points = dust plus 12 node glows, `nodeLayout` clustered by sector, link lines between nodes in a cluster drawn as a LINES mesh whose reveal follows `progress`; same three-program structure as Branding (points, stroke lines, optional halo points); all rates from uniforms.
- [ ] **Step 3: Implement hero, poster, experience shell and page**; hero text and the poster render without JS; fly gating, place-preserving fallback and `overflow-anchor: none` on the root exactly as Branding (copy the ruled behaviour, cite the Branding ledger rulings in comments).
- [ ] **Step 4: Run** sections 1–2 and `node scripts/testimonials-data-check.mjs`. Expected: both pass.
- [ ] **Step 5: Commit** `feat(testimonials): constellation hero and static page shell`.

### Task 3: Editorial sections

**Files:**
- Create: `src/components/testimonials/{featured-quote.tsx,testimonial-grid.tsx,connections.tsx}`
- Modify: `testimonials-experience.tsx`, `testimonials.css`, `scripts/testimonials-qa.cjs` (sections 3–4)

**Interfaces:**
- Consumes: Task 1 `testimonials`, `sectors`, `testimonialsContent`; Task 2 shell and `use-reveal`.
- Produces: `FeaturedQuote` (client; buttons previous/next, wraps, `aria-live="polite"` on the quote region, no timers), `TestimonialGrid` (client; sector buttons with `aria-pressed`, an "All" default, a polite live count "Showing N of 12"; cards are static `<article>` markup identical with or without JS), `Connections` (server; one Work/Case-study/specialism link row per sector from `sectors[].href`), finale CTA reusing `spec-detail__contact` href `/contact#enquiries`, `conceptNote` and the pager.
- [ ] **Step 1: Write failing QA section 3** (no JS context: 12 `article[data-testimonial]`; with JS: each sector button shows exactly its entries and sets `aria-pressed`, live text updates, "All" restores 12; featured previous/next wraps and Enter/Space operate; nothing changes over 6 s idle) and **section 4** (computed typography: card body Space Grotesk 400, labels 600 uppercase, headings Anton; both themes; 320 and 390 no overflow). Run. Expected: FAIL.
- [ ] **Step 2: Implement** the three components and wire them below the hero with reveal in fly mode only; Aqua entries show their sector line and the OPES `event` block (dates, show, venue).
- [ ] **Step 3: Run** sections 1–4. Expected: pass.
- [ ] **Step 4: Commit** `feat(testimonials): featured quote, sector filter grid and connections`.

### Task 4: Navigation and site integrations

**Files:**
- Create: `src/components/testimonials/{pull-quote.tsx}` (server; `<PullQuote testimonialId>` renders a blockquote with company attribution and a "Read all testimonials" link to `/testimonials#<id>`)
- Modify: `src/lib/footer-navigation.ts` (Customer Testimonials → `/testimonials`), `src/lib/site-navigation.ts` (About group item "Customer Testimonials", href `/testimonials`), `src/components/client-directory/client-logo.tsx` or `client-dossier.tsx` ("Read testimonial" link when `forClient(client.id)` matches), the case-study and work project pages (`src/app/work/[slug]/*`, `src/app/work/case-studies/*`: `PullQuote` via `forWork(slug)`), `src/app/specialisms/[slug]/page.tsx` or the shared specialism sections (one `PullQuote` per specialism via `forSpecialism`), `scripts/homepage-finale-smoke.cjs`, `scripts/specialisms-p2c-qa.cjs` and any QA asserting the old placeholder; `scripts/testimonials-qa.cjs` (section 5)
- Give each card in the grid `id={testimonial.id}` so `#id` links resolve (Task 3 owns the grid; add the attribute if missing).

**Interfaces:**
- Consumes: Task 1 selectors; Task 3 grid anchors.
- [ ] **Step 1: Write failing QA section 5** against the built `out/`: every `href="/testimonials..."` found on the footer, menu, client directory, case-study, work and specialism pages resolves to a built file and the fragment id exists; client cards with a match show the link and cards without do not; no integration renders a quote whose company has no entry. Update `homepage-finale-smoke.cjs` expected map for "Customer Testimonials" first (watch it fail). Run. Expected: FAIL.
- [ ] **Step 2: Implement** the links and `PullQuote`; match the existing pages' typography roles (no new roles); keep global chrome single-sourced.
- [ ] **Step 3: Build** (`npm run build`), start `node scripts/work-static-preview.cjs`, run QA section 5, `homepage-finale-smoke.cjs`, `specialisms-p2c-qa.cjs`. Expected: pass.
- [ ] **Step 4: Commit** `feat(testimonials): footer, menu, directory, case-study and specialism integrations`.

### Task 5: Homepage carousel

**Files:**
- Create: `src/components/aiwa-testimonials.tsx`, `src/components/aiwa-testimonials.css`
- Modify: `src/app/page.tsx` (insert between existing sections per the homepage structure; read `DESIGN_SYSTEM.md` homepage rules: unnumbered descriptive label "Client Voices", chapter heading role from `aiwa-home-typography.css`), `scripts/homepage-design-audit.cjs` (add the new section to the type-role audit), `scripts/testimonials-qa.cjs` (section 6)

**Interfaces:**
- Consumes: Task 1 `homepageShorts()`.
- Produces: `AiwaTestimonials` (client; slides one at a time, previous/next buttons and dot buttons, a pause/play toggle with `aria-pressed`, no autoplay in any mode, `prefers-reduced-motion` removes slide transitions, all slides remain in the DOM and keyboard reachable via the buttons, link "Read all testimonials" to `/testimonials`).
- [ ] **Step 1: Write failing QA section 6** (homepage at 1440 and 390: section present, one slide visible, next/previous and dots work by keyboard, nothing changes over 6 s idle, reduced motion: no transform transitions; typography matches `--home-copy-size` roles; no overflow). Run. Expected: FAIL.
- [ ] **Step 2: Implement** and insert; extend `homepage-design-audit.cjs`.
- [ ] **Step 3: Run** section 6, `homepage-design-audit.cjs` and the hero/theme smoke (`hero-visual-smoke.cjs`). Expected: pass; the homepage hero is visually and structurally unchanged.
- [ ] **Step 4: Commit** `feat(home): client voices carousel`.

### Task 6: Resilience, regression, docs and PR

**Files:**
- Modify: `scripts/testimonials-qa.cjs` (section 7), `docs/current-direction.md` (new "Customer Testimonials Constellation" section: route, owner decisions, company-level attribution, dropped figures, integrations, photosensitivity, tests, open items), `docs/superpowers/specs/2026-12-08-customer-testimonials-constellation-design.md` (status implemented)

- [ ] **Step 1: Write QA section 7** (fallbacks: no WebGL, context lost, chunk blocked, each landing on the poster hero with the reader's place within tolerance; theme toggle recolours; width-gate crossings; reload and `#id` hash keep position; unmount disposes canvases/contexts; `?stagedebug` shows zero live GL resources after navigating away). Run. Expected: pass or, if failing, fix the cause in the hero code, not the test.
- [ ] **Step 2: Run the full verification:** `node scripts/testimonials-data-check.mjs`, `node scripts/ci-guards-check.mjs`, `npx tsc --noEmit`, `npm run build`, route check, then with `node scripts/work-static-preview.cjs` running `node scripts/ci-browser.cjs` (log to a file; expect `CI_EXIT 0` and no "Failed suites").
- [ ] **Step 3: Review visually** both themes at 1440×900, 2560×1300, 900×700, 390 and 320 (hero, featured quote, grid, an integration pull-quote, homepage carousel); compare computed typography against the homepage with the measurement used in the Branding fix.
- [ ] **Step 4: Final whole-branch review** by a fresh reviewer (executing-plans), fix Critical/Important in one RED→GREEN pass, ledger Minors.
- [ ] **Step 5: Commit**, push, open the PR (scope, decisions, tests, visual evidence and gaps, risks), watch CI at the head.
