# IT Support "Control Room" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/specialisms/it-support`: a pinned, scroll-driven WebGL "Control Room" (one 3D cluster per service pillar) with a complete static fallback.

**Architecture:** A bespoke page built on the widget kit (`ScrollRuntime`, `PinnedStage`, `useStage`, scroll anchoring). Scroll progress is written to the DOM by `PinnedStage` (overlay text and pillar buttons are DOM/CSS-driven) and passed to an `ogl` scene through a new optional `onProgress` prop. The scene is loaded only in fly mode and falls back to the static tree if WebGL is unavailable or the context is lost.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, `ogl` 1.0.11 + `gsap` 3.15.1 + `lenis` 1.3.27 (all already pinned), Playwright QA scripts.

**Spec:** `docs/superpowers/specs/2026-12-03-it-support-control-room-design.md`. Read `AGENTS.md`, `DESIGN_SYSTEM.md`, `docs/ci-policy.md`, `docs/current-direction.md` (the "Specialism widget kit and Marketing" section) and `node_modules/next/dist/docs/` before writing code. Study `src/components/widget-kit/*`, `src/components/marketing/campaign-anatomy.tsx` and `src/components/development/ink-field.tsx` (the WebGL lifecycle pattern to follow).

## Global Constraints

- Static Cloudflare Pages export (`output: "export"`); `/specialisms/it-support` needs static params. No new dependencies; no three.js. `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 stay pinned exactly.
- Fly mode only at ≥900px wide AND ≥700px tall (`WIDGET_WIDE_QUERY`) with motion allowed; SSR and first client render are "static". WebGL code loads by dynamic import in fly mode only.
- WebGL lifecycle as in `ink-field.tsx`: `try/catch` around `Renderer` creation, `antialias:false`, DPR capped at 1.5, pause via `IntersectionObserver` and `visibilitychange`, `ResizeObserver`, full disposal and `loseContext()` on unmount.
- Content is owner-confirmed only. Not offered, must not appear: helpdesk or device support, office networks or cabling, response-time or uptime promises, 24/7 cover, named certifications or partner tiers. No digits, metrics, client deployments, or security-badge imagery (shields, padlocks, "compliant") anywhere in the page's copy or art. Monitoring visuals are abstract glyphs.
- Pillar copy (proposals pending owner approval): 1 "Built on solid ground." / "Hosting, deployment and ongoing operations."; 2 "Your name. Your inbox." / "Business mailboxes and dedicated environments, set up and migrated."; 3 "Always up to date." / "Updates, troubleshooting and improvements, scope agreed up front."; 4 "Look before we leap." / "We assess what you have before recommending changes."; 5 "One screen. Every site." / "Central monitoring of sensors, power and video." Closing line "Terms agreed for each engagement." Note "Conceptual illustration, not client deployment media." Hero headline "KEEP BUSINESS MOVING." with italic emphasis on "MOVING".
- Typography and tokens per `DESIGN_SYSTEM.md`: canonical `--type-display-*` roles (no route-local clamps), paper tokens `--aiwa-paper*`, page accent `#71b9d3` as `--spec-accent`. Both themes. 320px to wide desktop, no horizontal overflow. Touch targets ≥44px; visible focus.
- Stage window: `{wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90}` (builder may nudge slightly for the camera path); scroll length `"800%"`.
- Do not modify `src/components/development/*`. Update existing QA scripts in place; never weaken them. Do not commit until a task's checks pass. No model identifiers in commits or PR text. Do not commit `test-artifacts/`.

## Review Focus

