# Specialism Widget Kit + Marketing "Campaign Anatomy" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a reusable scroll-driven widget kit and its first use, Campaign Anatomy, on a new `/specialisms/marketing` page.

**Architecture:** Scroll progress (0..1) is computed by one GSAP ScrollTrigger pin and written to the stage element as `--stage-p`, `data-phase` and `data-active-layer`. Primitives are CSS-driven from those, so no React state updates per frame. The widget renders a native `<details>` fallback in "static" mode (SSR, narrow, short, reduced motion) and the pinned stage in "fly" mode, from one shared config.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, `gsap` 3.15.1 + `lenis` 1.3.27 (already pinned; owner-approved beyond `/specialisms/tech` on 2 Dec 2026), Playwright QA scripts.

**Spec:** `docs/superpowers/specs/2026-12-02-specialism-widget-kit-marketing-design.md`. Read `AGENTS.md`, `DESIGN_SYSTEM.md`, `docs/ci-policy.md`, and `node_modules/next/dist/docs/` before writing code (this Next.js has breaking changes).

## Global Constraints

- Static Cloudflare Pages export (`output: "export"`); `/specialisms/marketing` must come from `generateStaticParams`.
- No new dependencies. `gsap`, `lenis` stay pinned exactly.
- Fly mode only when `(min-width:900px) and (min-height:700px)` AND `(prefers-reduced-motion: no-preference)`; SSR and first client render are always "static".
- Gsap/Lenis load by dynamic import in fly mode only; Lenis is scoped to the route via the kit's `ScrollRuntime`; a watchdog revives a paused Lenis.
- Fonts/tokens per `DESIGN_SYSTEM.md` (Anton, Barlow Condensed 900 italic, Space Grotesk, Geist Mono). Widget chrome uses theme tokens; both themes; 320px to wide desktop; no horizontal overflow.
- Provenance: Casabella data comes only from `getShowcaseChapter("casabella-oman")` in `src/lib/work/case-study-showcase.ts`. Reported figures (105K total reach, 35K organic, seven days) always render with a provenance label and never as current results. No claim about what a layer did for this campaign beyond published case text.
- Legacy `/specialisms/social` stays live; its canonical points to `/specialisms/marketing`.
- Do not modify the tech page runtime (`src/components/development/*`).
- Update QA scripts in place; never weaken or skip a check. Do not commit until a task's checks pass. No model identifiers in commits or PR text.

## Review Focus

1. Resize across the 900×700 boundary while pinned: no stuck pin, leaked ScrollTriggers or Lenis left running.
2. Stuck scroll: Lenis paused with no popup open must recover on the next wheel/touch.
3. Reload or hash-load while scrolled inside the pinned zone: correct phase and active layer, no blank stage.
4. Theme toggle mid-sequence: all five planes stay visible and legible in both themes.
5. Duplicate content: fly and static trees never both exist in the DOM (screen readers and `Tab` see each layer once); layer chips are keyboard-operable.

