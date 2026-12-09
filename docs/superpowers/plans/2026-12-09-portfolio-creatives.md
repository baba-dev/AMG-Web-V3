# Creatives Portfolio ("A Day at the Studio") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/portfolio/creatives`, a scroll-driven editorial story of six craft chapters in the studio "we" voice, built only on cleared archive media and original SVG art.

**Architecture:** A server page (metadata, JSON-LD, `AiwaInnerHeader`) renders one client island, `CreativesStory`. All copy and media live in one typed data module checked by a pure Node script. Each chapter is plain, fully visible HTML; a GSAP ScrollTrigger hook (native scroll, no Lenis, no pinning) only adds a drawing "rail" and entrance reveals, and is skipped under reduced motion.

**Tech Stack:** Next.js static export (read `node_modules/next/dist/docs/` before writing page code, per `AGENTS.md`), React client island, `gsap` ScrollTrigger (already pinned), local SVG and WebP, Playwright QA (`scripts/*.cjs`). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-09-portfolio-creatives-design.md` (approved 9 Dec 2026).

## Global Constraints

- Static export; `/portfolio/creatives` is a plain static route, no server code, no new dependencies, no WebGL, no Lenis.
- Reuse `AiwaInnerHeader` and the layout footer; do not recreate global chrome. The mega-menu is untouched.
- Typography and tokens only from `src/styles/typography.css`, `src/components/aiwa-polish.css` and `src/app/globals.css` (Anton display, Barlow Condensed 900 italic emphasis, Space Grotesk text, Geist Mono metadata). No route-local font scale or palette. Accent `#f2ad67`, darkened with `color-mix` for light-theme text. Read `DESIGN_SYSTEM.md` first.
- One contact CTA, reusing the `spec-detail__contact` pattern and `/contact#enquiries`.
- Media: local WebP and SVG only. Archive images are labelled "Archive / former site". No stock photos, no invented client work, results, awards, names or team bios.
- Voice: studio "we"; every chapter body matches `/\b(we|our)\b/i`; no digits in copy (chapter numbers excepted), no `/award|guarantee|results?|revenue|increase|growth|roi|leading|sales|\bbest\b/i`.
- Any loop longer than five seconds has a visible pause control; nothing flashes more than three times per second.
- Reduced motion, no JS and narrow screens show the full resting state: all text and media visible, rail drawn.
- Both themes, 320px to wide desktop, no horizontal overflow, focus-visible everywhere, 44px touch targets.

## Review Focus

- Reduced motion: every chapter's text and media visible at first paint and after scroll, rail fully drawn, no ScrollTrigger created. (Task 5)
- No JavaScript: page renders all six chapters and the finale link. (Task 3)
- 320px width in both themes: no horizontal overflow, no clipped headline. (Task 6)
- Chapter without real media: shows original SVG art and a labelled slot, never an empty box or a broken image. (Tasks 3, 4)
- Navigating away and back (route transition) or resizing: triggers are reverted, no duplicate rails or double reveals. (Task 5)

---

## File Structure

- Create `src/lib/creatives-portfolio.ts`: typed copy, chapters and media ledger (single source of truth).
- Create `scripts/creatives-portfolio-data-check.mjs`: pure data check (copy rules, provenance, paths).
- Create `src/app/portfolio/creatives/page.tsx`: server page, metadata, JSON-LD.
- Create `src/components/creatives-portfolio/`: `creatives-story.tsx` (client island), `chapter.tsx`, `chapter-art.tsx` (six SVG scenes), `rail.tsx`, `motion-control.tsx`, `use-story-motion.ts`, `creatives-portfolio.css`.
- Create `scripts/creatives-portfolio-qa.cjs`: browser QA.
- Modify: `src/lib/routes.ts`, `src/lib/public-routes.ts`, `src/lib/search-catalog.ts`, `src/app/portfolio/page.tsx`, `src/app/services/[slug]/page.tsx` (link only), `scripts/ci-browser.cjs`, `scripts/all-pages-theme-qa.cjs`, `.github/workflows/verify-static-export.yml`, `docs/ia2-route-contract.md`, `docs/current-direction.md`, `docs/work-media/` ledger note.

