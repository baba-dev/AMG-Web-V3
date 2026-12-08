# Branding "Identity Forge" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/specialisms/branding`: an `ogl` "identity forming" hero followed by reader-first editorial sections (idea diagram, Casabella and MYMO story blocks on archive artwork, process strip), with a complete static fallback.

**Architecture:** A bespoke page branch like Events. The hero reuses the shared `createWebglStage` lifecycle (single scene, no clusters, no pin; morph driven by time plus scroll progress through the hero). Everything below the hero is ordinary DOM/SVG/CSS (GSAP reveals only in fly mode) and renders identically with or without WebGL.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 via `ScrollRuntime`, Playwright QA, Node native TS data checks.

**Spec:** `docs/superpowers/specs/2026-12-08-branding-identity-forge-design.md`

## Global Constraints

- Static Cloudflare Pages export; `/specialisms/branding` from `generateStaticParams`. No new dependencies. Use `npm ci` and the pinned Node.
- Fly (WebGL hero) mode only at ≥900px wide and ≥700px tall with motion allowed and WebGL available (`ScrollRuntime requireWebgl`, via `StageRuntime`).
- Content only from documented material: capabilities and approach from the Global entry in `src/lib/specialisms.ts`; Casabella (logo design, brand identity, theme design, business cards) and MYMO (brand guidelines, digital marketing, advertising management, signage and print) from `src/lib/work/case-studies.ts`; images `/media/archive/casabella-discount.webp` and `/media/archive/mymo-coffee.webp`, labelled as material from Aiwa's former public website. No results, awards, extra clients, logos or invented figures; no digits in copy.
- Hero budget: at most 8 draw calls, 1,500 quads/points per program set, DPR ≤ 1.5, paused offscreen and in a hidden tab, fully disposed on unmount.
- Photosensitivity: every pulse or drift rate is a named constant in `brandingRates`, each ≤ 3 Hz, passed to shaders as uniforms; no literal time multiplier above 3 in shader source. Any motion loop longer than five seconds has a visible pause control; reduced motion shows the resting state.
- Typography and tokens per `DESIGN_SYSTEM.md` (canonical roles, no route-local font-size scale, one CTA reusing `spec-detail__contact` with href `/contact#enquiries`). Accent `#cb9e6c`, darkened with `color-mix` for light-theme text (≥4.5:1). Both themes; 320px to wide desktop; no horizontal overflow.
- Proposed copy is pending owner approval (spec "Content"); implement as written there and keep it in `src/lib/branding.ts` only.
- Existing QA scripts listing specialism routes are updated in place, never weakened.

## Review Focus

- Resize across 900×700 mid-scroll switches hero WebGL ↔ poster without losing the reader's place or leaking canvases/GL contexts (Task 3).
- Reduced motion (set before load and toggled live): resting hero poster, no running loops, all section content visible (Tasks 3, 4).
- Pause control: toggling stops and resumes the loops, keyboard operable, state announced via `aria-pressed` (Task 4).
- Light-theme contrast of accent text and the hero headline over the scene (Task 3).
- Very wide (2560×1300) and short-landscape (1366×768) hero framing: mark stays inside the viewport (Task 3).
- Archive images: explicit dimensions (no layout shift), meaningful alt text, caption stating provenance (Task 2).
- Hash navigation (`#casabella`) and reload keep position; focus order follows reading order (Task 5).

---

### Task 1: Pure content and safety data

**Files:**
- Create: `src/lib/branding.ts`, `scripts/branding-data-check.mjs`