(Also pinned in tests: figures never render without a provenance label; `phaseAt`/`activeIndexAt` handle NaN and out-of-range progress.)

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/widget-kit.ts` | Pure types and progress math: modes, media queries, `clamp01`, `segment`, `phaseAt`, `activeIndexAt`, `progressForIndex` |
| `src/lib/marketing-anatomy.ts` | Campaign Anatomy config derived from the Casabella showcase chapter |
| `scripts/widget-kit-data-check.mjs` | Pure data/math check (no browser) |
| `src/components/widget-kit/use-widget-mode.ts` | `useWidgetMode()` hook |
| `src/components/widget-kit/scroll-runtime.tsx` | Lenis + ScrollTrigger lifecycle, context, watchdog, debug hook |
| `src/components/widget-kit/pinned-stage.tsx` | Pin, progress → CSS vars/data attrs, `jumpToLayer` |
| `src/components/widget-kit/exploded-layers.tsx`, `parallax-stack.tsx`, `expanding-panels.tsx` | CSS-driven primitives |
| `src/components/widget-kit/widget-kit.css` | Primitive styles and tokens |
| `src/components/marketing/campaign-anatomy.tsx`, `.css`, `layer-art.tsx` | The widget and its five original inline SVG planes |
| `scripts/marketing-widget-qa.cjs` | Browser QA, registered in `scripts/ci-browser.cjs` |

### Task 1: Progress math and Marketing config

**Files:**
- Create: `src/lib/widget-kit.ts`, `src/lib/marketing-anatomy.ts`, `scripts/widget-kit-data-check.mjs`

**Interfaces:**
- Produces (`widget-kit.ts`):
  - `type WidgetMode = "fly" | "static"`; `const WIDGET_WIDE_QUERY = "(min-width:900px) and (min-height:700px)"`; `const WIDGET_MOTION_QUERY = "(prefers-reduced-motion: no-preference)"`
  - `type StageWindow = Readonly<{ wholeEnd: number; dissectEnd: number; expandEnd: number }>`
  - `clamp01(n: number): number` (NaN → 0); `segment(p: number, from: number, to: number): number`
  - `phaseAt(p: number, w: StageWindow): "whole" | "dissect" | "expand" | "reassemble"`
  - `activeIndexAt(p: number, count: number, from: number, to: number): number` (−1 outside `[from, to)`)
  - `progressForIndex(index: number, count: number, from: number, to: number): number` (centre of that slice)
- Produces (`marketing-anatomy.ts`): `type AnatomyLayer = Readonly<{id: string; label: string; kicker: string; copy: string}>`; `type AnatomyFigure = Readonly<{display: string; label: string; period: string; provenance: string}>`; `const campaignAnatomy: Readonly<{slug: "casabella-oman"; name: string; headline: readonly [string, string]; art: {src: string; alt: string}; layers: readonly AnatomyLayer[]; figures: readonly AnatomyFigure[]; sourceHref: string; caseHref: string; window: StageWindow}>`

- [ ] **Step 1: Write the failing check** `scripts/widget-kit-data-check.mjs` (import `.ts` directly, as `tech-flight-data-check.mjs` does) asserting:
  - `phaseAt(0,w)==="whole"`, `(0.04)==="dissect"`, `(0.3)==="expand"`, `(0.9)==="reassemble"`, `(1)==="reassemble"`, `(NaN)==="whole"`, `(-5)==="whole"`, `(9)==="reassemble"` with `w = {wholeEnd:0.04, dissectEnd:0.3, expandEnd:0.9}`.
  - `activeIndexAt(0.3,5,0.3,0.9)===0`, `(0.9,…)===-1`, `(0.29,…)===-1`, and for `i` in 0..4 `activeIndexAt(progressForIndex(i,5,0.3,0.9),5,0.3,0.9)===i`.
  - `campaignAnatomy.layers.map(l=>l.id)` equals `["digital-marketing","advertising-campaigns","client-servicing","brand-identity","print-design"]`; every layer has non-empty `copy`; no layer `copy` contains a digit or `%`.
  - `figures.length===2`; every figure has non-empty `provenance` matching `/published case study/i`; `figures.map(f=>f.display)` equals `["105K","35K"]`.
  - `window` equals `{wholeEnd:0.04, dissectEnd:0.3, expandEnd:0.9}`; `caseHref==="/work/casabella-oman"`.
- [ ] **Step 2: Run** `node scripts/widget-kit-data-check.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** both files. Layers come from `getShowcaseChapter("casabella-oman")!.disciplines` (throw if the chapter is missing); id is the slugified discipline; `label` is the discipline uppercased; `kicker` is `0N / 05`; `copy` comes from a local `Record<string,string>` of conservative service-capability wording (no results, no campaign claims), with the check failing if a discipline lacks copy. Figures come from the chapter's `metrics`; `provenance` is "Historical figure reported in Aiwa's published case study." `art` uses the chapter's `archive`.
- [ ] **Step 4: Run** the check. Expected: prints `WIDGET_KIT_DATA_PASS`.
- [ ] **Step 5: Commit** `feat(widget-kit): progress math and Campaign Anatomy config`.

### Task 2: Marketing route and content