---

### Task 1: Content module and data check

**Files:**
- Create: `src/lib/creatives-portfolio.ts`, `scripts/creatives-portfolio-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add the script to the `checks=(...)` list after `scripts/branding-data-check.mjs`)

**Interfaces:**
- Produces:
  - `type ChapterId = "design" | "photography" | "film" | "motion" | "social" | "events"`
  - `type CreativesMedia = { src: string; alt: string; width: number; height: number; caption: string; provenance: string }`
  - `type CreativesChapter = { id: ChapterId; number: string; verb: string; discipline: string; headline: string; body: readonly [string, string]; media: CreativesMedia | null; slot: string }`
  - `creativesPortfolio: { rootId: "creatives-portfolio"; kicker: string; heroHeadline: readonly [string, string]; intro: string; chapters: readonly CreativesChapter[]; finale: { line: string; links: readonly { label: string; href: string }[] }; conceptNote: string }`

- [ ] **Step 1: Write the failing check.** Follow the structure of `scripts/branding-data-check.mjs` (same `register("./ts-extless-loader.mjs")` import). Assertions: `rootId === "creatives-portfolio"`; `kicker === "PORTFOLIO / CREATIVES"`; `heroHeadline` deep-equals `["MADE WITH", "HEART."]`; chapter ids deep-equal `["design","photography","film","motion","social","events"]` and numbers `"01".."06"`; verbs `["Brief","Shoot","Roll","Cut","Release","Live"]`; every body is a 2-tuple of non-empty strings, each chapter's joined body matches `/\b(we|our)\b/i`; all copy strings (excluding `src`, `provenance`, `number`) pass the banned regex from Global Constraints; media non-null only for `design` (`/media/archive/casabella-discount.webp`, 1080x1080) and `social` (`/media/archive/mymo-coffee.webp`, 1080x1080); every non-null media file exists, has a RIFF/WEBP header and its dimensions match; every media caption starts with `Archive / former site`; every non-null `alt` is at least 20 characters; media-less chapters have a `slot` string starting `Your footage here`; `finale.links` hrefs are exactly `["/work","/work/case-studies"]`; `conceptNote === "Archive artwork from our former site and original illustration. Not new client deliverables."`.
- [ ] **Step 2: Run** `node scripts/creatives-portfolio-data-check.mjs`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement the module.** Fixed headlines, in order: `We start with a pile of ideas.` / `Then we go looking for the light.` / `Quiet on set. Rolling.` / `We find the rhythm in the edit.` / `Made for the thumb, not the thumbnail.` / `And then it is in the room.` Kicker, hero headline, finale line `Roll credits.` and the concept note are fixed above. Write `intro` and each two-sentence body in warm, short "we" voice, stating only process and documented capability (Casabella: bilingual campaign artwork; MYMO: social-first campaign artwork), no claims. Alt text for Casabella: describes a bilingual Arabic-English discount campaign graphic with a product collage and shop location panel; for MYMO: a coffee-capsule campaign graphic with an Arabic-English offer badge and a cartoon genie. `provenance` cites `public/media/archive/README.md`. Do not use `ridhwan-showcase.webp` or `production-team.webp`: the first carries third-party brands, the second is a blurred stock-style photo that does not depict Aiwa work.
- [ ] **Step 4: Run the check.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(creatives-portfolio): content module and data check`.

### Task 2: Route and wiring

**Files:**
- Create: `src/app/portfolio/creatives/page.tsx`
- Modify: `src/lib/routes.ts:41`, `src/lib/public-routes.ts` (static routes list), `src/lib/search-catalog.ts` (labels map), `src/app/portfolio/page.tsx` (items), `docs/ia2-route-contract.md` (Portfolio row)