1. WebGL unavailable or context lost in fly mode: the same five pillars must still render (static tree), with no page errors and no leaked pin. (Task 6)
2. Render loop runs offscreen, in a hidden tab, or after unmount; resizing across 900×700 repeatedly leaves more than one canvas or live GL context. (Tasks 4 and 6)
3. Theme toggled mid-sequence: scene recolours and stays visible and legible in both themes, never a blank canvas. (Task 6)
4. Reload, URL hash, or rotation while inside the pinned zone must keep the reader's place and the right pillar. (Task 6)
5. Mid-range laptop budget: instance and draw-call budgets respected at every pillar. (Tasks 1 and 5)

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/it-support.ts` | Pillars, copy, stage window, cluster centres, budgets, pure `cameraAt` and `pillarAt` |
| `scripts/it-support-data-check.mjs` | Pure data and math check |
| `src/components/it-support/it-support-experience.tsx` | Client root: static tree or fly stage; falls back to static on GL failure |
| `src/components/it-support/{static-poster,pillar-art}.tsx` | Original SVG poster and five pillar motifs (static tree) |
| `src/components/it-support/{pillar-overlay,pillar-rail}.tsx` | DOM overlays and keyboard buttons driven by the stage |
| `src/components/it-support/control-room-loader.tsx` | Dynamic import of the scene, mounts it into the stage |
| `src/components/it-support/scene/{engine,shaders,clusters,colors}.ts` | `ogl` scene: renderer lifecycle, shaders, five clusters, theme colours |
| `src/components/it-support/it-support.css` | Page styles |
| `scripts/it-support-qa.cjs` | Browser QA, registered in `scripts/ci-browser.cjs` |

### Task 1: Pure data and camera math

**Files:**
- Create: `src/lib/it-support.ts`, `scripts/it-support-data-check.mjs`

**Interfaces:**
- Produces:
  - `type PillarId = "cloud" | "email" | "apps" | "review" | "monitor"`; `type Pillar = Readonly<{id: PillarId; label: string; kicker: string; hook: string; line: string}>`; `const pillars: readonly Pillar[]` (length 5, labels `CLOUD & HOSTING`, `BUSINESS EMAIL`, `APPLICATION CARE`, `SYSTEMS REVIEW`, `CONNECTED MONITORING`; `kicker` is `01 / 05` … `05 / 05`)
  - `const itWindow: StageWindow` (from `@/lib/widget-kit`); `const closingLine`, `const conceptNote`, `const heroHeadline: readonly [string, string]` (`["KEEP BUSINESS", "MOVING."]`)
  - `type Vec3 = readonly [number, number, number]`; `const clusterCenters: readonly Vec3[]` (5, z strictly decreasing, consecutive distance between 10 and 20, x swinging left/right like an S-curve); `type CameraPose = Readonly<{position: Vec3; target: Vec3}>`; `cameraAt(p: number): CameraPose` (pure, continuous, NaN → pose at 0, clamps to 0..1)
  - `pillarAt(p: number): number` (index 0..4, or −1 outside the pillar range; wraps `activeIndexAt(p, 5, itWindow.dissectEnd, itWindow.expandEnd)`)
  - `const sceneBudget = {instancesPerCluster: 400, totalInstances: 1800, drawCalls: 12, maxDpr: 1.5}`

- [ ] **Step 1: Write the failing check** `scripts/it-support-data-check.mjs` (register the loader and import dynamically, as `widget-kit-data-check.mjs` does) asserting: five pillars with the exact ids, labels and kickers above; every `hook` and `line` is non-empty, matches the Global Constraints copy exactly, and no pillar copy, `closingLine` or `conceptNote` matches `/[0-9%]|help ?desk|24\/7|uptime|\bsla\b|certif|\btier|guarantee|complian|shield|padlock|response time/i` (kickers excluded); `itWindow` equals `{wholeEnd:0.08, dissectEnd:0.10, expandEnd:0.90}`; `pillarAt(0)===-1`, `pillarAt(0.10)===0`, `pillarAt(0.89)===4`, `pillarAt(0.90)===-1`, `pillarAt(NaN)===-1`; `clusterCenters` z strictly decreasing with consecutive distances in [10, 20]; `cameraAt` is continuous (for p stepping 0.001 over 0..1 consecutive positions are < 0.6 apart); at `progressForIndex(i,5,0.10,0.90)` the camera target is within 0.5 of `clusterCenters[i]` and the camera position is within 12 of it; `cameraAt(NaN)` deep-equals `cameraAt(0)`, `cameraAt(5)` deep-equals `cameraAt(1)`; at p=1 the camera is farther from the scene centroid than at any pillar's centre (pull-back); `sceneBudget` values as above and `sceneBudget.instancesPerCluster*5 >= sceneBudget.totalInstances`.
- [ ] **Step 2: Run** `node scripts/it-support-data-check.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** `src/lib/it-support.ts`. Camera: Catmull-Rom (or eased linear) through waypoints with a dwell near each cluster centre across its pillar slice so the camera is nearly stationary at slice centres; start wide for the hero, finish pulled back. Pick concrete `clusterCenters` and waypoints.
- [ ] **Step 4: Run** the check. Expected: `IT_SUPPORT_DATA_PASS`.
- [ ] **Step 5: Commit** `feat(it-support): pillar data and camera math`.

