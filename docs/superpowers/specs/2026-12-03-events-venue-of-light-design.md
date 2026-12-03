# Events page: "Venue of Light" (WebGL scroll experience)

Status: **approved by the owner; implemented in the Events implementation PR** (see `docs/current-direction.md`). Date: 3 Dec 2026. Route: `/specialisms/events`.

## Intent and why

After IT Support, the owner wants the Events specialism built the same way: a pinned, scroll-driven `ogl` scene the visitor flies through, one 3D cluster per service pillar, very little text, a complete static fallback, and "high quality ogl". Omani audiences respond to big animated, interactive moments, and Events is the most naturally cinematic specialism: light, stages, crowds and cameras.

## Content (owner-confirmed, 3 Dec 2026)

The owner confirmed the five pillars, built only from Aiwa's published event offering (aiwamediagroup.com/event-planning, as recorded in `specialisms.ts`) and the documented AquaPetro launch coverage, and confirmed that **none** of these is offered and none may appear: ticketing, venue booking, catering, audio-visual hire, staffing, sponsorship sales, attendance or event-count claims.

| # | Pillar | Source |
|---|---|---|
| 1 | Event planning: creative idea, visual system, format shaped for the occasion | Sports page "Shape the event"; published event planning |
| 2 | Branded experiences | Published offering |
| 3 | Esports events: orchestration | Published offering |
| 4 | Event-day production: planning, coordination, event-day support | "Event production" capability |
| 5 | Coverage and content: photo and video coverage, plus the creative assets around the event | Studio "event coverage"; AquaPetro launch coverage; "Content design" capability |

Proposed copy (**owner approval needed**): 1 "Start with the idea." / "A creative idea, visual system and format shaped for the occasion."; 2 "Step inside the brand." / "Branded experiences designed around your identity."; 3 "Game on, in the room." / "Esports event orchestration, from format to finale."; 4 "Every cue in place." / "Planning, coordination and event-day support."; 5 "Capture the moment." / "Photo and video coverage, plus the creative assets around the event." Hero: "BRING PEOPLE" / "TOGETHER." (the directory position line), kicker "EVENTS / MUSCAT". Closing line: "Scope agreed for each event." Note: "Conceptual illustration, not client event media."

## Goals

- A pinned (about 800vh) WebGL scene: a **venue made of light** (stage, beams, crowd, screens, cameras), visibly different from IT Support's network while sharing its architecture.
- Visual-first: a hook word and one line per pillar over the picture; no paragraphs, cards, stats or photos.
- Complete without WebGL or motion: narrow or short screens, reduced motion, no JavaScript, no WebGL, a failed scene chunk or a lost context all get the same five pillars as a static layout with original SVG art.
- Both themes, keyboard operable, 320px to wide desktop, no horizontal overflow.

## Non-goals

- No mobile WebGL (same ≥900×700 gate as the kit). No sound. No photos or video of real events.
- No changes to Development, Marketing, the header, footer chrome or mega-menu beyond the footer's existing "Events Orchestration" link.
- No new dependencies.

## Anti-goals

- Any claim of delivered events, venues, crowd sizes, awards, results or named clients. The only documented delivered event work is coverage of the AquaPetro laboratory launch, and the page does not name it.
- Esports imagery with scores, numbers, logos or game IP. HUD-like glyphs are abstract.
- Strobing or flashing that could harm photosensitive viewers: no element flashes more than three times per second, and beam sweeps are slow.
- A scene that janks on a mid-range laptop, hides content behind motion, or renders offscreen, in a hidden tab or after unmount.

## Constraints

- Static Cloudflare Pages export; `/specialisms/events` from `generateStaticParams`. `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 only. Do not modify the Development page runtime.
- Fly mode only at ≥900px wide and ≥700px tall with motion allowed and WebGL available (`ScrollRuntime requireWebgl`).
- Typography and tokens per `DESIGN_SYSTEM.md` (canonical `--type-display-*` roles, no route-local clamps, one CTA reusing `spec-detail__contact`). Page accent is the directory's lime `#c3eb6a`; it is darkened with `color-mix` when used as light-theme text. Scene colours come from theme tokens, re-read on theme change.
- Overlay and rail text keep ≥4.5:1 over any frame (scrim and rail backing, as on IT Support).
- WebGL lifecycle as `src/components/it-support/scene/engine.ts` (try/catch renderer, DPR ≤ 1.5, IntersectionObserver and visibility pause, full disposal, context-lost fallback, chunk-failure fallback).
- Budgets: at most 14 draw calls per frame, at most 500 quads per cluster, 2,400 in total, measured in debug mode rather than assumed.