**Interfaces:**
- Consumes: `creativesPortfolio` (Task 1).
- Produces: `portfolioPath(slug: "development" | "creatives")`; page default export `Page()`; metadata title `Creatives Portfolio | Film, Photography & Design in Oman | Aiwa`; canonical via `siteUrl("/portfolio/creatives")`.

- [ ] **Step 1: Write failing assertions** in `scripts/ia-route-data-check.mjs`: `/portfolio/creatives` is in `publishedRoutes` with `index: true`, matches the slug pattern, and appears in the search catalogue. Run `node scripts/ia-route-data-check.mjs`. Expected: FAIL.
- [ ] **Step 2: Widen `portfolioPath`** to `"development" | "creatives"`, add `portfolioPath("creatives")` to `staticRoutes`, add the label `"/portfolio/creatives":"Creatives portfolio"`, add a "Creatives portfolio" item (`Film, photography and design, told as a story.`) to the `/portfolio` directory list, update the route-contract table.
- [ ] **Step 3: Create the page** mirroring `src/app/portfolio/development/page.tsx`: `pageMetadata`-style metadata with OpenGraph, `CollectionPage` + `BreadcrumbList` JSON-LD (Home, Portfolio, Creatives; the `ItemList` is the six chapters, no URLs), `AiwaInnerHeader`, `<main id="main-content">` containing a placeholder `<h1>` until Task 3. Check the Next docs first for current metadata and static-route conventions.
- [ ] **Step 4: Run** `node scripts/ia-route-data-check.mjs && npm run build && node scripts/ia-export-check.mjs`. Expected: PASS, and `out/portfolio/creatives.html` exists.
- [ ] **Step 5: Commit** `feat(creatives-portfolio): static route and wiring`.

### Task 3: Static story shell (resting state)

**Files:**
- Create: `src/components/creatives-portfolio/creatives-story.tsx`, `chapter.tsx`, `creatives-portfolio.css`
- Modify: `src/app/portfolio/creatives/page.tsx`

**Interfaces:**
- Consumes: `creativesPortfolio`, `CreativesChapter`.
- Produces: `CreativesStory()` (client island, renders hero, six chapters, finale); `Chapter({ chapter, index }: { chapter: CreativesChapter; index: number })` rendering `<section id="chapter-{id}" data-chapter="{id}" aria-labelledby>`; reveal targets marked `data-reveal`; root `<div id="creatives-portfolio" data-story>`.

- [ ] **Step 1: Write the failing QA section 1** in a new `scripts/creatives-portfolio-qa.cjs` (structure per `scripts/branding-qa.cjs`, env `CREATIVES_QA_ONLY`, section 1 "static tree"): read `out/portfolio/creatives.html` and assert exactly one `<h1>`, six `data-chapter` sections in the Task 1 order, six chapter `<h2>`s, the casabella and mymo images with their alt text, the text `Roll credits.`, links to `/work`, `/work/case-studies` and exactly one `/contact#enquiries`, and the JSON-LD `CollectionPage`. Run after a build. Expected: FAIL.
- [ ] **Step 2: Implement** the hero (kicker, shared poster roles for the two headline lines with `HEART.` as the italic emphasis, intro, scroll cue), a `Chapter` per entry (Geist Mono label `{number} / {VERB}`, headline `h2`, two body paragraphs, media figure with caption or the art slot from Task 4, labelled slot text for media-less chapters), and the finale (`spec-detail__contact spec-pad` section, closing line, two secondary links, one CTA `START A CONVERSATION`, concept note). Image `sizes` for the 1080px sources; width/height attributes set to avoid layout shift. CSS under `.cp-` classes using canonical tokens, mobile first, chapters alternate sides at 900px and up.
- [ ] **Step 3: Build and run** `node scripts/creatives-portfolio-qa.cjs` with `CREATIVES_QA_ONLY=1`. Expected: PASS.
- [ ] **Step 4: Commit** `feat(creatives-portfolio): static story shell`.

