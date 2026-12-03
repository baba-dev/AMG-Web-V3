# IT Support page: "Control Room" (WebGL scroll experience)

Status: **approved by the owner; implemented in the IT Support implementation PR** (see `docs/current-direction.md`). Date: 3 Dec 2026. Route: `/specialisms/it-support`.

## Intent and why

The owner wants the IT Support specialism page built next, as the site's biggest "wow": fully aesthetic, motion graphics, 3D, scroll animation, **less text and more visuals**. Omani audiences respond to strong animated, hands-on interaction. The owner chose the most ambitious option: **one large pinned WebGL scene** the visitor flies through, one cluster per service pillar.

## Content (owner-confirmed, 3 Dec 2026)

The service list is built only from Development content the owner already approved. The owner confirmed the list and confirmed that helpdesk or device support, office networks or cabling, response-time or uptime promises, and named certifications or partner tiers are **not** offered and must not appear.

| # | Pillar | Source |
|---|---|---|
| 1 | Cloud & hosting care: hosting, deployment, security configuration, ongoing operations | Cloud & DevOps service |
| 2 | Business email: mailboxes, dedicated environments, migration and set-up | Email hosting service |
| 3 | Application care: updates, troubleshooting, improvements, scope agreed up front | "Application maintenance" |
| 4 | Systems review: assess existing setups before recommending integration, migration or replacement; help choosing a cloud provider | Development FAQ |
| 5 | Connected monitoring: central monitoring of sensors, power and multi-site video | IoT solutions |

Proposed on-screen copy (one hook plus one line per pillar; **owner approval needed**): 1 "Built on solid ground." / hosting, deployment and ongoing operations; 2 "Your name. Your inbox." / business mailboxes and dedicated environments, set up and migrated; 3 "Always up to date." / updates, troubleshooting and improvements, scope agreed up front; 4 "Look before we leap." / we assess what you have before recommending changes; 5 "One screen. Every site." / central monitoring of sensors, power and video. Closing line: "Terms agreed for each engagement."

## Goals

- A pinned, scroll-driven 3D **Control Room**: a luminous connected network the camera flies through, with one visually distinct cluster per pillar and the opening hero inside the same scene.
- Visual-first: each pillar is a hook word plus one line over the picture. No paragraphs, no card grids, no stats.
- Reusable foundations: build on the widget kit (`ScrollRuntime`, `PinnedStage`, `useStage`, scroll anchoring) rather than a new runtime.
- Complete without WebGL or motion: narrow or short screens, reduced motion, no JavaScript, no WebGL and lost GL context all get the same five pillars as a calm static layout with original SVG artwork.
- Both themes, keyboard operable, 320px to wide desktop with no horizontal overflow.

## Non-goals

- No WebGL on phones or short screens (same gate as the kit: ≥900px wide and ≥700px tall with motion allowed). A lighter mobile 3D scene is a possible later slice.
- No changes to the Development page, its runtime, the header, footer or mega-menu.
- No new dependencies. No three.js.
- No Arabic calligraphy layer in this slice.

## Anti-goals

- Invented claims: no live metrics, uptime or response numbers, no client deployments, no security-certification imagery (shields, padlocks, "compliant" badges) that implies an offering Aiwa has not confirmed. The monitoring visuals use abstract glyphs, never numbers or real-looking client footage.
- A scene that janks on a mid-range laptop, hides content behind motion, traps scroll, or keeps rendering offscreen or in a hidden tab.
- Generic "cyber" stock imagery or a spinning-globe cliché.

## Constraints

- Static Cloudflare Pages export; `/specialisms/it-support` comes from `generateStaticParams`. Node and `npm ci` as pinned.
- **Engine: `ogl` 1.0.11** (already pinned; owner-approved on `/specialisms/tech`). The owner said "3js"; `ogl` delivers the same capability at a fraction of the size and avoids a dependency, so this is the builder's call to confirm. `gsap` 3.15.1 and `lenis` 1.3.27 via the kit. The WebGL code loads only in fly mode via dynamic import.
- Follow the Development page's WebGL pattern (`src/components/development/ink-field.tsx`): `try/catch` around `Renderer` creation, `antialias:false`, DPR capped at 1.5, `IntersectionObserver` plus `visibilitychange` pause, `ResizeObserver`, full disposal and `loseContext()` on unmount.
- Typography and tokens per `DESIGN_SYSTEM.md` (canonical `--type-display-*` roles, no route-local clamps, no second CTA style). Scene colours come from the shared theme tokens plus the page accent `#71b9d3`, re-read on theme change.
- Accessibility: DOM text for every pillar exists once in the accessibility tree; the canvas is `aria-hidden`; five real buttons jump between pillars; visible focus; touch targets ≥44px.
- Existing QA scripts that list specialism routes (`specialisms-p2c-qa.cjs`, theme and finale smokes) are updated in place, never weakened.