**Interfaces:**
- Produces from `src/lib/branding.ts`:
  - `brandingContent: Readonly<{ rootId: "branding"; headingText: "Branding"; kicker: "BRANDING / MUSCAT"; heroHeadline: readonly [string, string]; lead: string; idea: { kicker; title; body: readonly string[]; nodes: readonly { id: "mark"|"grid"|"colour"|"type"|"applications"; label: string; line: string }[] }; cases: readonly CaseBlock[]; process: readonly { id: string; kicker: string; name: string; line: string }[]; closingLine: string; conceptNote: string }>`
  - `type CaseBlock = { id: "casabella"|"mymo"; kicker; title; body; image: { src: string; width: number; height: number; alt: string; caption: string }; deliverables: readonly { id: string; name: string; line: string }[]; href: `/work/${string}` }`
  - `brandingRates`: `{ driftHz: 0.15, morphHz: 0.2, shimmerHz: 0.5, loopHz: 0.2 }`; `flashRatesHz = Object.values(brandingRates)`
  - `brandingBudget: SceneBudget = { instancesPerCluster: 1500, totalInstances: 1500, drawCalls: 8, maxDpr: 1.5 }`; `brandingView: SceneView`; `brandingCameraAt: (p: number) => CameraPose` (built with `makeCameraPath`, two keyframes: dwell at 0, slight dolly and drift at 1)
  - `brandingHeroFrame` check helper data: the mark's bounding points `brandingMarkExtent: readonly Vec3[]` used by the framing test.

- [ ] **Step 1: Write the failing data check `scripts/branding-data-check.mjs`** (pattern of `scripts/events-data-check.mjs`, loader `scripts/ts-extless-loader.mjs`). Assertions: copy strings contain no digits; banned terms (`ticket|venue booking|catering|award|best|leading|guarantee|%|results?`) absent from all `brandingContent` text; exactly two cases with the deliverable names listed in Global Constraints; images exist under `public/` and are `.webp`; every image has non-empty `alt`, `caption` containing "former website"; every rate ≤ 3 and `flashRatesHz` equals the rate values; `brandingBudget.drawCalls <= 8`; `brandingCameraAt(0)` and `(1)` finite, continuous (|Δ| small over 0.01 steps); `projectToNdc` puts every `brandingMarkExtent` point inside |x|,|y| ≤ 0.9 at aspects 16/9, 4/3, 1366/768, 900/700 and 2560/1300.
- [ ] **Step 2: Run** `node scripts/branding-data-check.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `src/lib/branding.ts`** with the copy from the spec and the signatures above (`makeCameraPath`, `SceneView`/`SceneBudget` from `@/lib/pillar-stage`).
- [ ] **Step 4: Run** the check. Expected: `BRANDING_DATA_PASS`. Also run `node scripts/ci-guards-check.mjs` (it must still pass and now covers the new check file).
- [ ] **Step 5: Commit** `feat(branding): content, rates and framing data with safety check`.

### Task 2: Route, wiring and complete static page

**Files:**
- Modify: `src/lib/specialisms.ts` (add `"branding"` to `SpecialismSlug`; entry index 11: name "Branding", kicker "BRANDING / MUSCAT", headline `["IDENTITY","WITH INTENT."]`, art `/media/specialisms/consumer.svg`, accent `#cb9e6c`, ink dark brown, approach and capabilities from Global, `workSlugs ["casabella-oman","mymo-express"]`, evidenceNote and sources reused), `src/lib/specialisms-directory.ts` (href `/specialisms/branding`), `src/lib/footer-navigation.ts` ("Digital Branding" → `/specialisms/branding`), `src/app/specialisms/[slug]/page.tsx` (isBranding branch, `StageRuntime`, metadata, canonical `global` → `branding`, JSON-LD `serviceType: ["Brand identity","Logo design","Brand guidelines","Print and signage identity"]`), `.github/workflows/verify-static-export.yml` (route list), `scripts/specialisms-p2c-qa.cjs` (routes 12; bespoke branch includes branding; hrefs `[creatives, marketing, tech, it-support, branding, events]`; global canonical → branding), `scripts/hero-visual-smoke.cjs`, `scripts/homepage-finale-smoke.cjs` (footer "Digital Branding" → `/specialisms/branding`).
- Create: `src/components/branding/{branding-experience.tsx,static-poster.tsx,identity-diagram.tsx,case-block.tsx,process-strip.tsx,branding.css}`, `scripts/branding-qa.cjs`
- Test: `scripts/branding-qa.cjs` (section 1)