### Task 2: Route, wiring and the static experience

**Files:**
- Create: `src/components/it-support/{it-support-experience.tsx,static-poster.tsx,pillar-art.tsx,it-support.css}`, `scripts/it-support-qa.cjs`
- Modify: `src/lib/specialisms.ts` (slug union + entry), `src/lib/specialisms-directory.ts` (IT Support href), `src/components/aiwa-specialisms.tsx` (IT Support link), `src/app/specialisms/[slug]/page.tsx`, `scripts/specialisms-p2c-qa.cjs`, `scripts/hero-visual-smoke.cjs`, `.github/workflows/verify-static-export.yml` (route check), `scripts/ci-browser.cjs` (register `["it-support-qa.cjs",false,[/^src\/components\/(widget-kit|it-support)\//,/^src\/lib\/(widget-kit|it-support)\.ts$/,/^src\/app\/specialisms\//,/^scripts\/it-support/]]`)

**Interfaces:**
- Consumes: `pillars`, `closingLine`, `conceptNote`, `heroHeadline` (Task 1); `useScrollRuntime().mode` from `@/components/widget-kit/scroll-runtime`.
- Produces: `ItSupportExperience(): JSX.Element` rendering `<section id="it-support" className="it-support" data-scroll-anchor="" data-widget-mode="static|fly">`; the static tree has `.it-poster` (SVG, `role="img"` with a label), five `.it-pillar-row[data-pillar-id]` (each: `[data-pillar-label]`, `.it-pillar-row__hook`, `.it-pillar-row__line`, a small SVG motif) and `.it-finale` (closing line, `a[href="/contact#enquiries"]`, concept note). QA helpers in `scripts/it-support-qa.cjs`: `open(browser,{width,height,scheme,reduced,path})`, `setTheme`, `waitMode`, `settle`, `goProgress` (same shapes as `marketing-widget-qa.cjs`); sections run singly with `IT_QA_ONLY=<n>`.
- Route wiring: slug `"it-support"`, `index: 9`, accent `#71b9d3`, `name:"IT Support"`, `position:"KEEP BUSINESS MOVING."`, `title:"Practical technical support for connected business operations."`; page treats it as a bespoke page (like Development): `isItSupport` renders `<ItSupportExperience/>` inside `ScrollRuntime`, skips the generic template, keeps the shared pager, `h1#specialism-heading` (visually hidden is fine) with text "IT Support", canonical `/specialisms/it-support`, JSON-LD `Service` with `serviceType` ["Cloud and hosting support","Business email hosting","Application maintenance","Systems review","Connected monitoring"], and `generateMetadata` title/description in the style of the Development entry.