## Approaches considered

| | What | Trade-off |
|---|---|---|
| A | Copy IT Support's page and scene code and adapt it | Fastest, but two near-identical 600-line WebGL pages drift apart (and Branding is next). |
| **B (chosen)** | First extract the shared WebGL stage scaffolding (renderer lifecycle, theme colours, progress smoothing, debug counters; the stage tree with overlays, rail, scrim and fallback) into reusable pieces; refactor IT Support onto them with its QA as the safety net; then build Events on top | One shared implementation, easier third page. Touches the merged IT Support page, so its QA must stay green. |
| C | One generic scene engine driven by data for both pages | Too abstract: the two scenes need different shaders and motion. |

The owner asked for "the same approach", so B is my call; if the refactor risks IT Support it can be dropped to A.

## Design

### Route and wiring

Slug `"events"` (index 10), bespoke like IT Support. Directory, homepage and the footer "Events Orchestration" link point to it. The legacy `/specialisms/sports` page stays live with its canonical pointing at Events (as Social does for Marketing). Update `specialisms-p2c-qa.cjs`, the hero smoke arrays, the workflow route list and docs. JSON-LD `serviceType`: Event planning, Branded experiences, Esports event orchestration, Event production and coordination, Event coverage and content.

### Page structure

1. **Stage (pinned, about 800vh).** Same phases and window as IT Support (`{wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90}`, scroll length `"800%"`, builder may nudge slightly): hero, five pillars, pull-back with the closing line. Overlay text on the left, scene to the right, pillar buttons on the far right, scrim and rail backing for legibility.
2. **Finale.** The single contact CTA, the concept note, and the specialism pager.

### The scene (original geometry)

A "run of show" ribbon of light snaking through five zones, with soft volumetric beams, a crowd of points that pulses to a shared beat (a time-based pulse; no audio) and pointer parallax on fine pointers.

1. **Event planning:** a blueprint floor plan whose lines draw themselves (stage footprint, seating arcs, zone outlines), with markers dropping onto it.
2. **Branded experiences:** a corridor of glowing arches and light gates with soft waving banners, in neutral shapes tinted by the accent.
3. **Esports events:** an arena: a central stage ringed by large screens (scanlines and abstract glyphs only), tiered crowd dots, beams converging from above.
4. **Event-day production:** a truss rig with moving lights sweeping slow beams in sequence while a row of cue ticks lights up in order.
5. **Coverage and content:** viewfinder frames with corner brackets, aperture rings that open and close, and a sliding strip of frames.

Camera: spline through keyframes with a dwell per cluster and a pull-back that frames the whole venue at 16:9, 4:3, 1366×768 and 900×700 (a pure `projectToNdc` check, as for IT Support).

### Fallback

Same five pillars as a static layout with an original SVG poster of the venue and a small motif per pillar; used for static mode, no WebGL, chunk failure and lost context.

### Tests and docs

Pure data check (copy rules and banned terms, camera continuity and framing, budgets); `scripts/events-qa.cjs` registered in `scripts/ci-browser.cjs` with the same sections as IT Support (static tree; stage, overlays and buttons; canvas content and camera motion; pause offscreen; no leaked contexts; five visibly different clusters with contrast; no WebGL, lost context and chunk failure; theme toggle; reload, hash and rotation; hidden tab; measured draw calls; no flashing beyond three times per second, measured from the pulse constants); update `docs/current-direction.md`; visual review in both themes at 1440, 1366×768, 1024×768, 900×700 and the static layout at 390 and 320.

## Left to the builder

The shared-scaffolding boundaries, shaders, colours, camera keyframes, per-cluster quad counts, SVG poster art and how to test the beam and crowd visuals headlessly.

## Calls I made (owner to check)

1. Approach B: extract shared scaffolding, refactor IT Support onto it, then build Events.
2. Bespoke page at `/specialisms/events` (index 10); `sports` canonical points to it.
3. Lime accent from the directory entry (`#c3eb6a`), darkened for light-theme text.
4. A time-based beat only; no sound, no real-event media.
5. All copy, the closing line and the concept note are proposals needing approval.