**Interfaces:**
- Consumes: `brandingContent` (Task 1), `useScrollRuntime` from `widget-kit/scroll-runtime`.
- Produces: `BrandingExperience(): JSX` (default static tree for now: hero header with `StaticPoster`, idea, two `CaseBlock`s, `ProcessStrip`, finale), `StaticPoster()` (original SVG of the assembled mark and 3×3 grid, no text, `aria-hidden`), `IdentityDiagram({ nodes })`, `CaseBlock({ block: CaseBlock })` (a `<figure>` with `next/image` using explicit width/height and `unoptimized`, `<figcaption>`; deliverables as a real `<ul>` with each item an anchor-free list item; section id `casabella`/`mymo`, `aria-labelledby` its heading), `ProcessStrip({ steps })` (an `<ol>`).

- [ ] **Step 1: Write the failing QA section 1 in `scripts/branding-qa.cjs`** (static tree) using `scripts/lib/stage-qa-helpers.cjs` and the Playwright launch pattern of `scripts/events-qa.cjs`. Assertions at 390×844 and 320×640, both themes, reduced motion: one `h1` "Branding"; hero headline text; sections `#idea`, `#casabella`, `#mymo`, `#process` each with a heading; both images loaded with `naturalWidth > 0`, their alt and caption present; all deliverable names present once each; CTA href `/contact#enquiries`; concept note; pager previous `/specialisms/events`... (use the real neighbours from `previousSpecialism`/`nextSpecialism`); `scrollWidth - innerWidth <= 0`; no page errors; no banned terms in `document.body.innerText`.
- [ ] **Step 2: Run** `node scripts/branding-qa.cjs` against a built export (`npm run build` then the static server the other QA scripts use). Expected: FAIL (route 404).
- [ ] **Step 3: Implement** the wiring and the components above. Casabella and MYMO image copy states the archive provenance in the caption. All colours via tokens; accent text uses `color-mix` darkening in light theme.
- [ ] **Step 4: Update the listed QA scripts and workflow route list**; run `node scripts/specialisms-p2c-qa.cjs`, `node scripts/hero-visual-smoke.cjs`, `node scripts/homepage-finale-smoke.cjs`, `node scripts/branding-qa.cjs`. Expected: all pass. Check `npx tsc --noEmit` and `npx eslint` on touched files have no new errors.
- [ ] **Step 5: Commit** `feat(branding): route, wiring and complete static page`.

### Task 3: The ogl hero

**Files:**
- Create: `src/components/branding/{hero.tsx,hero-scene.tsx,scene/build.ts,scene/shaders.ts,use-hero-progress.ts}`
- Modify: `src/components/branding/branding-experience.tsx`, `src/components/branding/branding.css`, `scripts/branding-qa.cjs` (sections 2–3), `scripts/ci-browser.cjs` (register `branding-qa`; scope pattern `^scripts\/(it-support|lib)` extended with `branding`).
- Test: `scripts/branding-qa.cjs` sections 2–3

