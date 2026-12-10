# Campaigns Portfolio ("The Campaign Reel") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/portfolio/campaigns`: an ogl hero and a pinned horizontal reel of four programs (Marketing, Digital advertising, Brand & identity, Events) that sends visitors to book a consultation.

**Architecture:** A server page renders the complete static content (hero poster, four panels as a swipe row, finale). A client island upgrades it: an ogl scene behind hero and reel (own small lifecycle, same rules as `createWebglStage`), and, only at `WIDGET_WIDE_QUERY` with motion allowed, a GSAP ScrollTrigger pin that maps vertical scroll to horizontal travel. Everything else is the fallback, so no state is JS-only.

**Tech Stack:** Next.js static export, TypeScript, `ogl`, `gsap` + `ScrollTrigger` (all already pinned), scoped CSS using tokens from `src/styles/typography.css` and `src/components/aiwa-polish.css`, Playwright QA scripts.

**Spec:** `docs/superpowers/specs/2026-12-09-portfolio-campaigns-design.md` (approved). Pattern to copy: the Creatives route on this branch's base (`src/components/creatives-portfolio/`, `scripts/creatives-portfolio-*.{mjs,cjs}`).

## Global Constraints

- Static export only; no server code, no new dependencies (`gsap`, `lenis`, `ogl` already pinned). Read the relevant guide in `node_modules/next/dist/docs/` before writing the page (AGENTS.md).
- Order of panels: `marketing`, `digital-advertising`, `brand-identity`, `events`. Marketing is first, about twice the width of the others, and the only panel with its own booking CTA.
- Booking CTA = the existing pattern, target `/contact/book`, in exactly three places: hero, end of Marketing panel, finale. No new CTA style, no second global CTA.
- Link targets: Marketing `/services/marketing`; Digital advertising `/services/marketing` (anchor only if a stable one exists in `src/app/services/[slug]`); Brand & identity `/services/branding`; Events `/services/events`; secondary `/work`, `/work/case-studies`.
- Lane colours (artwork only): Marketing `#f59abb`, Brand `#cb9e6c`, Events `#c3eb6a`, Digital advertising a derived tone (builder's choice, document it in the data module). Page chrome uses tokens only.
- Media: original labelled placeholder SVGs only (`public/media/campaigns-portfolio/placeholder-<id>.svg`, 1200x800, `&` escaped as `&amp;`). No archive or client media.
- Copy (owner ruling): plain, human, friendly; short everyday sentences saying what the program is and what the visitor gets. No filler, no declarations or meta-statements about the page or studio principles, no invented clients, results, awards, metrics or people. The data check enforces a banned-phrase list.
- WebGL: try/catch renderer, DPR at most 1.5, IntersectionObserver and `document.visibilityState` pause, full disposal, handle `webglcontextlost` and chunk-load failure by falling back to the SVG poster.
- Reel pins only when `WIDGET_WIDE_QUERY` and `WIDGET_MOTION_QUERY` match. Otherwise a scroll-snap swipe row. Never trap scroll or keyboard.
- Both themes (`.light` on `<html>`), 320px to wide desktop, no horizontal page overflow, visible focus, touch targets at least 44px.
- Shared header, footer, mega-menu untouched. Loops longer than 5s need a pause control and must pause offscreen.

## Review Focus

1. Visitor resizes across the 900x700 threshold or toggles reduced motion mid-session: pins are created or killed cleanly, no duplicate triggers, no stuck transforms. (Task 4)
2. WebGL unavailable, context lost, or the ogl chunk fails to load: poster hero shows, reel and CTAs still work, no console errors. (Task 3)
3. Browser back/forward and client-side navigation away and back: scene disposed once, canvas count returns to 1, no leaked ScrollTriggers. (Tasks 3, 4)
4. Keyboard user tabbing through the pinned reel: focus moves to the panel's link and the reel scrolls it into view; Escape-free, no trap; jump buttons work with Enter/Space. (Task 4)
5. Hidden tab or offscreen hero: render loop stops (frame counter flat). (Task 3)

---

### Task 1: Content module, placeholders and data check

**Files:**
- Create: `src/lib/campaigns-portfolio.ts`, `public/media/campaigns-portfolio/placeholder-{marketing,digital-advertising,brand-identity,events}.svg`, `scripts/campaigns-portfolio-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add the check to the "Pure safety checks" list, beside the creatives one)

**Interfaces:**
- Produces: `type ProgramId = "marketing" | "digital-advertising" | "brand-identity" | "events"`; `type CampaignProgram = { id: ProgramId; number: string; label: string; headline: string; body: readonly [string, string]; href: string; linkLabel: string; lane: string; media: { src: string; alt: string; width: 1200; height: 800 }; hasBookingCta: boolean }`; `export const campaignsPortfolio: { hero: {...}; programs: readonly CampaignProgram[]; finale: {...}; bookHref: "/contact/book"; secondaryLinks: readonly { label: string; href: string }[]; placeholderNote: string }`.
- Scripts import the TS module through `scripts/ts-extless-loader.mjs`, as `creatives-portfolio-data-check.mjs` does.

- [ ] **Step 1: Write the failing data check.** Assertions: four programs in the exact order above; only `marketing` has `hasBookingCta`; hrefs match the constraints table and each exists in the public route registry; every `media.src` file exists, is 1200x800 and parses as XML (catches bare `&`); `body` has exactly two sentences each at most 160 characters; no copy string matches the banned list (`/\b(we don't|we do not|not a|never claim|no claims|world-class|cutting-edge|best-in-class|seamless|unlock|elevate|leverage|synerg|holistic|game-changing|in today's|at the end of the day)\b/i`, extend as needed); `placeholderNote` is one short sentence; no digits-with-% or currency in copy (no invented metrics).
- [ ] **Step 2: Run it** — `node --loader ./scripts/ts-extless-loader.mjs scripts/campaigns-portfolio-data-check.mjs` (use the same invocation the creatives check uses). Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the module and four placeholder SVGs (original abstract art in each lane colour with a small "PLACEHOLDER / <PROGRAM>" label). Draft copy from `specialisms.ts` capability only, in plain voice, e.g. Marketing: what it covers, what the client gets; then flag all copy as proposed for owner approval in the PR.
- [ ] **Step 4: Run the check.** Expected: `campaigns-portfolio data check passed`.
- [ ] **Step 5: Commit** `feat(campaigns): content module, placeholders and data check`.

### Task 2: Route, static page and wiring (complete without JavaScript)

**Files:**
- Create: `src/app/portfolio/campaigns/page.tsx`, `src/components/campaigns-portfolio/{campaigns-story.tsx,hero-poster.tsx,program-panel.tsx,campaigns-portfolio.css}`
- Modify: `src/lib/routes.ts` (widen `portfolioPath` to include `"campaigns"`), `src/lib/public-routes.ts`, `src/lib/search-catalog.ts`, `src/app/portfolio/page.tsx`, `docs/ia2-route-contract.md`, `scripts/ia-route-data-check.mjs` (if it enumerates routes)

**Interfaces:**
- Consumes: `campaignsPortfolio` (Task 1).
- Produces: `<CampaignsStory />` (client island wrapper, initially renders static markup), CSS hooks `.cr-hero`, `.cr-reel`, `.cr-track`, `.cr-panel[data-program]`, `.cr-finale`, `data-reel-mode="row" | "pinned"`, and `[data-cr-canvas-host]` inside the hero.

- [ ] **Step 1: Failing test.** Extend `scripts/ia-route-qa.cjs`/route checks to expect `/portfolio/campaigns` in the static tree, the `/portfolio` directory, search results and the route contract. Run them; expected FAIL.
- [ ] **Step 2: Implement** the page like `src/app/portfolio/creatives/page.tsx`: `pageMetadata("/portfolio/campaigns", {...})` (required for the default social image), `CollectionPage` + `BreadcrumbList` JSON-LD, `AiwaInnerHeader`, `<CampaignsStory />`. Markup: hero (kicker `PORTFOLIO / CAMPAIGNS`, headline, one line, booking CTA, SVG poster), `<ol>` reel of four panels (placeholder image, label, headline, two sentences, program link; booking CTA in Marketing only), finale (CTA + secondary links). CSS: reel is a scroll-snap horizontal row by default; stacked below 640px. Use canonical typography roles and `--aiwa-*` tokens; lane colours only on artwork and thin accents.
- [ ] **Step 3: Run** route, SEO and export checks (`ia-route-qa`, `seo-qa`, `npm run build` with the CI env vars from `AGENTS.md` notes). Expected: PASS; page is readable with JS disabled.
- [ ] **Step 4: Commit** `feat(campaigns): static route with poster hero and swipe-row reel`.

### Task 3: ogl scene (hero field, beam, lanes)

**Files:**
- Create: `src/components/campaigns-portfolio/scene/{create-campaign-stage.ts,shaders.ts}`, `src/components/campaigns-portfolio/hero-scene.tsx`
- Modify: `campaigns-story.tsx` (lazy-load the scene), `campaigns-portfolio.css`

**Interfaces:**
- Produces: `createCampaignStage(host: HTMLElement, colors: { ink: Rgb; paper: Rgb; lanes: readonly Rgb[] }, progress: { current: number; active: number }): { setColors(c): void; dispose(): void; readonly frames: number } | null` (null when WebGL is unavailable). `progress.current` 0..1 drives audience points to beam to four lanes; `progress.active` (0..3) brightens one lane. Reuse `readSceneColors` and the `SceneProps` loader pattern from `src/components/pillar-stage/` if they fit; otherwise write the small lifecycle here, following `createWebglStage` rules.
- Test hook: `window.__crDebug` only with `?crdebug` (frames, canvases, glErrors).

- [ ] **Step 1: Failing tests** in `scripts/campaigns-portfolio-qa.cjs` (create the file with section 1): hero canvas exists, is non-blank (read pixels), `frames` increases while hero visible, stays flat when scrolled offscreen and in a hidden tab, canvas count is 1 after client-side navigation away and back, forced fallback (`?crforce=poster` or blocked WebGL via launch flag) shows the poster with no console errors. Run; expected FAIL.
- [ ] **Step 2: Implement** one instanced/points mesh (single draw call) with a vertex shader for drift, pointer disturbance (disabled under reduced motion), beam gather and lane fan-out. Lazy-load with `next/dynamic` or dynamic `import()`; on any failure call the poster fallback.
- [ ] **Step 3: Run** the QA section against `node scripts/work-static-preview.cjs`. Expected: PASS, no console errors.
- [ ] **Step 4: Commit** `feat(campaigns): ogl hero scene with fallback`.

### Task 4: Pinned reel, progress and jump buttons

**Files:**
- Create: `src/components/campaigns-portfolio/{use-reel.ts,reel-nav.tsx}`
- Modify: `campaigns-story.tsx`, `campaigns-portfolio.css`

**Interfaces:**
- Consumes: scene `progress` object (Task 3), `WIDGET_WIDE_QUERY`, `WIDGET_MOTION_QUERY` from `@/lib/widget-kit`; pin below `[data-inner-header]`.
- Produces: `useReel(rootRef, progress): { mode: "row" | "pinned"; activeIndex: number; jumpTo(index: number): void }`. Sets `data-reel-mode`, `--reel-p` and `data-active` on the active panel via DOM, not React renders per scroll tick.

- [ ] **Step 1: Failing tests** (QA section 2): at 1440x900 the reel pins, `--reel-p` is monotonic while scrolling down and returns on scroll up, the page can scroll past it (never trapped), the four jump buttons scroll to the right panel and expose `aria-current`, Tab into a panel link scrolls that panel into view, Marketing panel is at least 1.6x the width of the others, and at 390x844 and with `prefers-reduced-motion: reduce` the mode is `row` with no pin, all four panels reachable, no horizontal page overflow. Resize across the threshold leaves exactly one ScrollTrigger (use a debug counter). Expected FAIL.
- [ ] **Step 2: Implement** with `gsap` + `ScrollTrigger` inside `matchMedia`-style contexts, killed on mode change and unmount. Travel distance = track width minus viewport, scrub 0.6. Focus handler maps a focused panel to progress. Jump buttons are real `<button>`s.
- [ ] **Step 3: Run** the QA sections and `tsc --noEmit`. Expected: PASS.
- [ ] **Step 4: Commit** `feat(campaigns): pinned horizontal reel with jump navigation`.

### Task 5: Panel motifs and polish

**Files:**
- Create: `src/components/campaigns-portfolio/panel-art.tsx`
- Modify: `program-panel.tsx`, `campaigns-portfolio.css`

**Interfaces:**
- Produces: `<PanelArt id={ProgramId} />` returning an original animated SVG motif per program (one loop each, class `.cr-loop`), paused unless the panel is in view (`data-inview`) or active, and static under reduced motion.

- [ ] **Step 1: Failing tests** (QA section 3): each panel's art is present, `.cr-loop` animations are `paused` for offscreen panels, `animation-play-state` running only for the active one, reduced motion shows the resting state, placeholder images load (`naturalWidth > 0`), both themes pass contrast (add the route to `scripts/all-pages-theme-qa.cjs`; set explicit section backgrounds so contrast does not read transparent).
- [ ] **Step 2: Implement** motifs and the placeholder label treatment. Add a pause control only if any loop exceeds 5s.
- [ ] **Step 3: Run** QA, theme QA. Expected: PASS.
- [ ] **Step 4: Commit** `feat(campaigns): panel motifs and theme polish`.

### Task 6: QA script finish, CI registration, docs, cross-links

**Files:**
- Modify: `scripts/campaigns-portfolio-qa.cjs` (sections 4 and 5: widths 320, 390, 768, 1024, 1440 in both themes with no horizontal overflow, three CTAs all `/contact/book`, every program link resolves in the static export, console clean), `scripts/ci-browser.cjs` (register with a changed-path regex like the creatives entry), `scripts/all-pages-theme-qa.cjs`, `docs/current-direction.md`, `docs/work-media/w3-media-audit.md`, `src/app/services/[slug]/page.tsx` (one link back from Marketing/Branding/Events related-work header)

- [ ] **Step 1: Failing tests** for the remaining QA sections and for the cross-link (extend `specialisms-p2c-qa.cjs`). Expected FAIL.
- [ ] **Step 2: Implement** the links, registration and docs (route, placeholder status, pending owner approval of copy and real media).
- [ ] **Step 3: Verify** with CI-faithful env: `npm ci`-state build, `ia-export-check`, `seo-export-check`, `migration-preflight`, all data checks, then `node scripts/work-static-preview.cjs` and run `campaigns-portfolio-qa`, `all-pages-theme-qa`, `ia-route-qa`, `seo-qa`, `specialisms-p2c-qa`, `work-release-qa`. Expected: all PASS.
- [ ] **Step 4: Commit** `feat(campaigns): QA, CI registration, docs and cross-links`.

---

## Self-review

- **Spec coverage:** hero ogl (T3), reel order/widths/CTAs/links (T1, T2, T4), scene reacts to reel (T3 `progress.active`, T4), fallbacks (T2, T3, T4), placeholders and plain-copy rulings (T1 check), wiring and docs (T2, T6), tests (T1, T3 to T6). No gaps found.
- **Types:** `ProgramId`, `campaignsPortfolio`, `createCampaignStage`, `useReel` and the CSS hooks are named once in producers and reused unchanged.
- **Proportion:** six tasks matching the spec's six parts; bodies are left to the implementer except exact values the spec pins.
- **Open calls left to the builder (per spec):** shader/scene geometry, the Digital advertising tone, panel art, exact widths and travel, jump-button design, headless testing details.
