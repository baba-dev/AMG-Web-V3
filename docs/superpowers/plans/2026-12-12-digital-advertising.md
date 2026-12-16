# Digital Advertising Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/services/digital-advertising` as the seventh service page with a scroll-driven `ogl` "Reach, aimed." hero, reader sections, and links from the rest of the site.

**Architecture:** A bespoke branch of `src/app/services/[slug]/page.tsx`, built like Branding: a 150svh native-sticky hero over a `createWebglStage` scene with an SVG poster fallback, then static-safe editorial sections with GSAP reveals in fly mode only. Content, motion rates and links live in one module, `src/lib/digital-advertising.ts`.

**Tech Stack:** Next.js 16 static export, React 19, `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 (all already pinned; no new dependency), Playwright QA scripts.

**Spec:** `docs/superpowers/specs/2026-12-12-digital-advertising-design.md`

## Global Constraints

- Read `node_modules/next/dist/docs/` for any Next.js API you are unsure of (AGENTS.md: this Next.js differs from training data).
- Static export only; slug `digital-advertising` (content slug identical), appended as the seventh `serviceSlugs` entry (index 7; pager order Events → Digital Advertising → Creatives).
- Copy: documented scope only. Banned in page copy: platform names (Meta, Google, Facebook, Instagram, TikTok, Snapchat, LinkedIn, YouTube, WhatsApp), digits, "results", "ROAS", "guarantee", "award", "reach" claims, new clients. Archive images labelled as former-site material.
- Accent `#8fd3ff` (same as the campaigns reel lane); darken with `color-mix` for light-theme text. Tokens and canonical type roles only (`DESIGN_SYSTEM.md`); one CTA reusing `spec-detail__contact`.
- WebGL: shared `createWebglStage`, DPR at most 1.5, at most 8 draw calls, paused offscreen and hidden; fly mode only at 900x700+ with motion and WebGL; otherwise SVG poster with identical content.
- Every motion rate is a named constant of at most 3 Hz in `digitalAdvertisingRates`, fed to shaders as uniforms; no literal time multiplier above 3 in shader source.
- Existing QA is updated in place, never weakened. Footer's six "Promote your business" entries stay untouched.
- Commit trailer on every commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_018caQbyZXaZ5LZ2qM9kfq5z`.

## Review Focus

- Page opened at 320px wide in both themes: no horizontal overflow, headline not clipped (QA section 1).
- Reduced motion or no JavaScript: full content visible, no canvas, no looping graphics running (section 5).
- WebGL unavailable, context lost mid-scroll, or scene chunk fails: poster takes over and the reader keeps their place (section 5).
- Reload or hash link mid-page in fly mode: reader returns to the same section (section 4).
- Theme toggled while the scene runs: colours update, no stale dark canvas on light (section 6).
- Pager and menu: Events next link, Creatives previous link and the Campaigns menu highlight all resolve to the right pages (Task 1 test, section 1).

---

### Task 1: Seventh service route, data and links

**Files:**
- Modify: `src/lib/routes.ts`, `src/lib/specialisms.ts`, `src/lib/specialisms-directory.ts`, `src/lib/shop/featured.ts`, `src/lib/context-navigation.ts`, `src/lib/site-navigation.ts`, `src/lib/campaigns-portfolio.ts`, `src/app/services/page.tsx`
- Test (update in place): `scripts/ia-route-data-check.mjs`, `scripts/campaigns-portfolio-data-check.mjs`, `scripts/shop-data-check.mjs`, `scripts/hero-visual-smoke.cjs`, `scripts/specialisms-p2c-qa.cjs`

**Interfaces:**
- Produces: `ServiceSlug` includes `"digital-advertising"`; `serviceContentSlugs["digital-advertising"] === "digital-advertising"`; `SpecialismSlug` includes `"digital-advertising"`; `getSpecialismForRoute("digital-advertising")` returns a `Specialism` with `index: 7`, accent `#8fd3ff`, `workSlugs: ["mymo-express","casabella-oman"]`, three `approach` entries "AIM. / PLACE. / LEARN.", capabilities limited to documented wording ("Paid and organic advertising creative and management", "Advertising campaign management", "Message and creative that travel across channels"). `servicePath("digital-advertising")` is the canonical href used everywhere below.