**Files:**
- Modify: `src/lib/specialisms.ts` (type `SpecialismSlug`, new entry appended as `index: 8`), `src/lib/specialism-polish.ts`, `src/lib/specialisms-directory.ts` (Marketing `href` → `/specialisms/marketing`), `src/components/aiwa-specialisms.tsx:140` (Marketing link), `src/app/specialisms/[slug]/page.tsx` (replace hard-coded `OF 07` with `specialisms.length`; `social` canonical → `/specialisms/marketing`), `scripts/specialisms-p2c-qa.cjs` (add `["marketing","MARKETING",2]` record, update header comment and the `routes:` count), `.github/workflows/verify-static-export.yml` (add `specialisms/marketing` to the route loop)
- Test: `scripts/specialisms-p2c-qa.cjs`

**Interfaces:**
- Consumes: existing `Specialism` shape. Produces: slug `"marketing"` with `workSlugs: ["casabella-oman","mymo-express"]`, reachable via `getSpecialism("marketing")`.

- [ ] **Step 1: Add the `marketing` record to `scripts/specialisms-p2c-qa.cjs`** and update the route count. Run `npm run build`, start `node scripts/work-static-preview.cjs`, then `node scripts/specialisms-p2c-qa.cjs`. Expected: FAIL on `/specialisms/marketing` 404.
- [ ] **Step 2: Implement** the entry by reusing the Social entry's capabilities, approach, sources, `art` (`/media/specialisms/social.svg`) and accent; write a Marketing-specific `kicker`, `headline`, `lead`, `question`, `answer` only from Aiwa's published services (the Social copy and `docs/specialisms-p2c-spec.md` are the sources). Add a `marketing` polish entry (`heroInk` from existing traces only: `oman|innovation|design|engineering`). Wire the directory, homepage link and page changes above.
- [ ] **Step 3: Rebuild and re-run** the p2c QA. Expected: `AIWA_SPECIALISMS_P2C_PASS`. Also confirm `out/specialisms/marketing.html` or `.../index.html` exists, and that pager links from `tech` and `global` still resolve.
- [ ] **Step 4: Run** `npm run lint` and `node scripts/all-pages-theme-qa.cjs`. Expected: pass.
- [ ] **Step 5: Commit** `feat(specialisms): add Marketing route`.

### Task 3: Static Campaign Anatomy and QA harness

**Files:**
- Create: `src/components/widget-kit/expanding-panels.tsx`, `widget-kit.css`, `src/components/marketing/campaign-anatomy.tsx`, `campaign-anatomy.css`, `scripts/marketing-widget-qa.cjs`
- Modify: `src/app/specialisms/[slug]/page.tsx` (render `<CampaignAnatomy/>` after `ScrubStatement`, only for `marketing`), `scripts/ci-browser.cjs` (register `["marketing-widget-qa.cjs",false,[/^src\/components\/(widget-kit|marketing)\//,/^src\/lib\/(widget-kit|marketing-anatomy)\.ts$/,/^src\/app\/specialisms\//,/^scripts\/marketing-widget/]]`)

**Interfaces:**
- Produces: `ExpandingPanels(props: {items: readonly {id: string; label: string; kicker: string; body: ReactNode}[]; variant: "accordion" | "stage"; name?: string}): JSX.Element` (accordion = native `<details name={name}>`); `CampaignAnatomy(): JSX.Element` rendering `<section id="campaign-anatomy" data-widget-mode="static|fly">`; QA helper `open(browser,{width,height,scheme,reduced})` returning `{context,page,errors}`.

- [ ] **Step 1: Write failing QA** in `scripts/marketing-widget-qa.cjs` (run per section with `MARKETING_QA_ONLY=<n>`): at 390×844 and 320×700, light and dark, assert `#campaign-anatomy[data-widget-mode="static"]`, the Casabella artwork has `naturalWidth>0`, exactly 5 `details` with labels `DIGITAL MARKETING` … `PRINT DESIGN`, two figures each followed by text matching `/published case study/i`, a link to `/work/casabella-oman`, `scrollWidth-innerWidth<=0`, no page errors. Also at 1440×900 with `reduced:true`: mode is `static`.
- [ ] **Step 2: Run** (preview running): `node scripts/marketing-widget-qa.cjs`. Expected: FAIL, section missing.
- [ ] **Step 3: Implement** the static widget and styles using `DESIGN_SYSTEM.md` roles. Details are native `<details name="campaign-layer">`; the artwork uses `next/image` with `unoptimized` and the config's `alt`.
- [ ] **Step 4: Rebuild**, run the QA. Expected: `MARKETING_WIDGET_QA_PASS` for the sections written so far. Inspect screenshots in both themes at 390 and 1440.
- [ ] **Step 5: Commit** `feat(marketing): static Campaign Anatomy and QA`.