- [ ] **Step 1: Write failing QA.** In `scripts/it-support-qa.cjs` section 1 (390×844 and 320×700, light and dark): `#it-support[data-widget-mode="static"]`; `.it-poster` present with an accessible name; `.it-pillar-row` labels equal the five `label`s in order; each row's hook and line text equal the config; every row has an `svg`; `.it-finale` has the closing line, `a[href="/contact#enquiries"]`, and the concept note; `h1#specialism-heading` text is "IT Support"; no horizontal overflow; no page errors; 1440×900 with `reduced:true` is `static`. In `specialisms-p2c-qa.cjs`: add `["it-support","IT SUPPORT",0]` to `records`; add a bespoke branch (like `tech`'s, then `continue`) asserting h1 text, `Service` schema name includes "it support", canonical ends `/specialisms/it-support`, two pager links, no overflow; change the three href arrays (directory, homepage here and in `hero-visual-smoke.cjs`) to `["/specialisms/creatives","/specialisms/marketing","/specialisms/tech","/specialisms/it-support","#","#"]`; bump the `routes:` count.
- [ ] **Step 2: Run** (`npm run build`, then `node scripts/work-static-preview.cjs` in the background, then `IT_QA_ONLY=1 node scripts/it-support-qa.cjs` and `node scripts/specialisms-p2c-qa.cjs`). Expected: FAIL (404 or missing section).
- [ ] **Step 3: Implement** the route wiring and the static tree. The SVG poster is a composed original network illustration (five clusters joined by a backbone) using theme tokens and `--spec-accent`; the five pillar motifs echo the 3D clusters (rack slabs, envelopes, module grid with patch wave, scanning ring over nodes, panel wall with glyph indicators) with no numbers or badge imagery. Add `specialisms/it-support` to the workflow's route loop.
- [ ] **Step 4: Rebuild and run** the QA suites above plus `node scripts/hero-visual-smoke.cjs` and `node scripts/all-pages-theme-qa.cjs`. Expected: `IT_SUPPORT_QA_PASS` (sections so far), `AIWA_SPECIALISMS_P2C_PASS`, hero smoke and theme QA pass. Inspect static screenshots in both themes at 390 and 320.
- [ ] **Step 5: Commit** `feat(it-support): route and static experience`.

### Task 3: Fly shell: stage, overlays and pillar buttons

**Files:**
- Create: `src/components/it-support/{pillar-overlay.tsx,pillar-rail.tsx}`
- Modify: `it-support-experience.tsx`, `it-support.css`, `scripts/it-support-qa.cjs`

**Interfaces:**
- Consumes: `PinnedStage`, `useStage`, `ScrollRuntime` mode, `itWindow`, `pillars`.
- Produces: in fly mode `#it-support[data-widget-mode="fly"]` contains `.kit-stage-wrap > PinnedStage#it-support-stage` (`scrollLength="800%"`, `window={itWindow}`, `layerCount={5}`) holding: `.it-hero` (headline), five `.it-overlay[data-layer-index]` (hook + line, visible only when active), `.it-rail` with five `button[data-layer-jump]` inside `li[data-layer-index]` (label text; `aria-current` is set by the stage), `.it-closing` (closing line + CTA, visible in the reassemble phase), and an empty `div[data-control-room]` that Task 4 mounts the canvas into (styled with tokens so the stage looks intentional meanwhile). The fly tree contains no `.it-pillar-row` (each text once).

- [ ] **Step 1: Write failing QA** (section 2, 1440×900, both themes, `?widgetdebug`): mode `fly`; exactly one `[data-widget-stage]`; at progress 0 phase `whole` and `.it-hero` visible; at `progressForIndex(i,5,0.10,0.90)` for i in 0..4 `data-active-layer` equals i, phase `expand`, exactly one `.it-overlay` is visible (computed opacity > 0.9) and it shows pillar i's hook; at 0.95 phase `reassemble` and `.it-closing` visible; `[data-layer-index][data-active]` count is 2; five `button[data-layer-jump]` are real buttons, focusing chip 3 and pressing Enter makes `data-active-layer` "3" after `settle`, `aria-current="true"` on that chip; each pillar label appears once in the accessibility tree (`getByRole("button",{name})` count 1) and no `.it-pillar-row` exists; resize to 600×900 returns the static tree with `__widgetDebug.triggers()===0` and `lenis()===false`, and back to 1440×900 restores the stage with 1 trigger; the 900×700 / 1440×699 / 899×700 gate. No page errors.
- [ ] **Step 2: Run** `IT_QA_ONLY=2 node scripts/it-support-qa.cjs`. Expected: FAIL (no stage).
- [ ] **Step 3: Implement** the fly branch of `ItSupportExperience` and the two components (overlays and rail are pure DOM/CSS driven by `[data-active]` and `--stage-p`; no React state per frame). The rail's buttons call `useStage().jumpToLayer(i)`.
- [ ] **Step 4: Rebuild and run** `node scripts/it-support-qa.cjs` and `node scripts/marketing-widget-qa.cjs` (kit still green). Expected: both pass. Inspect screenshots (both themes, 1440×900, 1366×768): headline and overlays never collide with the header or rail.
- [ ] **Step 5: Commit** `feat(it-support): pinned stage, overlays and pillar buttons`.