**Interfaces:**
- Consumes: `createWebglStage`, `StageConfig`, `StageScene` (`pillar-stage/webgl-stage`), `createSceneLoader`, `readSceneColors`, `SceneProps`, `quadGeometry`/`rng`/`catmullRomPoints` (`scene-kit`), `lineVertex/lineFragment/pointFragment` (`stage-shaders`), `brandingRates`, `brandingBudget`, `brandingView`, `brandingCameraAt`.
- Produces: `useHeroProgress(ref: RefObject<HTMLElement|null>): { current: number }` (0 at the hero's top in view, 1 when scrolled past its height; updated in rAF-throttled scroll listener, cleaned up on unmount); `brandingStageConfig: StageConfig` (`clusters: []`, `declaredCounts: []`, `assembleEnd: 1`); `HeroScene` default export (`SceneProps`), mirroring `events-scene.tsx` and wrapping its host in `data-control-room`.

- [ ] **Step 1: Write failing QA sections** (1366×768 and 1440×900; need `?stagedebug`): fly mode is entered (`data-widget-mode="fly"`), canvas exists and `__stageDebug.frames()` increases; canvas non-blank in dark and light (`canvasShot` deviant pixels > threshold) and differs between scroll 0 and scroll 0.6 of the hero (`diffPixels`); `drawCallsMeasured() <= 8` and `declaredCountsMatch()`; offscreen (scroll far past) frames stop increasing, hidden tab stops; resize 1000×800 → 800×700 → 1000×800 leaves exactly one canvas and `created − disposed <= 1`, with scroll position preserved; headline/lead contrast over the scene ≥ 4.5 via `backdropContrast` (selectors `.br-hero__headline`, `.br-hero__lead`; update the hidden-overlay style selector in the helper call by passing the class list if needed); mark inside viewport at 1366×768, 900×700 and 2560×1300 (compare canvas non-blank margins).
- [ ] **Step 2: Run** `BRANDING_QA_ONLY=2 node scripts/branding-qa.cjs`. Expected: FAIL (no canvas).
- [ ] **Step 3: Implement the scene** in `scene/build.ts`: (a) a point cloud (≈1,200 points) with per-point `aScatter`, `aMark`, `aGrid` positions and `aSeed`; vertex shader mixes scatter → mark → grid with smoothed uniforms `uIntro` (0→1 over ~2.5 s from `seconds`), `uMorph` (scroll progress × `morphHz`-paced drift) and gentle `uDriftHz` motion; (b) one `LINE_STRIP`/`LINES` mesh for the mark outline strokes drawn by `uAssemble`-style reveal and one for the 3×3 grid; at most 4 programs. `update(seconds, smooth)` writes `uIntro = easeOut(seconds/2.5)` and `uMorph = smoothstep(0.15, 0.85, smooth)`. Mark: ring cut by a diagonal sampled from Bézier/arc points in `scene/shaders.ts`-adjacent helper inside `build.ts`; the same coordinates populate `brandingMarkExtent` (Task 1 — keep one source and import it, adjusting Task 1's data if needed).
- [ ] **Step 4: Implement the hero shell** `hero.tsx`: `useScrollRuntime`; `fly && !failed` renders `HeroScene` inside a `ref` section using `useHeroProgress`; otherwise `StaticPoster`. Reuse the fail/scroll-preservation logic of `pillar-experience.tsx` (`onFail`, `release`, `remapScroll`) rather than reimplementing differently. Headline `IDENTITY` / italic `WITH INTENT.`, kicker, lead, scroll cue; a scrim behind text for contrast.
- [ ] **Step 5: Run** sections 2–3, then the Task 2 section 1, then `node scripts/branding-data-check.mjs`. Expected: pass. Take screenshots in both themes at 1440×900 and 900×700 and review them.
- [ ] **Step 6: Commit** `feat(branding): ogl identity-forming hero with static fallback`.

### Task 4: Editorial motion and media

**Files:**
- Create: `src/components/branding/motion-control.tsx`
- Modify: `identity-diagram.tsx`, `case-block.tsx`, `process-strip.tsx`, `branding-experience.tsx`, `branding.css`, `scripts/branding-qa.cjs` (section 4)

**Interfaces:**
- Produces: `MotionControl({ targetId }: { targetId: string })` — a button with `aria-pressed`, label "Pause motion"/"Play motion", toggling `data-motion="paused"` on the element with that id; CSS loops (`animation-play-state: paused` under that attribute); a `useReveal(ref)` hook that, in fly mode only, registers a GSAP ScrollTrigger reveal (opacity/translate from a resting state that is already fully visible when `mode !== "fly"` or `prefers-reduced-motion`), killing triggers on cleanup.
- Consumes: `useScrollRuntime().mode`, `brandingRates.loopHz` (CSS loop duration = 1 / loopHz = 5 s).

- [ ] **Step 1: Write failing QA section 4**: with motion allowed at 1440×900, the identity diagram's nodes animate in on reveal and end fully opaque; the process strip has a `MotionControl` that toggles `aria-pressed`, `data-motion`, and `getAnimations()` running state; Enter/Space operate it; with reduced motion no running CSS animations (`document.getAnimations().filter(a=>a.playState==="running").length === 0` within the page) and all section text is visible (opacity 1, not clipped); callout list items for Casabella and MYMO reachable by Tab in reading order with visible focus; callout hover/focus highlights the matching image marker (`data-active`), the list itself stays a plain list; no overflow at 320; no ScrollTrigger leaks after route leave (`__widgetDebug` trigger count returns to 0 where exposed).
- [ ] **Step 2: Run** `BRANDING_QA_ONLY=4 node scripts/branding-qa.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement**: diagram assembles node by node (mark → grid → colour → type → applications) using CSS custom-property delays; Casabella and MYMO blocks as alternating image/text layouts with annotated markers positioned by percentage on the image and linked to the deliverable list items by `data-marker` ids (markers are decorative `aria-hidden`; the list carries the information); MYMO diagram shows brand guidelines at the centre with four channel spokes; process strip with three looping SVG panels and `MotionControl`. Reading measure ≤ 68ch. No text below 14px effective except mono metadata roles.
- [ ] **Step 4: Run** sections 1–4. Expected: pass. Review screenshots in both themes at 1440, 1024×768, 390 and 320.
- [ ] **Step 5: Commit** `feat(branding): editorial sections, annotated archive media and motion control`.

### Task 5: Resilience

**Files:**
- Modify: `src/components/branding/hero.tsx` and `branding-experience.tsx` as findings require; `scripts/branding-qa.cjs` (sections 5–6)

- [ ] **Step 1: Write failing QA sections**: (5) WebGL unavailable (override `getContext` before load), context lost (`WEBGL_lose_context` on the canvas), and scene chunk blocked (route-abort the `branding` chunk request): each yields `data-render-fallback`, the poster, all sections intact, and the reader's scroll position preserved within the page; no page errors. (6) Theme toggle mid-scroll updates scene colours without recreating the canvas (`created` unchanged); reload and hash `#casabella` land on the section; live reduced-motion change (`page.emulateMedia`) falls back to the resting poster; rotation 1366×768 → 768×1366 and back keeps place; zero leaked canvases/contexts after navigating to `/specialisms/events` and back.
- [ ] **Step 2: Run** `BRANDING_QA_ONLY=5 node scripts/branding-qa.cjs` then `=6`. Expected: any failure is a real defect; fix the root cause in the shared hero logic (not the test).
- [ ] **Step 3: Run the full file** `node scripts/branding-qa.cjs`. Expected: `BRANDING_QA_PASS`.
- [ ] **Step 4: Commit** `fix(branding): hero fallbacks, theme and place preservation`.

### Task 6: Regression, docs and PR

**Files:**
- Modify: `docs/current-direction.md` (new "Branding Identity Forge" section: route, hero scene summary, media rule, open items; update the specialisms table row and "remaining" notes; spec status to implemented), `docs/superpowers/specs/2026-12-08-branding-identity-forge-design.md` (status line)

- [ ] **Step 1: Docs** as listed. State open items: owner copy approval; no mobile WebGL; no real-device frame rate.
- [ ] **Step 2: Full local gate**: `npm run lint` (no new errors beyond the existing baseline), `npx tsc --noEmit`, all `scripts/*-data-check.mjs` and `scripts/ci-guards-check.mjs`, `npm run build`, then `node scripts/ci-browser.cjs`. Expected: every suite passes (branding-qa included). Paste exit codes.
- [ ] **Step 3: Visual review** in both themes at 1440×900, 1366×768, 1024×768, 900×700, plus static at 390 and 320; compare chrome with the homepage; fix any clipping, contrast or overflow found.
- [ ] **Step 4: Commit, push** `claude/upbeat-cerf-t04sav`, open a draft PR (template headings if present: scope, decisions, tests, visual evidence and gaps, risks), subscribe to PR activity, then watch CI at the current head and fix root causes.
