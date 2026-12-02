# Specialism widget kit + Marketing "Campaign Anatomy"

Status: **approved by the owner; implemented in the follow-up implementation PR** (see `docs/current-direction.md`; this design merged in #69). Date: 2 Dec 2026.

## Intent and why

The team loves Eighteen Screens (the pinned fly-through on `/specialisms/tech`), and Omani audiences respond to strong animated, hands-on interaction. Every specialism should get one signature scroll-driven widget in that spirit. The owner's interaction vocabulary: scroll-triggered, expanding sections, parallax, dissected (exploded) views.

This design covers two things: (1) a **shared widget kit** reused by all specialism widgets, and (2) its first user, **Marketing: Campaign Anatomy**. Later widgets (Branding, IT Support, Events, Creatives add-on) are separate slices that only need a config plus art.

## Goals

- A reusable kit of four primitives: `PinnedStage` (pin + 0..1 progress), `ExplodedLayers` (3D plane separation driven by progress), `ExpandingPanels` (one panel grows while others compress), `ParallaxStack` (per-layer speed). Config-driven, so a new widget is data plus art.
- Marketing page at `/specialisms/marketing` with **Campaign Anatomy**: one real Aiwa campaign (Casabella Oman) pulls apart into five layers as you scroll. Each layer expands into its own panel, then the layers reassemble.
- Fully usable without motion or JavaScript: the fallback is a normal page with native expanding `<details>` sections and identical content.
- Both themes, 320px to wide desktop, keyboard and screen reader complete.

## Non-goals

- No change to the tech page's runtime or Eighteen Screens (the kit copies its pattern; unifying runtimes is a later refactor).
- No widgets for Branding, IT Support, Events or Creatives in this slice. Only the kit pieces Marketing needs get built.
- No WebGL. DOM + CSS 3D + GSAP ScrollTrigger + Lenis only.
- No redesign of header, footer, mega-menu or the other specialism pages.

## Anti-goals

- Anything that traps scroll, janks on a mid-range phone, hides content behind motion, or animates offscreen.
- Presenting a layer as "what we did for Casabella" beyond what Aiwa has published.
- A widget that looks like a SaaS feature tour.

## Constraints

- Static Cloudflare Pages export; `/specialisms/marketing` needs static params. Pinned versions `gsap 3.15.1`, `lenis 1.3.27` are already in `package.json`; **owner approved extending their use beyond `/specialisms/tech`** (2 Dec 2026). No new dependencies.
- Lenis and ScrollTrigger are scoped to routes that use the kit, loaded only in "fly" mode (viewport ≥900px wide and ≥700px tall, motion allowed, JS on), with the same watchdog that revives a paused Lenis.
- Typography and tokens per `DESIGN_SYSTEM.md` (Anton, Barlow Condensed 900 italic, Space Grotesk, Geist Mono; shared theme tokens). Widget chrome uses page tokens; artwork may carry project colour.
- Content provenance: only documented Aiwa material. Casabella facts come from `src/lib/work/case-study-showcase.ts` and `case-studies.ts`. Reported figures (105K total reach, 35K organic, seven days) are labelled as historical figures from Aiwa's published case study. They are not presented as verified current results.
- Existing QA scripts that reference specialisms (`specialisms-p2c-qa.cjs`, `all-pages-theme-qa.cjs`, hero/finale smokes) are updated in place, not weakened.

## Approaches

| | What | Trade-off |
|---|---|---|
| **A (chosen)** | Shared kit: four primitives, config per specialism | Consistent, about a quarter the cost per widget after the first. Needs the gsap/lenis approval extension (given). |
| B | Bespoke per page like the tech fly-through | Highest wow, ~4x cost, divergent code. |
| C | CSS scroll-driven animation only | No JS dependencies, but patchy Safari support and simpler choreography. |

Owner picked **A**.

## Design

### Route and content

- Add a `marketing` specialism entry (`SpecialismSlug`, `specialisms.ts`), based on the existing Social content, so the six-discipline taxonomy has a real Marketing route. The directory entry in `specialisms-directory.ts` switches from `#` to `/specialisms/marketing`. The pager, "OF 07" counter and exports are updated with it.
- Marketing renders the shared specialism template (hero, ticker, scroll statement) plus Campaign Anatomy inserted after the scroll statement, before "The point of view".
- The legacy `social` route stays live for compatibility; its canonical URL points to `/specialisms/marketing` so the two pages do not compete.

### Campaign Anatomy (fly mode, desktop)

Pinned stage, roughly 500vh of scroll:

1. **Whole.** Casabella's published archive artwork (`/media/archive/casabella-discount.webp`) sits in a frame under the line "ONE CAMPAIGN. FIVE LAYERS."
2. **Dissect.** As progress runs 0 to 0.3, the frame separates into five stacked planes in CSS 3D. Each plane moves at its own parallax speed and carries a Geist Mono label. The five layers are the documented disciplines: Digital marketing, Advertising campaigns, Client servicing, Brand identity, Print design. Planes are original SVG schematics; the real artwork is only the front plane.
3. **Expand.** From 0.3 to 0.9, each layer in turn grows to fill the stage while the others compress into a rail. A side panel shows the discipline name and one or two lines of copy. That copy is service-capability wording from `specialisms.ts` and Aiwa's published case text, never claims about this campaign's results.
4. **Reassemble.** The layers close back into one frame. The two reported figures count up with their provenance label and a link to `/work/casabella-oman`.

Resting state at every scroll position is legible. Layer chips in the rail are focusable buttons that scroll the stage to that layer, so keyboard users can move through the sequence without wheel input.

### Fallback (below 900px wide, below 700px tall, reduced motion, no JS)

The artwork followed by five native `<details>` sections with the same copy, then the reported figures with provenance. No pinned scroll, no Lenis, nothing hidden behind animation.

### Kit structure

`src/components/widget-kit/`: `scroll-runtime.tsx` (Lenis + ScrollTrigger lifecycle and mode hook, modelled on `flight-runtime.tsx`), `pinned-stage.tsx`, `exploded-layers.tsx`, `expanding-panels.tsx`, `parallax-stack.tsx`, `widget-kit.css`, and a typed config shape in `src/lib/widget-kit.ts`. The Marketing config lives in `src/lib/marketing-anatomy.ts`.

### Tests and docs

- A pure data check for the Marketing config (five layers, provenance fields present, no unlabelled figures).
- `scripts/marketing-widget-qa.cjs` registered in `scripts/ci-browser.cjs`: fly mode pins and releases cleanly, each layer reachable by keyboard, fallback has identical content, no horizontal overflow at 320px, both themes, no stuck scroll.
- Update `specialisms-p2c-qa.cjs` and theme/finale smokes for the new route.
- Add a "Specialism widget kit" section to `docs/current-direction.md` recording the durable decisions.
- Visual inspection in both themes at desktop and mobile before claiming parity.

## Left to the builder

Exact plane depths and easing, SVG schematic art for the five planes, ticker words for Marketing, and the copy wording for each panel within the sourcing rules above.

## Calls I made (for the owner to check)

1. Marketing is a new route cloned from Social content; Social stays live with a canonical pointing to Marketing.
2. Casabella is the first campaign (five documented disciplines, real archive artwork). MYMO can be added later as a second config.
3. The kit copies the tech page's runtime pattern rather than refactoring tech to share it.
4. Fly mode needs ≥900px wide and ≥700px tall, a little stricter than the tech page's 800px height gate for its IoT strip.