### Task 4: Scene engine, backbone and camera

**Files:**
- Create: `src/components/it-support/control-room-loader.tsx`, `scene/{engine.ts,shaders.ts,colors.ts}`
- Modify: `src/components/widget-kit/pinned-stage.tsx` (optional `onProgress`), `it-support-experience.tsx`, `it-support.css`, `scripts/it-support-qa.cjs`

**Interfaces:**
- Consumes: `cameraAt`, `clusterCenters`, `sceneBudget` (Task 1); `data-control-room` host (Task 3).
- Produces: `PinnedStage` gains `onProgress?: (p: number) => void` (called inside `write`, same value as `--stage-p`); `scene/colors.ts`: `type SceneColors = Readonly<{bg: readonly [number,number,number]; ink: readonly [number,number,number]; accent: readonly [number,number,number]; additive: boolean}>` and `readSceneColors(host: HTMLElement): SceneColors` (reads `--aiwa-paper`, `--aiwa-paper-ink`, `--spec-accent`; `additive` true in dark theme, false in light); `scene/engine.ts`: `createControlRoom(host: HTMLElement, colors: SceneColors): ControlRoom | null` where `type ControlRoom = {setProgress(p: number): void; setColors(c: SceneColors): void; dispose(): void; readonly frames: number}` (returns `null` if `Renderer` creation or `getContext` fails); `ControlRoomLoader` (client, `next/dynamic` with `ssr:false`) mounting the scene into `[data-control-room]` with props `{progressRef: {current: number}; onFail: () => void}`. Under `?itdebug` the engine sets `window.__itDebug = {frames(): number, canvases(): number, created(): number, disposed(): number, drawCalls(): number, glErrors(): number}`.
- Engine contents in this task: renderer lifecycle exactly per Global Constraints, a glowing backbone curve through `clusterCenters` with pulses travelling along it, a hero particle field that assembles into the network over progress 0–0.08, camera from `cameraAt`, pointer parallax only for `(pointer:fine)`, theme recolour via a `MutationObserver` on `document.documentElement` class.

- [ ] **Step 1: Write failing QA** (section 3, 1440×900, `?widgetdebug&itdebug`, both themes): exactly one `canvas` inside `[data-control-room]`, `aria-hidden="true"`; `__itDebug.frames()` increases between two samples 400ms apart while the stage is in view; the canvas screenshot is not blank (more than 20 distinct quantized colours and luminance standard deviation above a small threshold; decode the PNG with `pngjs` if it is already a devDependency, otherwise add the in-page `?itdebug` readback via `preserveDrawingBuffer`, and record the choice in the ledger); `glErrors()===0`; the camera moves: screenshots at progress 0 and 0.2 differ; `drawCalls()<=12`; after scrolling past the section (finale in view) `frames()` stops increasing over 600ms, and resumes when scrolled back; after 5 round trips across the 900×700 gate `canvases()<=1` and `created()-disposed()<=1`.
- [ ] **Step 2: Run** `IT_QA_ONLY=3 node scripts/it-support-qa.cjs`. Expected: FAIL (no canvas).
- [ ] **Step 3: Implement** the files above. Shaders in `shaders.ts` as template strings; keep instancing and draw calls within `sceneBudget`. The loader reads progress from a ref updated by `PinnedStage`'s `onProgress`; the engine renders only while visible and the tab is visible.
- [ ] **Step 4: Rebuild and run** `node scripts/it-support-qa.cjs` and `node scripts/marketing-widget-qa.cjs`. Expected: both pass. Inspect screenshots at progress 0, 0.1, 0.5 and 0.95 in both themes (headless software GL is slow: allow generous waits, do not assert frame rate).
- [ ] **Step 5: Commit** `feat(it-support): ogl control room engine, backbone and camera`.