### Task 4: Chapter art and pause control

**Files:**
- Create: `src/components/creatives-portfolio/chapter-art.tsx`, `motion-control.tsx`
- Modify: `chapter.tsx`, `creatives-portfolio.css`

**Interfaces:**
- Consumes: `ChapterId`.
- Produces: `ChapterArt({ id }: { id: ChapterId })` returning an original decorative SVG (`aria-hidden`, token colours, `currentColor` plus accent): design = a sketch that resolves into a layout grid; photography = a viewfinder with a focus ring; film = an unspooling strip with a clip slot frame; motion = a timeline with keyframe diamonds; social = a phone frame splitting into format tiles; events = a stage of light beams. `MotionControl({ targetId }: { targetId: string })` toggles `data-motion="running" | "paused"` on the target, `aria-pressed`, 44px target, same pattern as `src/components/branding/motion-control.tsx`.

- [ ] **Step 1: Write failing QA section 2:** every `[data-chapter]` contains exactly one `svg[data-art]` (`data-art` equals the chapter id); the slot chapters (photography, film, motion, events) show their slot text; a `.cp-motion` button exists, toggles `aria-pressed`, and sets `data-motion="paused"` on `#creatives-portfolio`; CSS animations inside art have `animation-play-state: paused` when paused.
- [ ] **Step 2: Implement** the six SVGs and the control. Looping art uses CSS animations with cycles of at least 6s and no flashing; paused state and reduced motion stop them at a resting pose.
- [ ] **Step 3: Run** QA section 2. Expected: PASS.
- [ ] **Step 4: Commit** `feat(creatives-portfolio): original chapter art and pause control`.

### Task 5: Scroll choreography

**Files:**
- Create: `src/components/creatives-portfolio/use-story-motion.ts`, `rail.tsx`
- Modify: `creatives-story.tsx`, `creatives-portfolio.css`

**Interfaces:**
- Consumes: `data-reveal` targets, chapter sections.
- Produces: `useStoryMotion(root: RefObject<HTMLElement | null>): void` (dynamic-imports `gsap` and `ScrollTrigger`; no-op when `matchMedia("(prefers-reduced-motion: reduce)")` matches; reverts its `gsap.context` on cleanup and on `matchMedia` change); `Rail()` an SVG line down the story's left edge with six chapter glyphs (pencil, viewfinder, strip, timeline, split, signal) whose stroke is fully drawn by default and sets `data-progress` for tests.

- [ ] **Step 1: Write failing QA sections 3 and 4.** 3 (motion): with motion allowed, scroll through the page and assert the rail's drawn length increases monotonically, each chapter's `[data-reveal]` ends at opacity 1, there is no horizontal overflow, and `window.scrollY` changes by wheel input are never blocked. 4 (reduced motion and resilience): with `reducedMotion: "reduce"` and with JavaScript disabled, every chapter and the finale are visible at first paint, the rail is fully drawn, and `ScrollTrigger.getAll().length === 0` (read it through a `window.__cpDebug.triggers()` hook that the hook exposes only when `?cpdebug` is in the URL); navigating away and back leaves a single rail and no duplicate reveals.
- [ ] **Step 2: Run** sections 3 and 4. Expected: FAIL.
- [ ] **Step 3: Implement** the hook: one ScrollTrigger scrubbing the rail over the story column, one `once` reveal per `data-reveal` node (opacity and 28px rise, 0.8s, as in `src/components/branding/use-reveal.ts`), chapter art entrance as a short reveal only. Elements are visible by default; the hook only animates from hidden once GSAP has loaded, so a failed chunk leaves the page readable. Expose the `?cpdebug` hook.
- [ ] **Step 4: Run** sections 3 and 4. Expected: PASS.
- [ ] **Step 5: Commit** `feat(creatives-portfolio): scroll-driven rail and reveals`.