- [ ] **Step 1: Update checks first so they fail.** In `ia-route-data-check.mjs` change `assert.equal(serviceSlugs.length,6)` to 7 and add assertions that `currentNavigationGroup("/services/digital-advertising") === "campaigns"` and `serviceContext("digital-advertising")` has three unique valid links. In `campaigns-portfolio-data-check.mjs` change the expected program hrefs to `["/services/marketing","/services/digital-advertising","/services/branding","/services/events"]`. In `shop-data-check.mjs` nothing changes (it already requires a strip per content slug). In `hero-visual-smoke.cjs` and `specialisms-p2c-qa.cjs`, leave the homepage six-link arrays as they are (the homepage deliberately stays at six) but add `["digital-advertising","DIGITAL ADVERTISING",0]` to the `records` list in the latter.
- [ ] **Step 2: Run** `node --experimental-strip-types scripts/ia-route-data-check.mjs` (use the same invocation CI uses; see `.github/workflows/verify-static-export.yml`). Expected: FAIL on the length assertion.
- [ ] **Step 3: Implement** the route plumbing: append the slug in `routes.ts` (`serviceSlugs`, `serviceContentSlugs`); add the `Specialism` record and slug type in `specialisms.ts` (copy the Branding record's shape; art `/media/specialisms/social.svg` is reused until Task 3 adds a dedicated poster); add a `directorySpecialisms` entry (position "REACH, AIMED.", title "Paid and organic advertising, aimed at the people who matter."); add `"digital-advertising"` to `serviceShopFeatures` with three real catalogue ids from the "Digital Marketing & Advertising" category (`AMG-MK-002`, `AMG-MK-029`, `AMG-MK-005`) and the query for that category slug (read it from `catalogue.generated.ts`); set `serviceDivisions["digital-advertising"] = "campaigns"` and add its label "Digital advertising" in `divisionContext`; point the mega-menu "Digital Advertising" item and the campaigns reel panel href at the new path; in `src/app/services/page.tsx` change "six" copy to "seven" (title, description, kicker, "01 — 07").
- [ ] **Step 4: Run** the three updated data checks plus `node scripts/search-data-check.mjs` if present. Expected: PASS.
- [ ] **Step 5: Commit** `feat(services): register Digital Advertising as the seventh service`.

### Task 2: Content module and data check

**Files:**
- Create: `src/lib/digital-advertising.ts`, `scripts/digital-advertising-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add the check beside `branding-data-check.mjs`)

**Interfaces:**
- Produces from `digital-advertising.ts`: `digitalAdvertisingContent` with fields `rootId: "digital-advertising"`, `headingText`, `kicker: "DIGITAL ADVERTISING / MUSCAT"`, `heroHeadline: [string,string]` (`["REACH,","AIMED."]`), `lead`, `idea: {kicker,title,body: string[],nodes: {id,label}[]}` (nodes: Message, Audience, Placement, Learning), `scope: {name,copy}[]` (three documented items), `process: {id,title,copy,art}[]` (Aim, Place, Learn), `cases: {id,client,image,alt,line,deliverables: string[],archiveNote}[]` (MYMO "Advertising management"; Casabella "Digital marketing and advertising" wording from `case-studies.ts`), `closingLine`, `conceptNote: "Conceptual illustration and archive artwork, not new client deliverables."`; `digitalAdvertisingRates` (named Hz constants, each ≤ 0.6); `digitalAdvertisingBudget: {drawCalls: 8, points: 1600}`; `digitalAdvertisingCameraAt(progress:number)`; `ACCENT = "#8fd3ff"`.

- [ ] **Step 1: Write `digital-advertising-data-check.mjs` first.** Assertions: banned-term regex over every string in the content (platform names, digits, "results", "guarantee", "award", "ROAS"); every `rates` value ≤ 3; budget `drawCalls ≤ 8`; every case image path exists under `public/` and cases' deliverables each appear in `src/lib/work/case-studies.ts` text; `closingLine` and `conceptNote` match the spec; scans `src/components/digital-advertising/scene/shaders.ts` (if present) for time multipliers above 3 using the same regex as `branding-data-check.mjs`.
- [ ] **Step 2: Run it.** Expected: FAIL, module missing.
- [ ] **Step 3: Implement** the module with proposal copy in the studio "we" voice, plain words, no digits.
- [ ] **Step 4: Run it.** Expected: PASS. Then add it to the workflow's pure-check list.
- [ ] **Step 5: Commit** `feat(advertising): content module and data check`.

### Task 3: Hero scene, poster and fallbacks

**Files:**
- Create: `src/components/digital-advertising/hero.tsx`, `hero-scene.tsx`, `static-poster.tsx`, `use-hero-progress.ts` (reuse by import from `@/components/branding/use-hero-progress` instead of copying), `scene/build.ts`, `scene/shaders.ts`, `digital-advertising.css`, `public/media/specialisms/digital-advertising.svg`
- Test: `scripts/digital-advertising-data-check.mjs` (shader scan, from Task 2)

**Interfaces:**
- Consumes: `createWebglStage`, `readSceneColors`, `createSceneLoader`, `SceneProps` (see `src/components/branding/hero-scene.tsx` for the exact mounting pattern), `digitalAdvertisingCameraAt`, rates and budget from Task 2.
- Produces: `DigitalAdvertisingHero({heroRef, fly, onFail})` with the same prop contract as `BrandingHero`; `digitalAdvertisingStageConfig: StageConfig` exported from `scene/build.ts`.

- [ ] **Step 1: Extend the data check** to import `digitalAdvertisingStageConfig` and assert it builds with at most 8 draw calls on a stub GL (mirror how `branding-data-check.mjs` measures the hero budget).
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement the scene** in `scene/build.ts`: 1,600 points scattered across the stage; pointer influence (fine pointers) pulls nearby points toward a reticle ring (line segments, one draw call); scroll progress 0–0.35 gathers points into a narrowing beam from the reticle; 0.35–0.8 the beam's tail resolves into four stacked ad-format frames (rectangles of differing aspect, drawn as line segments, drawn in by progress); 0.8–1 settles to the resting state (frames assembled, beam steady). Resting state at progress 1 is the assembled frame column. Colours from tokens (additive in dark, ink on paper in light). Slow time shimmer only through `digitalAdvertisingRates`. `hero.tsx` mirrors `BrandingHero` (sticky inner, scrim, scroll cue, `data-scroll-anchor`); `static-poster.tsx` is an original SVG of the same beam and frames with `role="img"` and an alt line; the CSS (prefixed `da-`) sets the 150svh fly hero and a static hero, tokens only.
- [ ] **Step 4: Run** the data check and `npx tsc --noEmit`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `feat(advertising): reach-aimed hero scene and poster`.

### Task 4: Reader sections, polish and motion

**Files:**
- Create: `src/components/digital-advertising/digital-advertising-experience.tsx`, `aim-diagram.tsx`, `scope-list.tsx`, `process-strip.tsx`, `case-block.tsx`, `motion-control.tsx`, `use-reveal.ts` (the last two may import from `@/components/branding/` rather than copy if their props already fit; otherwise copy and name them `Da…`)
- Modify: `src/components/digital-advertising/digital-advertising.css`

**Interfaces:**
- Consumes: Task 2 content, Task 3 `DigitalAdvertisingHero`, `useScrollRuntime`, `remapScroll`, `Box`.
- Produces: `DigitalAdvertisingExperience()` (client component, no props) rendering `<section id="digital-advertising" className="da-root" data-widget-mode="fly|static" data-render-fallback>` containing an sr-only `h1#specialism-heading`, the hero, idea, scope, process, two cases and the finale CTA `a[href="/contact#enquiries"]`.

- [ ] **Step 1: Implement `DigitalAdvertisingExperience`** following `branding-experience.tsx`: same `onFail` place-preserving fallback, `pinReady()` once Lenis is up, `useReveal` active only in fly mode with Lenis. Sections: Idea with `AimDiagram` (SVG: message, audience, placement, learning nodes; connecting paths draw on reveal; static resting state visible without JS); Scope as native `<details>` disclosures with accessible names; Process strip with three looping SVG panels (a pulse travelling along a path, bars rising and settling, a loop arrow) all on one five-second period and a visible `MotionControl` pause; two archive case blocks with deliverable toggles, alternating sides, labelled "Archive artwork from Aiwa's former website"; finale with the single CTA and concept note.
- [ ] **Step 2: Polish.** Staggered entrance reveals (opacity and translate with a resting state), hover and focus states on disclosures and toggles (visible focus ring from the token), `prefers-reduced-motion` disabling all loops, `overflow-anchor: none` on `.spec-detail--digital-advertising`, 320px layout checks, touch targets ≥ 44px.
- [ ] **Step 3: Run** `npx tsc --noEmit` and `npm run lint`. Expected: no errors.
- [ ] **Step 4: Commit** `feat(advertising): editorial sections, diagram and motion`.

### Task 5: Page wiring and cross-links

**Files:**
- Modify: `src/app/services/[slug]/page.tsx`, `src/components/marketing/campaign-anatomy.tsx` (or the Marketing page's existing "SEE THE CAMPAIGN REEL" line in `page.tsx`)

**Interfaces:**
- Consumes: `DigitalAdvertisingExperience`.

- [ ] **Step 1: Write the assertion first** in the QA script stub from Task 6 section 1 (static tree: title, canonical `/services/digital-advertising`, JSON-LD `serviceType` includes "Digital advertising", "Paid media creative", "Advertising campaign management"); until Task 6 exists, verify by building and grepping `out/services/digital-advertising.html`.
- [ ] **Step 2: Implement** in `page.tsx`: add `isAdvertising`, treat it as bespoke, `Runtime` is `StageRuntime` for it (same as Branding), a `generateMetadata` branch (title "Digital Advertising in Oman | Paid & Organic Campaigns | Aiwa"), JSON-LD `serviceType`, render `<DigitalAdvertisingExperience/>`. Add one link on the Marketing page: "SEE DIGITAL ADVERTISING" next to the existing reel link.
- [ ] **Step 3: Run** `npm run build` (uses pinned Node; `npm ci` first if `node_modules` is stale). Expected: `out/services/digital-advertising.html` exists; sitemap and `llms.txt` list the route.
- [ ] **Step 4: Commit** `feat(advertising): page route, metadata and Marketing link`.

### Task 6: Browser QA, theme coverage, docs

**Files:**
- Create: `scripts/digital-advertising-qa.cjs`
- Modify: `scripts/ci-browser.cjs` (register with the same trigger regexes as branding plus `digital-advertising`, and weight 5), `scripts/all-pages-theme-qa.cjs` (add the route), `scripts/events-qa.cjs` and `scripts/lib/pillar-stage-suite.cjs` config only if they assert the Events pager's next link, `scripts/ia-route-qa.cjs` (if it enumerates `serviceSlugs` it needs no change; confirm), `docs/current-direction.md`

- [ ] **Step 1: Write `digital-advertising-qa.cjs`** by cloning the structure of `branding-qa.cjs` (`DIGITAL_ADVERTISING_QA_ONLY=<n>`). Sections: 1 static tree (320 and 390, both themes, no overflow, one h1, landmarks, links, pager Events/Creatives, Campaigns menu current); 2 hero shell (fly at 1440x900, sticky height, text legible); 3 hero engine (canvas non-blank in both themes, draw calls ≤ 8, pauses offscreen and in a hidden tab, no leaked contexts); 4 editorial motion (reveals reach resting state, pause control stops loops, reload and hash restore place); 5 fallbacks (no WebGL, lost context, chunk failure, reduced motion, no JS); 6 theme toggle and lifecycle.
- [ ] **Step 2: Run** `node scripts/digital-advertising-qa.cjs` against a preview of `out/` on `http://127.0.0.1:4173` (see CI for how it is served). Expected: all sections PASS. Fix root causes; never relax assertions.
- [ ] **Step 3: Run the changed-scope suites** that CI would pick: `ia-route-qa.cjs`, `specialisms-p2c-qa.cjs`, `campaigns-portfolio-qa.cjs`, `branding-qa.cjs`, `events-qa.cjs`, `all-pages-theme-qa.cjs`, `hero-visual-smoke.cjs`. Update list-based expectations in place where the seventh service legitimately changes them (Events next link, directory counts).
- [ ] **Step 4: Visual check** with Playwright screenshots (deviceScaleFactor 1) in both themes at 1440x900, 1024x768, 390x844 and 320x700, hero at progress 0, 0.5 and 1; confirm no clipped headline and legible contrast. State clearly if any size was not checked.
- [ ] **Step 5: Docs.** Add a "Digital Advertising" section to `docs/current-direction.md` (route, hero concept, copy rules, tests, open items: owner copy approval, no real-device GPU measurement, no WebGL on phones). Update the "Marketing" open item about the Advertising link and the campaigns portfolio "Links" bullet.
- [ ] **Step 6: Commit** `test(advertising): browser QA, theme coverage and docs`, push `claude/compassionate-planck-6mgmk4`, open a draft PR describing scope, results and gaps.
