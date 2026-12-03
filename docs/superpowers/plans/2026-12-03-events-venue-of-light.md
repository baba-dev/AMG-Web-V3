# Events "Venue of Light" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/specialisms/events`: a pinned, scroll-driven `ogl` "Venue of Light" with one 3D cluster per service pillar and a complete static fallback, built on shared scaffolding extracted from the IT Support page.

**Architecture:** First extract the page-independent parts of the IT Support page (pure camera/projection math, the `ogl` stage lifecycle, the React stage tree with overlays, rail and fallback, and the Playwright QA suite) into shared modules, moving IT Support onto them with its QA as the safety net. Then build Events as data, scene content and a thin page component on top.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 (all already pinned), Playwright QA with `pngjs`.

**Spec:** `docs/superpowers/specs/2026-12-03-events-venue-of-light-design.md`. Read it, `AGENTS.md`, `DESIGN_SYSTEM.md`, `docs/ci-policy.md`, `docs/current-direction.md` ("IT Support Control Room" and "Specialism widget kit" sections) and `node_modules/next/dist/docs/` first. Study every file under `src/components/it-support/` and `src/lib/it-support.ts`: Tasks 1 and 2 move them.

## Global Constraints

- Static Cloudflare Pages export; `/specialisms/events` from `generateStaticParams`. No new dependencies (`ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 pinned). Do not modify `src/components/development/*`.
- Fly mode only at ≥900px wide and ≥700px tall with motion allowed and WebGL available (`ScrollRuntime requireWebgl`); SSR and first render are "static".
- Owner-confirmed content only (3 Dec 2026). Pillars: Event planning, Branded experiences, Esports events, Event-day production, Coverage and content. **Not offered, and must not appear in copy or art:** ticketing, venue booking, catering, audio-visual hire, staffing, sponsorship sales, attendance or event-count claims. No numbers, scores, logos, game IP, named clients or events (the AquaPetro launch is not named), real-event media, awards or results.
- Copy (proposals pending owner approval): 1 "Start with the idea." / "A creative idea, visual system and format shaped for the occasion."; 2 "Step inside the brand." / "Branded experiences designed around your identity."; 3 "Game on, in the room." / "Esports event orchestration, from format to finale."; 4 "Every cue in place." / "Planning, coordination and event-day support."; 5 "Capture the moment." / "Photo and video coverage, plus the creative assets around the event." Labels: `EVENT PLANNING`, `BRANDED EXPERIENCES`, `ESPORTS EVENTS`, `EVENT-DAY PRODUCTION`, `COVERAGE & CONTENT`; kickers `01 / 05`…`05 / 05`. Hero `["BRING PEOPLE", "TOGETHER."]`, kicker "EVENTS / MUSCAT". Closing line "Scope agreed for each event." Note "Conceptual illustration, not client event media."
- Photosensitivity: nothing flashes or pulses faster than 3 Hz; beam sweeps are slow. The beat is time-based (`beatHz = 2`); there is no sound.
- Stage window `{wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90}`, scroll length `"800%"` (builder may nudge slightly). Budgets: at most 14 draw calls per frame (measured in debug mode), at most 500 quads per cluster, 2,400 in total, DPR ≤ 1.5.
- Typography and tokens per `DESIGN_SYSTEM.md` (canonical `--type-display-*` roles, no route-local clamps, one CTA reusing `spec-detail__contact`). Accent `#c3eb6a` (the directory's lime), darkened with `color-mix(in srgb, var(--spec-accent) 52%, #000)` when used as light-theme text. Both themes; 320px to wide desktop; no horizontal overflow; touch targets ≥44px; overlay and rail text ≥4.5:1 over any frame.
- Refactor discipline (Tasks 1 and 2): behaviour of `/specialisms/it-support` must not change. Its QA must pass before and after each extraction. Never weaken or skip a check. Do not commit until a task's checks pass. No model identifiers in commits or PR text. Do not commit `test-artifacts/`.

## Review Focus

1. Refactor regression: IT Support behaves identically after Tasks 1 and 2 (its full QA, both themes).
2. Photosensitivity: every blink, pulse and sweep rate used by the scene is ≤ 3 Hz, and the shaders take those rates from the same constants the data check reads. (Tasks 3 and 5)
3. Banned claims: copy, SVG text and scene glyphs contain no banned terms, digits, scores or logos. (Task 3)
4. WebGL unavailable, context lost, scene-chunk failure, theme toggle mid-scroll, reload, hash, rotation and hidden tab behave on Events as on IT Support. (Task 6, through the shared QA suite)
5. Mid-range laptop budget: measured draw calls and quads per cluster stay within budget at every pillar. (Tasks 4 and 5)

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/pillar-stage.ts` | Pure shared math: `Vec3`, `CameraPose`, `SceneView`, `SceneBudget`, `makeCameraPath`, `projectToNdc`, `pillarIndexAt` |
| `scripts/pillar-stage-data-check.mjs` | Pure check of that math |
| `src/components/pillar-stage/` | Shared WebGL stage lifecycle (`webgl-stage.ts`), scene helpers (`scene-kit.ts`), theme colours (`scene-colors.ts`), React tree (`pillar-experience.tsx`, `pillar-overlays.tsx`, `pillar-rail.tsx`, `scene-loader.tsx`, `stage-runtime.tsx`), styles (`pillar-stage.css`) |
| `scripts/lib/stage-qa-helpers.cjs`, `scripts/lib/pillar-stage-suite.cjs` | Shared Playwright helpers and the parameterised QA suite (sections: static tree, fly shell, engine, clusters, fallback and resilience, review fixes) |
| `src/components/it-support/*`, `src/lib/it-support.ts`, `scripts/it-support-*.{cjs,mjs}` | Become thin: page data, SVG art, scene content, and a suite config |
| `src/lib/events.ts`, `src/components/events/*`, `scripts/events-data-check.mjs`, `scripts/events-qa.cjs` | The Events page |

### Task 1: Shared pure math, and the shared WebGL stage

**Files:**
- Create: `src/lib/pillar-stage.ts`, `scripts/pillar-stage-data-check.mjs`, `src/components/pillar-stage/{webgl-stage.ts,scene-kit.ts,scene-colors.ts}`
- Modify: `src/lib/it-support.ts` (import from `pillar-stage.ts`; keep its public exports), `src/components/it-support/scene/{engine.ts→build.ts,clusters.ts,colors.ts (delete)}`, `src/components/it-support/control-room.tsx`, `scripts/it-support-qa.cjs`, `scripts/it-support-data-check.mjs`, `scripts/ci-browser.cjs` (add `pillar-stage` paths to the it-support suite patterns)

**Interfaces (produces):**
- `src/lib/pillar-stage.ts`: `type Vec3 = readonly [number, number, number]`; `type CameraPose = Readonly<{position: Vec3; target: Vec3}>`; `type CameraKeyframe = Readonly<{at: number} & CameraPose>`; `type SceneView = Readonly<{fovDeg: number; shiftX: number; near: number; far: number}>`; `type SceneBudget = Readonly<{instancesPerCluster: number; totalInstances: number; drawCalls: number; maxDpr: number}>`; `makeCameraPath(keyframes: readonly CameraKeyframe[]): (p: number) => CameraPose` (smoothstep between keyframes, NaN → pose at 0, clamps to 0..1, exactly the current `cameraAt` behaviour); `projectToNdc(point: Vec3, pose: CameraPose, aspect: number, view: SceneView): Vec3` (same maths as today, `view` now a parameter); `pillarIndexAt(p: number, count: number, window: StageWindow): number` (wraps `activeIndexAt(p, count, window.dissectEnd, window.expandEnd)`).
- `webgl-stage.ts`: `type StageScene = {programs: Program[]; clusters: readonly StageCluster[]; update?(time: number, smooth: number, assemble: number): void; dispose?(): void}`; `type StageCluster = {root: Transform; programs: Program[]; instances: number; update(time: number, active: number): void; dispose(): void}`; `type StageConfig = Readonly<{cameraAt: (p: number) => CameraPose; pillarAt: (p: number) => number; view: SceneView; budget: SceneBudget; declaredCounts: readonly number[]; assembleEnd: number; build(gl: OGLRenderingContext, scene: Transform): StageScene}>`; `type StageHandle = {setProgress(p: number): void; setColors(c: SceneColors): void; dispose(): void; readonly frames: number}`; `createWebglStage(host: HTMLElement, colors: SceneColors, progress: {current: number}, config: StageConfig): StageHandle | null` (everything `engine.ts` does today that is not IT-specific: renderer creation in try/catch, `premultipliedAlpha`, DPR cap from `config.budget.maxDpr`, camera with `config.view` and projection shift, progress smoothing, pointer parallax, pause on IntersectionObserver and `visibilitychange`, ResizeObserver, `applySceneColors`, measured draw calls, disposal with `loseContext`, debug object); `applySceneColors(gl, programs, colors)`.
- Debug: `window.__stageDebug` with the same members as `__itDebug` today (`frames, canvases, created, disposed, drawCalls, drawCallsMeasured, glErrors, instanceCounts, declaredCountsMatch`), enabled by `?stagedebug`. Mechanically rename `__itDebug` → `__stageDebug` and `itdebug` → `stagedebug` in the engine and `scripts/it-support-qa.cjs`.
- `scene-kit.ts`: `rng(seed: number): () => number`, `catmullRomPoints(controls: readonly Vec3[], samples: number): Vec3[]` (the current `backbonePoints` generalised), `quadGeometry(gl, quads: readonly Quad[]): Geometry` and `type Quad` (moved from `clusters.ts`), `makePointCloud(gl, ...)` if both scenes need it (builder's call; do not add what Events will not use).
- `scene-colors.ts`: the current `colors.ts` unchanged (`SceneColors`, `readSceneColors`, `parseColor`).

- [ ] **Step 1: Write the failing check** `scripts/pillar-stage-data-check.mjs` (register the extension-less loader and use dynamic imports, as `it-support-data-check.mjs` does): `makeCameraPath` with three keyframes returns the first pose at 0 and NaN, the last at 1 and 5, passes through each keyframe exactly at its `at`, and is continuous (no step over 0.5 units per 0.001 for a gentle path); `projectToNdc` puts a point at the camera target at `[-view.shiftX, 0, depth>0]`, puts a point behind the camera at depth ≤ 0, and is symmetric in x for mirrored points when `shiftX` is 0; `pillarIndexAt(0, 5, {wholeEnd:.08,dissectEnd:.10,expandEnd:.90})===-1`, `(0.10)===0`, `(0.89)===4`, `(0.90)===-1`, `(NaN)===-1`.
- [ ] **Step 2: Run** `node scripts/pillar-stage-data-check.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** `src/lib/pillar-stage.ts`; make `src/lib/it-support.ts` build its `cameraAt` with `makeCameraPath(keyframes)`, its `projectToNdc` as a wrapper over the shared one with `sceneView`, and its `pillarAt` over `pillarIndexAt`, keeping every existing export and value.
- [ ] **Step 4: Run** `node scripts/pillar-stage-data-check.mjs` and `node scripts/it-support-data-check.mjs`. Expected: `PILLAR_STAGE_DATA_PASS` and `IT_SUPPORT_DATA_PASS`.
- [ ] **Step 5: Extract the stage.** Move the generic parts of `engine.ts` into `webgl-stage.ts` and the helpers into `scene-kit.ts`/`scene-colors.ts`; turn `engine.ts` into `scene/build.ts` exporting `itSupportStageConfig: StageConfig` whose `build` creates the backbone, hero field, hubs and the five clusters (the code that is IT-specific today), and update `control-room.tsx` to call `createWebglStage(node, readSceneColors(node), progress, itSupportStageConfig)`.
- [ ] **Step 6: Verify no behaviour change.** `npm run build`, start `node scripts/work-static-preview.cjs`, run `node scripts/it-support-qa.cjs` (all sections, both themes) and `node scripts/marketing-widget-qa.cjs`. Expected: `IT_SUPPORT_QA_PASS` and `MARKETING_WIDGET_QA_PASS`; `npx tsc --noEmit` and `npx eslint` on changed `src` files clean.
- [ ] **Step 7: Commit** `refactor(stage): extract shared pillar-stage math and WebGL lifecycle`.

### Task 2: Shared React stage tree and shared QA suite

**Files:**
- Create: `src/components/pillar-stage/{pillar-experience.tsx,pillar-overlays.tsx,pillar-rail.tsx,scene-loader.tsx,stage-runtime.tsx,pillar-stage.css}`, `scripts/lib/stage-qa-helpers.cjs`, `scripts/lib/pillar-stage-suite.cjs`
- Modify: `src/components/it-support/{it-support-experience.tsx,it-support-runtime.tsx (delete),control-room-loader.tsx (delete),pillar-overlay.tsx (delete),pillar-rail.tsx (delete),it-support.css}`, `src/app/specialisms/[slug]/page.tsx` (use `StageRuntime`), `scripts/it-support-qa.cjs` (becomes a thin config), `scripts/ci-browser.cjs`

**Interfaces:**
- Consumes: Task 1's `createWebglStage`, `StageConfig`.
- Produces: `type PillarCopy = Readonly<{id: string; label: string; kicker: string; hook: string; line: string}>`; `type StageContent = Readonly<{rootId: string; headingText: string; kicker: string; heroHeadline: readonly [string, string]; closingLine: string; conceptNote: string; pillars: readonly PillarCopy[]; window: StageWindow; scrollLength: string; posterLabel: string}>`; `PillarExperience(props: {content: StageContent; Poster: ComponentType; Art: ComponentType<{id: string}>; Scene: ComponentType<SceneProps>}): JSX.Element` where `type SceneProps = {progress: {current: number}; onFail: () => void}` (renders exactly today's `ItSupportExperience` tree: `h1#specialism-heading` visually hidden, static tree with poster, `.ps-pillar-row`s and finale, or the fly stage with `.ps-stage__scene[data-control-room]`, scrim, hero with cue, overlays, rail, closing; WebGL-failure fallback with scroll preservation and `release()`; `data-render-fallback`, `data-widget-mode`, `data-scroll-anchor`); `createSceneLoader(importer: () => Promise<{default: ComponentType<SceneProps>}>): ComponentType<SceneProps>` (the `dynamic(..., {ssr: false})` with the chunk-failure `.catch` that calls `onFail`); `StageRuntime({children})` (= `ScrollRuntime requireWebgl`).
- **Class rename:** every `it-` class prefix in the shared tree becomes `ps-` (`ps-hero`, `ps-hero--stage`, `ps-hero__headline`, `ps-hero__cue`, `ps-overlay*`, `ps-rail*`, `ps-closing*`, `ps-stage__scene/__canvas/__scrim`, `ps-finale*`, `ps-pillar-row*`, `ps-pillars`, `ps-poster`); the section id stays the page's `rootId` (`it-support`). Apply the rename mechanically to the CSS, TSX and `scripts/it-support-qa.cjs`.
- QA: `scripts/lib/stage-qa-helpers.cjs` exports the helpers now inline in `it-support-qa.cjs` (`open`, `setTheme`, `overflow`, `waitMode`, `debug`, `settle`, `canvasShot`, `diffPixels`, `frames`, `backdropContrast`, `meanLum`, `goProgress`), parameterised by `{origin, rootId}`. `scripts/lib/pillar-stage-suite.cjs` exports `runPillarStageSuite(config)` running sections 1 to 6 exactly as `it-support-qa.cjs` does today, with `config = {name, path, rootId, h1, labels, hooks, lines, closingLine, conceptNote, ctaHref, expectedDrawCalls, budget: {perCluster, total, drawCalls}, only: string | undefined, outputDir, pagerPrev: string, extra?: (ctx) => Promise<void>}`; it prints `<NAME>_QA_PASS`. `it-support-qa.cjs` becomes a config call printing `IT_SUPPORT_QA_PASS`.

- [ ] **Step 1: Capture the baseline.** With the Task 1 build served, run `node scripts/it-support-qa.cjs`; Expected: `IT_SUPPORT_QA_PASS`. This is the characterisation test for the refactor.
- [ ] **Step 2: Write the failing check.** Create `scripts/lib/pillar-stage-suite.cjs` and the thin `scripts/it-support-qa.cjs` config first, with the new `ps-` selectors and `__stageDebug`. Run `node scripts/it-support-qa.cjs`. Expected: FAIL (selectors `.ps-*` not found: the app still renders `.it-*`).
- [ ] **Step 3: Implement** the shared components and CSS; make `it-support-experience.tsx` a thin wrapper `<PillarExperience content={itSupportContent} Poster={StaticPoster} Art={PillarArt} Scene={ItSupportScene} />` where `ItSupportScene = createSceneLoader(() => import("./control-room"))`; switch `page.tsx` to `StageRuntime` for IT Support; delete the files listed under Modify.
- [ ] **Step 4: Rebuild and run** `node scripts/it-support-qa.cjs`, `node scripts/specialisms-p2c-qa.cjs`, `node scripts/marketing-widget-qa.cjs`, `node scripts/hero-visual-smoke.cjs`, `node scripts/all-pages-theme-qa.cjs`. Expected: all pass; screenshots of IT Support in both themes at 1440×900 look identical to before (inspect two).
- [ ] **Step 5: Commit** `refactor(stage): shared React stage tree and QA suite; IT Support on top`.

### Task 3: Events data, route and static experience

**Files:**
- Create: `src/lib/events.ts`, `scripts/events-data-check.mjs`, `src/components/events/{events-experience.tsx,static-poster.tsx,pillar-art.tsx}`, `scripts/events-qa.cjs`
- Modify: `src/lib/specialisms.ts` (slug union + entry index 10), `src/lib/specialisms-directory.ts`, `src/components/aiwa-specialisms.tsx`, `src/lib/footer-navigation.ts` ("Events Orchestration" → `/specialisms/events`), `src/app/specialisms/[slug]/page.tsx` (bespoke events branch: `StageRuntime`, `EventsExperience`, metadata, JSON-LD; `sports` canonical → `/specialisms/events`), `scripts/specialisms-p2c-qa.cjs`, `scripts/hero-visual-smoke.cjs`, `.github/workflows/verify-static-export.yml`, `scripts/ci-browser.cjs` (register `events-qa.cjs` with patterns for `src/components/(widget-kit|pillar-stage|events)/`, `src/lib/(widget-kit|pillar-stage|events).ts`, `src/app/specialisms/`, `scripts/(events|lib)`)

**Interfaces:**
- Produces (`events.ts`): `type EventPillarId = "plan" | "brand" | "esports" | "production" | "coverage"`; `eventPillars: readonly PillarCopy[]` (copy and kickers per Global Constraints); `eventsContent: StageContent` (`rootId: "events"`, `headingText: "Events"`, kicker, hero, closing line, note, `window`, `scrollLength: "800%"`); `beatHz = 2`, `flashRatesHz: readonly number[]` (every blink/pulse/sweep rate the scene uses, each ≤ 3); `eventClusterCenters: readonly Vec3[]` (z strictly decreasing, spacing between 10 and 20, x swinging both sides, builder's choice of a distinct curve from IT Support); `eventsCameraAt = makeCameraPath(...)` (hero, a dwell per cluster at the centre of its slice, pull-back); `eventsView: SceneView`, `eventsBudget: SceneBudget` (`{instancesPerCluster: 500, totalInstances: 2400, drawCalls: 14, maxDpr: 1.5}`); `eventClusterInstanceCounts: readonly number[]` (5, each ≤ 500, sum ≤ 2400; set after Task 5); `eventsPillarAt`.
- Route: slug `"events"`, index 10, accent `#c3eb6a`, `position: "BRING PEOPLE TOGETHER."`, `title: "Event planning, creative production and orchestration."`; metadata title in the IT Support style; JSON-LD `serviceType` ["Event planning","Branded experiences","Esports event orchestration","Event production and coordination","Event coverage and content"]. `events-qa.cjs` is a config call to `runPillarStageSuite` with `name: "EVENTS"`, `rootId: "events"`, `pagerPrev: "/specialisms/it-support"`.

- [ ] **Step 1: Write the failing checks.** `events-data-check.mjs` asserts: five pillars with the exact ids, labels, kickers, hooks and lines; hero, closing line, note; `window` equals `{wholeEnd:0.08, dissectEnd:0.10, expandEnd:0.90}`; no text (labels, hooks, lines, hero, closing, note) matches `/[0-9%]|ticket|venue|cater|audio.?visual|\bav\b|staffing|sponsor|attendance|sold.?out|guest|award|aquapetro|logo|score|winner|champion|prize/i`; `beatHz <= 3` and every `flashRatesHz` entry ≤ 3; cluster centres, `eventsCameraAt` continuity (< 0.75 per 0.001), camera near each cluster at its slice centre (target within 0.5, position within 12), pull-back farther from the centroid than any pillar, and the framing check (all five centres inside |x| ≤ 0.85, |y| ≤ 0.78 at aspects 16:9, 4:3, 1366/768, 900/700 via `projectToNdc`); `eventsBudget` values. `events-qa.cjs` runs the shared suite. Update `specialisms-p2c-qa.cjs` (add `["events","EVENTS",0]`, a bespoke branch like IT Support's, the pager and href arrays `["/specialisms/creatives","/specialisms/marketing","/specialisms/tech","/specialisms/it-support","/specialisms/events","#"]`, the `sports` canonical assertion, `routes` count) and `hero-visual-smoke.cjs`.
- [ ] **Step 2: Run** `node scripts/events-data-check.mjs`; then `npm run build`, serve, `EVENTS_QA_ONLY=1 node scripts/events-qa.cjs` and `node scripts/specialisms-p2c-qa.cjs`. Expected: FAIL (module missing; route 404).
- [ ] **Step 3: Implement** the data, the route wiring, the static poster (an original SVG of a venue: stage, beams, crowd arcs, screens, camera frames) and five pillar motifs echoing the clusters (blueprint, arch gate, arena screens, truss with beams, viewfinder) with no text inside the SVGs, and `EventsExperience` as a thin `PillarExperience` wrapper whose `Scene` is a temporary no-op until Task 4 (record this in the ledger).
- [ ] **Step 4: Rebuild and run** the data check, `EVENTS_QA_ONLY=1 node scripts/events-qa.cjs`, `node scripts/specialisms-p2c-qa.cjs`, `node scripts/hero-visual-smoke.cjs`, `node scripts/all-pages-theme-qa.cjs`. Expected: all pass. Inspect static screenshots (390 and 320, both themes).
- [ ] **Step 5: Commit** `feat(events): route, data and static experience`.

### Task 4: Fly shell and the engine skeleton

**Files:**
- Create: `src/components/events/{events-scene.tsx,scene/build.ts,scene/shaders.ts}`
- Modify: `src/components/events/events-experience.tsx` (real `Scene` via `createSceneLoader`), `src/components/events/events.css`, `scripts/events-qa.cjs`

**Interfaces:**
- Consumes: `StageConfig`, `createWebglStage`, `readSceneColors`, `eventsCameraAt`, `eventClusterCenters`, `eventsView`, `eventsBudget`.
- Produces: `eventsStageConfig: StageConfig` whose `build` creates (a) the **run-of-show ribbon**: a luminous Catmull-Rom path through the cluster centres with travelling cue pulses; (b) the **crowd field**: points that pulse together at `beatHz` (rate passed as a uniform from `events.ts`, never hard-coded); (c) a hero spotlight cone (one additive beam quad) that widens as the field assembles. In this task the returned `StageScene.clusters` is `[]` and `declaredCounts` is `[]`: the clusters arrive in Task 5, so the suite's cluster sections run only from then.

- [ ] **Step 1: Write the failing check.** Run the shared suite sections 2 and 3 (`EVENTS_QA_ONLY=2`, `=3`): fly shell phases, overlays, rail buttons, aria-current, resize gate; one canvas, non-blank at 0 and 0.5, camera moves, no GL errors, `drawCallsMeasured()` equals the number of meshes built (record the number), loop pauses offscreen, no leaked contexts after five crossings. Configure the suite so cluster-dependent assertions are skipped when `config.clusters === false`.
- [ ] **Step 2: Run** them. Expected: FAIL (no canvas).
- [ ] **Step 3: Implement** the scene entry (`events-scene.tsx` default export mirroring `control-room.tsx`), `build.ts`, the shaders (GLSL ES 1.0, premultiplied output, the beat as `uBeat` derived on the CPU from `beatHz`), and the styles. Hero-phase look: darkness, one spotlight, a crowd assembling into the venue layout.
- [ ] **Step 4: Rebuild and run** `node scripts/events-qa.cjs` (sections 1 to 3), `node scripts/it-support-qa.cjs`, `node scripts/marketing-widget-qa.cjs`. Expected: pass. Inspect screenshots at progress 0, 0.1, 0.5 and 0.95 in both themes.
- [ ] **Step 5: Commit** `feat(events): ogl stage with run-of-show ribbon and crowd`.

### Task 5: The five clusters

**Files:**
- Create: `src/components/events/scene/clusters.ts`
- Modify: `src/lib/events.ts` (`eventClusterInstanceCounts`, `flashRatesHz` final values), `scene/build.ts`, `scene/shaders.ts`, `scripts/events-data-check.mjs`, `scripts/events-qa.cjs` (enable cluster sections)

**Interfaces:**
- Consumes: `StageCluster`, `quadGeometry`, `rng` (Task 1), `eventClusterCenters`.
- Produces: `buildEventClusters(gl: OGLRenderingContext, centers: readonly Vec3[], rates: {beatHz: number; flashRatesHz: readonly number[]}): readonly StageCluster[]`, batched quads (a mesh per motif, at most two draw calls each, total draw calls ≤ 14): 1 **blueprint** (floor-plan lines that draw themselves via a draw-progress attribute: stage footprint, seating arcs, zone outlines; markers drop in); 2 **branded corridor** (glowing arch rings and gates in a row, soft waving banners via vertex displacement, accent-tinted neutral shapes); 3 **arena** (a central stage ringed by large screen quads with scanlines and abstract glyph shapes, tiered crowd discs pulsing at `beatHz`, converging beam quads); 4 **truss rig** (a truss grid with moving-light fixtures sweeping slow beam quads in sequence and a row of cue ticks lighting in order); 5 **viewfinders** (frames with corner brackets, aperture polygons opening and closing, a sliding strip of frames). Every blink, pulse and sweep rate comes from `rates`.

- [ ] **Step 1: Write the failing checks.** Data check: `eventClusterInstanceCounts` has 5 integers each ≤ 500, sum ≤ 2400; `flashRatesHz` non-empty with every entry ≤ 3. Suite section 4 (clusters) for Events: instance counts within budget and equal to `declaredCountsMatch`; five pillar shots non-blank and pairwise different (threshold chosen from a first run and recorded in the ledger); measured draw calls ≤ 14 at every pillar and no GL errors; overlay text and rail contrast ≥ 4.5 at each pillar; a **flash-rate guard**: sample canvas mean luminance 20 times over one second at pillar 2 (arena) and 3 (truss) with scroll held, and assert the number of large luminance swings (> 25% of range) is ≤ 3.
- [ ] **Step 2: Run** the data check and `EVENTS_QA_ONLY=4 node scripts/events-qa.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement** `clusters.ts`, wire it into `build.ts`, set the final counts and rates in `events.ts` (the scene asserts built counts equal the declared ones in debug mode), and add a scrim or camera offset where the visual review shows text collisions; do not shrink the scene.
- [ ] **Step 4: Rebuild and run** all `events-qa.cjs` sections, the data check, `it-support-qa.cjs`. Expected: pass. Inspect all five pillars in both themes at 1440×900 and 1366×768 plus the pull-back.
- [ ] **Step 5: Commit** `feat(events): five venue clusters`.

### Task 6: Fallback and resilience on Events

**Files:**
- Modify: `scripts/events-qa.cjs` (enable sections 5 and 6), `src/components/events/*` and `src/components/pillar-stage/*` only where the tests expose a defect

- [ ] **Step 1: Write the failing check.** Enable shared suite sections 5 and 6 for Events: WebGL unavailable (static tree, `data-render-fallback="webgl"`, no pin), context lost mid-session (static tree, reader's place kept), theme toggled mid-scroll (non-blank before and after, luminance moves the right way, overlay contrast), reload at progress 0.5 restores the same pillar, hash `#events` lands on the stage, reload below the stage returns to the pager, portrait rotation keeps the section in view, hidden tab pauses and resumes, five client navigations away and back leave at most one live context, no-WebGL reload keeps the place, the hero shows and then hides its scroll cue, measured draw calls equal the recorded number at hero and mid-sequence, and a failed scene chunk falls back with no uncaught errors (route-abort the chunk containing `webglcontextlost`).
- [ ] **Step 2: Run** `EVENTS_QA_ONLY=5` and `=6`. Expected: any failure here is a real defect in the shared code or Events (most should pass because the behaviour is shared); watch each new test fail for the right reason where it is new.
- [ ] **Step 3: Fix** root causes found, in the shared code where they belong, re-running `it-support-qa.cjs` after any shared change.
- [ ] **Step 4: Run** all of `events-qa.cjs` and `it-support-qa.cjs`. Expected: both pass.
- [ ] **Step 5: Commit** `feat(events): fallback and resilience coverage`.

### Task 7: Regression, docs and PR

**Files:**
- Modify: `docs/current-direction.md` (add "Events Venue of Light" and update the "IT Support" section to say it now runs on the shared `pillar-stage` modules), `docs/superpowers/specs/2026-12-03-events-venue-of-light-design.md` (status)

- [ ] **Step 1: Run locally** on a fresh build and preview: `npm run lint` (no new errors in changed `src` files; new `.cjs` files may add only the repo's usual `no-require-imports` pattern), `node scripts/pillar-stage-data-check.mjs`, `node scripts/it-support-data-check.mjs`, `node scripts/events-data-check.mjs`, `node scripts/widget-kit-data-check.mjs`, then the whole `node scripts/ci-browser.cjs` in the background (over ten minutes: poll). Expected: every suite passes.
- [ ] **Step 2: Visual review** at 1440×900, 1366×768, 1024×768 and 900×700 (fly) and 390×844 and 320×700 (static), both themes, for Events and one pass of IT Support to confirm the refactor changed nothing visible. State real-device and live-preview gaps honestly.
- [ ] **Step 3: Update the docs** and the PR description (scope, decisions including the refactor and its safety net, tests, visual evidence and gaps, risks, open items: copy approval, no mobile WebGL, Branding still to build).
- [ ] **Step 4: Commit and push** to `claude/upbeat-cerf-t04sav`, open a draft PR, subscribe, then watch CI at the current head and fix root causes.

## Self-review notes

- Spec coverage: shared scaffolding and IT Support refactor (T1, T2); route, wiring, sports canonical, footer link, static fallback, copy and banned terms (T3); stage, ribbon, crowd, beat (T4); five clusters, budgets, photosensitivity (T5); WebGL failure, chunk failure, theme, reload, hash, rotation, hidden tab, leaks (T6); tests, docs, visual review (T3 to T7).
- Names consistent across tasks: `PillarCopy`, `StageContent`, `PillarExperience`, `SceneProps`, `createSceneLoader`, `StageRuntime`, `StageConfig`, `StageCluster`, `createWebglStage`, `makeCameraPath`, `projectToNdc`, `pillarIndexAt`, `__stageDebug`, `ps-` classes, `runPillarStageSuite`.
- Not planned, per the spec's non-goals: mobile WebGL, sound, real-event media, changes to Development, new dependencies.