## Approaches considered

| | What | Trade-off |
|---|---|---|
| **A (chosen)** | One pinned `ogl` scene: a 3D network with five clusters; the camera dollies through them as you scroll | Biggest wow, real depth. Most work; needs a robust fallback. |
| B | Layered CSS-3D stack from the Marketing widget | Fast and consistent, but not real 3D. |
| C | `ogl` opening plus five SVG motion-graphic scenes | Reliable, but less of a single unforgettable moment. |

Owner picked **A**.

## Design

### Route and wiring

- Add slug `"it-support"` (index 9) to `specialisms.ts`, a bespoke page like Development (a `bespoke` branch in `src/app/specialisms/[slug]/page.tsx`, not the generic template). Switch the directory entry and homepage Marketing-style link from `#` to `/specialisms/it-support`. Update `specialisms-p2c-qa.cjs`, the workflow route check and docs.

### Page structure

1. **Stage (pinned, about 800vh).** Full-viewport canvas under the header. Progress phases: *hero* (0–0.08: headline "KEEP BUSINESS MOVING." with italic emphasis on "MOVING", the network assembling, a scroll cue); *five pillars* (0.10–0.90, each ≈16%: index "0N / 05", hook, one line, camera parked at that cluster); *pull-back* (0.92–1: whole network, closing line and the contact CTA).
2. **Finale.** One band under the stage: contact CTA (`/contact#enquiries`), the note "Conceptual illustration, not client deployment media", and the specialism pager.

### The scene (conceptual, original geometry)

Five clusters strung along a gentle S-curve, joined by a glowing backbone with pulses travelling along it:

1. **Cloud:** a rising stack of server slabs that breathe.
2. **Email:** envelope-like quads streaming along curved paths into a gate.
3. **Application care:** a grid of module cubes with a patch wave sweeping across and changing their colour.
4. **Systems review:** a scanning ring sweeping a loose scatter of nodes; nodes it passes connect with fading edges.
5. **Monitoring:** a wall of small emissive panels with blinking indicators around one large panel (glyphs only).

Camera: a spline through waypoints with an eased pause at each cluster (`cameraAt(progress)` is a pure function in `src/lib/it-support.ts`); subtle pointer parallax on fine pointers. Rendering: custom shaders, instanced geometry, about 8 draw calls, no post-processing (glow from soft additive halo sprites in dark; ink-style normal blending on paper in light). Dark and light both read as designed, not inverted.

### Fallback ("static")

Same five pillars: a composed SVG poster of the network (original art) as the hero, then five full-width pillar rows each with its own small SVG motif, hook and line. It is also what renders if WebGL is unavailable or the context is lost in fly mode.

### Code layout

`src/lib/it-support.ts` (pillars, stage window, camera waypoints, pure math); `src/components/it-support/` (`it-support-experience.tsx`, `control-room.tsx` scene, `pillar-overlay.tsx`, `pillar-rail.tsx`, `static-poster.tsx`, CSS); one small kit change: optional `onProgress(p)` on `PinnedStage` so the render loop can read progress. Scroll anchoring (`data-scroll-anchor`, `remapScroll`) is reused. The stage phases map onto the kit's existing `StageWindow` so `PinnedStage`, `phaseAt`, `activeIndexAt` and `useStage().jumpToLayer` work unchanged: `{wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90}` gives hero, five pillars (layer index = pillar) and pull-back (builder's call: exact values may shift slightly to suit the camera path). The overlay text and the pillar buttons use `data-layer-index` and `aria-current`, as in Campaign Anatomy.

### Tests and docs

- `scripts/it-support-data-check.mjs`: pillar config, copy rules (no digits or banned claims), `cameraAt` continuity and waypoint hits, pillar index math.
- `scripts/it-support-qa.cjs` (registered in `scripts/ci-browser.cjs`): fly mode renders a non-blank canvas in both themes; each pillar reachable by wheel and keyboard; the render loop stops offscreen and in a hidden tab; resize across 900×700 leaks no triggers, canvases or GL contexts; forced WebGL failure and context loss fall back to the static tree with the same pillars; reload, hash and boundary crossing keep the reader's place; no horizontal overflow at 320; no page or GL errors.
- Update the specialism QA, `docs/current-direction.md`, and visually inspect both themes at 1440, 1366×768, 1024×768, 900×700 plus static at 390 and 320.

## Left to the builder

Exact shaders, colours, camera waypoints and easing, instance counts per cluster, SVG poster art, and how to test canvas content in headless Chromium (software GL).

## Calls I made (owner to check)

1. `ogl`, not three.js (see Constraints).
2. A bespoke page, not the generic template; route `/specialisms/it-support`, index 9.
3. Fly gate identical to the kit (≥900×700); no mobile WebGL in this slice.
4. Pillar hooks and the closing line are proposals needing copy approval.
5. Monitoring visuals are abstract, with no numbers anywhere.