### Task 4: Runtime, pinned stage and dissect/expand

**Files:**
- Create: `src/components/widget-kit/use-widget-mode.ts`, `scroll-runtime.tsx`, `pinned-stage.tsx`, `exploded-layers.tsx`, `parallax-stack.tsx`, `src/components/marketing/layer-art.tsx`
- Modify: `src/app/specialisms/[slug]/page.tsx` (`Runtime` is `ScrollRuntime` for `marketing`), `campaign-anatomy.tsx`, `campaign-anatomy.css`, `widget-kit.css`, `scripts/marketing-widget-qa.cjs`

**Interfaces:**
- Produces: `useWidgetMode(): WidgetMode` (`useSyncExternalStore` over the two queries; server snapshot `"static"`); `ScrollRuntime(props: {children: ReactNode}): JSX.Element` and `useScrollRuntime(): {mode: WidgetMode; lenis: Lenis | null}`, which under `?widgetdebug` sets `window.__widgetDebug = {triggers(): number, lenis(): boolean, stopLenis(): void}`; `PinnedStage(props: {id: string; label: string; scrollLength: string; window: StageWindow; layerCount: number; children: ReactNode}): JSX.Element` with root attrs `data-widget-stage`, `data-phase`, `data-active-layer` and style var `--stage-p`; `useStage(): {jumpToLayer(index: number): void}`; `ExplodedLayers(props: {layers: readonly {id: string; label: string; art: ReactNode}[]}): JSX.Element`; `ParallaxStack(props: {items: readonly {key: string; speed: number; children: ReactNode}[]}): JSX.Element`.

- [ ] **Step 1: Write failing QA** at 1440×900 (light and dark): `data-widget-mode="fly"`; section holds exactly one `[data-widget-stage]` and zero `details`; at scroll positions mapped to progress 0, 0.2, 0.5, 0.95 the stage reports `data-phase` `whole`, `dissect`, `expand`, `reassemble` and at 0.5 an `data-active-layer` of `2`; `window.__widgetDebug.triggers()` is 1 in fly and 0 after resizing to 600×900, with `lenis()` false; after resizing back to 1440×900 triggers returns to 1 (Review Focus 1). At 1440×899 mode is `static` (boundary).
- [ ] **Step 2: Run** the QA. Expected: FAIL, no stage.
- [ ] **Step 3: Implement** the runtime on the pattern of `src/components/development/flight-runtime.tsx` (dynamic imports, `autoRaf:false`, ticker wiring, `ScrollTrigger.update` on Lenis scroll, full cleanup incl. killing triggers). `PinnedStage` creates one ScrollTrigger (`pin:true`, `scrub:true`, `end: "+="+scrollLength`) and in `onUpdate` writes `--stage-p`, `data-phase` (via `phaseAt`) and `data-active-layer` (via `activeIndexAt`) directly to the DOM element; no React state per frame. `ExplodedLayers`/`ParallaxStack` are driven only by CSS using `--stage-p`, per-layer `--i`/`--speed`, and `[data-phase]`/`[data-active-layer]` selectors. Five original inline SVG planes in `layer-art.tsx` use theme tokens or `currentColor`. `CampaignAnatomy` renders the stage when `useWidgetMode()==="fly"`, else the Task 3 static tree. Scrollable content stays legible at every resting state.
- [ ] **Step 4: Rebuild** and run all QA sections. Expected: pass. Take screenshots at each phase, light and dark, 1440×900 and 1024×768; confirm no clipped headings or overlap.
- [ ] **Step 5: Commit** `feat(widget-kit): pinned stage, exploded layers and Campaign Anatomy fly mode`.

### Task 5: Keyboard, reassemble, resilience

**Files:**
- Modify: `pinned-stage.tsx`, `scroll-runtime.tsx`, `campaign-anatomy.tsx`, `campaign-anatomy.css`, `scripts/marketing-widget-qa.cjs`