### Task 5: The five clusters

**Files:**
- Create: `src/components/it-support/scene/clusters.ts`
- Modify: `src/lib/it-support.ts` (add `clusterInstanceCounts`), `scene/engine.ts`, `scene/shaders.ts`, `scripts/it-support-data-check.mjs` (budget assertions), `scripts/it-support-qa.cjs`

**Interfaces:**
- Consumes: `engine.ts` scene graph (Task 4), `clusterCenters`, `sceneBudget`.
- Produces: `type Cluster = {root: Transform; instances: number; update(time: number, local: number, active: boolean): void; dispose(): void}` and `buildClusters(gl: OGLRenderingContext, centers: readonly Vec3[], colors: SceneColors): readonly Cluster[]` (index = pillar): 1 rising stack of breathing server slabs; 2 envelope quads streaming along curved paths into a gate; 3 grid of module cubes with a patch wave that sweeps and recolours them; 4 scanning ring over a loose node scatter, nodes it passes connect with fading edges; 5 wall of small emissive panels with blinking indicators around one large panel (glyph shapes only, never numbers). `local` is 0..1 progress within the pillar's slice; `active` is true while the pillar is current. Each cluster's `instances <= sceneBudget.instancesPerCluster` and the sum `<= sceneBudget.totalInstances`; each motif uses at most two draw calls.