### Task 6: QA breadth and CI registration

**Files:**
- Modify: `scripts/creatives-portfolio-qa.cjs`, `scripts/ci-browser.cjs`, `scripts/all-pages-theme-qa.cjs`

- [ ] **Step 1: Add QA section 5 (theme and layout):** at 320, 390, 768 and 1440 wide in light and dark, assert `scrollWidth <= clientWidth`, the hero headline is not clipped, body text contrast of at least 4.5:1 against its background (compute from computed styles), every interactive element has a visible focus style and a 44px hit area, and keyboard Tab reaches the pause control, both secondary links and the CTA.
- [ ] **Step 2: Register** `["creatives-portfolio-qa.cjs", false, [/^src\/app\/portfolio\/creatives\//, /^src\/components\/creatives-portfolio\//, /^src\/lib\/creatives-portfolio\.ts$/, /^public\/media\/archive\//, /^scripts\/creatives-portfolio/, ...shared]]` in the suites list (weight 4), and add a `{id:"creatives-portfolio", path:"/portfolio/creatives.html", surfaces:[".cp-hero",".cp-finale",".aiwa-footer"], shots:[".cp-hero",".cp-finale"]}` entry to `scripts/all-pages-theme-qa.cjs`.
- [ ] **Step 3: Run** the full suite against a static preview (`npm ci`, `npm run build`, then `node scripts/ci-browser.cjs --run "creatives-portfolio-qa.cjs all-pages-theme-qa.cjs ia-route-qa.cjs seo-qa.cjs"`). Expected: PASS; fix root causes, never weaken assertions.
- [ ] **Step 4: Commit** `test(creatives-portfolio): browser QA and CI registration`.

### Task 7: Cross-links, docs and final verification

**Files:**
- Modify: `src/app/services/[slug]/page.tsx` (add one link to `/portfolio/creatives` in the non-bespoke creative-production branch, inside the existing contact or related area, no new CTA), `docs/current-direction.md` (new "Creatives portfolio" section: route, structure, media decision, open items), `docs/work-media/` (ledger note: Casabella and MYMO reused; `ridhwan-showcase.webp` and `production-team.webp` deliberately excluded and why)

- [ ] **Step 1:** Add the link and extend QA section 1 to assert the creative-production page links to `/portfolio/creatives`.
- [ ] **Step 2:** Write the docs. Record open items: real footage and stills per chapter, copy approval, the unused archive images, no real-device scroll check.
- [ ] **Step 3: Verify.** Run `npm ci`, every `*-data-check.mjs` in the workflow list, `npm run build`, `node scripts/ia-export-check.mjs`, then the full `node scripts/ci-browser.cjs`. Render the page in both themes at 390 and 1440 wide, screenshot, and review against the homepage per `DESIGN_SYSTEM.md`. State plainly any check or browser step not run.
- [ ] **Step 4: Commit** `docs(creatives-portfolio): route, media decisions and cross-link`, push the branch, and open a draft PR with scope, decisions, test results, screenshots (or the gap) and remaining risks.

## Self-review notes

- Spec coverage: route and wiring (Task 2), six chapters and finale (3), original art, slots, pause control (4), rail motif and reveals, reduced-motion and no-JS fallback (3, 5), tests and docs (1, 5, 6, 7). The spec's mention of a mega-menu link was reconciled to "no mega-menu change" (Creatives menu is recorded as "no changes").
- Media call: the spec expected archive imagery in more chapters; viewing the files showed only Casabella and MYMO are usable and neither is photography, film or an event, so four chapters carry original art and a labelled slot.
- Types: `ChapterId`, `CreativesChapter`, `ChapterArt`, `MotionControl` and `useStoryMotion` are used with the same names throughout.