**Interfaces:**
- Consumes: `useStage().jumpToLayer`. Produces: layer chips `<button type="button" data-layer-jump="{index}">` inside the stage rail; the reassemble view shows the two figures with provenance and the case link; watchdog identical in behaviour to the tech runtime's `rescue`.

- [ ] **Step 1: Write failing QA** (1440×900): focus `[data-layer-jump="3"]`, press `Enter`, wait for scroll to settle, expect `data-active-layer==="3"` and `data-phase==="expand"`. At progress ≥0.95 both figures and their provenance text are visible and the case link is focusable. Add:
  - Stuck scroll: call `__widgetDebug.stopLenis()`, dispatch a wheel event, expect `lenis()` true and the page scroll position to change (Review Focus 2).
  - Reload at a scroll position inside the pinned zone: after reload `data-phase` matches the restored position and the stage is non-empty (Review Focus 3).
  - Toggle theme at progress 0.5: all five planes have computed opacity >0 and a stroke/fill colour different from the stage background in both themes (Review Focus 4).
  - Duplicate content: in fly mode `section#campaign-anatomy` text contains each layer label exactly once outside the chip rail, and zero `details` elements (Review Focus 5).
- [ ] **Step 2: Run** the QA. Expected: FAIL on the new assertions.
- [ ] **Step 3: Implement** `jumpToLayer` (uses `lenis.scrollTo(y)` when Lenis exists, otherwise `window.scrollTo`; `y = trigger.start + progressForIndex(...)*(trigger.end - trigger.start)`), chips with visible focus, the reassemble figures, the watchdog, and the restore-scroll handling (call `ScrollTrigger.refresh()` after fonts/images load; evaluate phase once on creation).
- [ ] **Step 4: Rebuild** and run `node scripts/marketing-widget-qa.cjs`. Expected: `MARKETING_WIDGET_QA_PASS`.
- [ ] **Step 5: Commit** `feat(marketing): keyboard layer jump, reassemble view and resilience`.

### Task 6: Regression, docs and PR

**Files:**
- Modify: `docs/current-direction.md` (add "Specialism widget kit" section: kit primitives, Marketing route, owner approval of gsap/lenis beyond tech, provenance rules, open items), `docs/superpowers/specs/2026-12-02-specialism-widget-kit-marketing-design.md` (status → approved and implemented in this PR)

- [ ] **Step 1: Run locally** with a fresh build and preview: `npm run lint`, `node scripts/widget-kit-data-check.mjs`, `node scripts/tech-flight-data-check.mjs`, `node scripts/hero-visual-smoke.cjs`, `node scripts/all-pages-theme-qa.cjs`, `node scripts/specialisms-p2c-qa.cjs`, `node scripts/marketing-widget-qa.cjs`, `node scripts/tech-flight-qa.cjs`, `node scripts/aiwa-route-transition-qa.cjs`. Expected: all pass. Record real output; if a browser is unavailable, say so in the PR.
- [ ] **Step 2: Visual review** at 1440×900, 1024×768, 390×844 and 320×700 in both themes against the homepage reference; attach screenshots to the PR.
- [ ] **Step 3: Update the docs** above. Open items to record: owner copy approval for the five layer descriptions; owner confirmation that the Casabella archive image may be shown; `Advertising` nav link in `site-navigation.ts` still points to Social; later widgets (Branding, IT Support, Events, Creatives).
- [ ] **Step 4: Commit and push** to `claude/upbeat-cerf-t04sav`, update PR #69's title and body (scope, decisions, tests run, evidence, risks), then watch CI at the current head and fix root causes.

## Self-review notes

- Spec coverage: kit primitives (Tasks 1, 3, 4), Marketing route and Social canonical (Task 2), dissect/expand/reassemble and figures with provenance (Tasks 4, 5), static fallback (Task 3), keyboard chips (Task 5), runtime scoping/watchdog (Tasks 4, 5), fly gate 900×700 (Tasks 1, 4), tests and docs (Tasks 1–6).
- Names are consistent across tasks: `StageWindow`, `phaseAt`, `activeIndexAt`, `progressForIndex`, `useStage().jumpToLayer`, `data-widget-mode`, `data-widget-stage`, `__widgetDebug`.
- Not planned, per the spec's non-goals: other specialism widgets, tech runtime refactor, WebGL.