- [ ] **Step 1: Write failing checks.** Data check: export and assert `clusterInstanceCounts` (an array of 5 numbers defined in `it-support.ts` and used by `buildClusters`) each `<= 400` and summing `<= 1800`. QA (section 4, 1440×900, both themes): at each pillar's centre progress the canvas is not blank and the five pillar screenshots are pairwise visibly different (mean absolute pixel difference above a threshold chosen from a first run, recorded in the ledger); `drawCalls()<=12` and `glErrors()===0` at every pillar; the active pillar's overlay text is not covered by bright scene pixels (sample the overlay's rect: scene luminance behind it stays within a contrast-safe range in both themes, or a scrim is present).
- [ ] **Step 2: Run** the data check and `IT_QA_ONLY=4 node scripts/it-support-qa.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement** `buildClusters` and wire it into the engine (clusters update from `setProgress`; inactive clusters idle at low cost or are skipped when far from the camera). Colours come from `SceneColors`; light theme uses ink-style normal blending, dark uses additive glow.
- [ ] **Step 4: Rebuild and run** all `it-support-qa.cjs` sections, the data check and `node scripts/marketing-widget-qa.cjs`. Expected: all pass. Inspect all five pillars in both themes at 1440×900 and 1366×768; fix any overlay/scene collision with a scrim or camera offset, not by shrinking the scene.
- [ ] **Step 5: Commit** `feat(it-support): five service clusters`.

### Task 6: Fallback and resilience

**Files:**
- Modify: `it-support-experience.tsx`, `control-room-loader.tsx`, `scene/engine.ts`, `scripts/it-support-qa.cjs`

**Interfaces:**
- Consumes: `createControlRoom` returning `null`, `ControlRoomLoader.onFail`, scroll anchoring from the kit (`data-scroll-anchor`, `remapScroll`).
- Produces: `ItSupportExperience` shows the static tree whenever fly mode's scene fails (creation returns `null`, or `webglcontextlost` fires): it keeps a `failed` flag, unmounts the stage (killing the pin) and sets `data-widget-mode="static"` plus `data-render-fallback="webgl"`. A lost context is not restored in-session.

- [ ] **Step 1: Write failing QA** (section 5, `?widgetdebug&itdebug`): **(a)** with an init script making `HTMLCanvasElement.prototype.getContext` return `null` for `webgl`/`webgl2`, at 1440×900 the section ends up `data-widget-mode="static"` with `data-render-fallback="webgl"`, the five `.it-pillar-row`s, the poster, the finale and `__widgetDebug.triggers()===0`, no page errors; **(b)** with a working context, calling `loseContext()` on the canvas's `WEBGL_lose_context` switches to the same static tree within 2s with no page errors and no scroll jump past the section; **(c)** theme toggled at progress 0.5 (both directions): canvas non-blank before and after, mean canvas luminance changes in the expected direction, overlay contrast ≥ 4.5 for the hook and line text; **(d)** reload at progress 0.5 keeps `data-active-layer` consistent with the restored scroll; load with `#it-support` lands on the stage at the top; reload below the stage returns to the pager (kit anchoring); rotating 1024×768 → 768×1024 and back keeps the section in view; **(e)** hidden tab: emulate `visibilitychange` with `document.hidden` true, frames stop and resume; **(f)** unmount leaves no leaked GL: after navigating client-side to `/specialisms/marketing` and back five times, `canvases()<=1`, `created()-disposed()<=1`.
- [ ] **Step 2: Run** `IT_QA_ONLY=5 node scripts/it-support-qa.cjs`. Expected: FAIL on (a) and (b) first.
- [ ] **Step 3: Implement** the failure path and any lifecycle fixes the tests expose (find the root cause of each; do not loosen assertions).
- [ ] **Step 4: Rebuild and run** all `it-support-qa.cjs` sections. Expected: `IT_SUPPORT_QA_PASS`.
- [ ] **Step 5: Commit** `feat(it-support): WebGL fallback and resilience`.

### Task 7: Regression, docs and PR

**Files:**
- Modify: `docs/current-direction.md` (add an "IT Support Control Room" section: route, owner-confirmed pillar list and the not-offered list, `ogl` decision, fly gate, fallback behaviour, copy-approval open item, test scripts), `docs/superpowers/specs/2026-12-03-it-support-control-room-design.md` (status → implemented in the follow-up PR)

- [ ] **Step 1: Run locally** with a fresh build and preview: `npm run lint` (no new errors in changed `src` files; new `.cjs` QA scripts may add only the repo's usual `no-require-imports` pattern), `node scripts/it-support-data-check.mjs`, `node scripts/widget-kit-data-check.mjs`, then the whole `node scripts/ci-browser.cjs` (it can take over 10 minutes: run it in the background and poll). Expected: every suite passes.
- [ ] **Step 2: Visual review** at 1440×900, 1366×768, 1024×768, 900×700 (fly) and 390×844, 320×700 (static) in both themes; attach findings to the PR. Note any real-device or live-preview gaps honestly.
- [ ] **Step 3: Update the docs** above and the PR description (scope, decisions, tests, visual evidence and gaps, risks, open items: copy approval, `ogl` instead of three.js, no mobile WebGL, Branding and Events still to build).
- [ ] **Step 4: Commit and push** to `claude/upbeat-cerf-t04sav`, open a draft PR, subscribe, then watch CI at the current head and fix root causes.

## Self-review notes

- Spec coverage: route and wiring (T2), pillar content and copy rules (T1), stage phases and overlays (T3), scene, camera, lifecycle, theme (T4), five clusters and budgets (T5), fallback, lost context, anchoring, hidden tab, leaks (T6), tests, docs and visual review (T1–T7).
- Names are consistent across tasks: `pillars`, `itWindow`, `cameraAt`, `pillarAt`, `clusterCenters`, `sceneBudget`, `SceneColors`, `ControlRoom`, `createControlRoom`, `buildClusters`, `data-control-room`, `__itDebug`.
- Not planned, per the spec's non-goals: mobile WebGL, Arabic calligraphy layer, changes to the Development page, new dependencies.
