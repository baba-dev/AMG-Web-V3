# Branding page: "Identity Forge" (WebGL hero + editorial reader page)

Status: **approved by the owner; implemented in the Branding implementation PR** (see `docs/current-direction.md`). One change from this design: the hero is 150svh with a native sticky inner so the mark-to-grid morph is visible, instead of a plain 100vh block. Date: 8 Dec 2026. Route: `/specialisms/branding`.

## Intent and why

Branding is the last specialism page. The owner asked for an `ogl` hero and "reader friendly, multimedia content", and chose approach B: a WebGL hero followed by a bespoke editorial page. Unlike IT Support and Events (a pinned fly-through with almost no text), this page is meant to be read: short sections, real imagery, annotated detail, and motion that explains rather than decorates. Omani audiences respond to strong animation, so the hero carries the wow and the sections below carry the substance.

The owner confirmed the media rule: **use the Casabella and MYMO archive artwork plus original motion graphics.** There is no approved brand film, team photography or new client material, and none may be implied.

## Content (built only from documented material)

| Part | Source |
|---|---|
| Capabilities: brand consistency, multichannel content, regional perspective | existing Global specialism (`specialisms.ts`) and published branding scope |
| Approach: understand the context, find the common thread, adapt the expression | existing Global specialism approach |
| Casabella: logo design, brand identity, theme design, business cards | `case-studies.ts` (`casabella-oman`, confidence "documented") |
| MYMO: brand guidelines, digital marketing, advertising management, signage and print | `case-studies.ts` (`mymo-express`, confidence "documented") |
| Artwork: `casabella-discount.webp`, `mymo-coffee.webp` | `public/media/archive/README.md` (Internet Archive snapshot of the former public site, 2024-06-13) |

Proposed copy (**owner approval needed**): hero "IDENTITY" / "WITH INTENT." (the directory position line), kicker "BRANDING / MUSCAT"; idea section "A brand is a promise kept everywhere." with two short sentences on consistent identity across formats; Casabella "A recognizable retail world." and MYMO "One identity. Many touchpoints." (both already approved case-study headlines, reused); process "Understand. Connect. Adapt."; closing "Scope agreed for each identity." Concept note: "Conceptual illustration and archive artwork, not new client deliverables."

## Goals

- An `ogl` hero of an **identity forming**: points and strokes that assemble into an abstract mark, resolve into a modular grid of the identity system (mark, colour, type, pattern), then settle as the reader scrolls into the content. Original geometry, accent `#cb9e6c` plus theme tokens, both themes.
- Reader-first sections below: 60–70 character measure, one idea per section, captions on all media, no walls of text, no cards-in-cards.
- Multimedia that explains: (1) an animated **identity-system diagram** (mark → grid → colour → type → applications), (2) **Casabella** and **MYMO** story blocks built on the archive images with annotated callouts for the documented deliverables, (3) a **process strip** of three motion-graphic panels.
- Complete without WebGL or motion: narrow or short screens, reduced motion, no JavaScript, no WebGL, a failed scene chunk or a lost context get an original SVG hero poster with the same content and readable sections.
- Both themes, 320px to wide desktop, no horizontal overflow, keyboard operable, visible focus.

## Non-goals

- No pinned fly-through or five-pillar stage (that is approach C, rejected). No mobile WebGL (same ≥900×700 gate as the kit). No sound. No new dependencies.
- No change to the Creatives, Marketing, Development, IT Support or Events pages, the header, footer chrome or mega-menu beyond the existing Branding link target.
- No logos, client marks or new client claims beyond what the case studies already publish.

## Anti-goals

- Invented results, rebrand claims, awards, named clients beyond the two documented case studies, or implying the archive images are new work. The Casabella image is a discount artwork from the former site; it is labelled as archive material and described as such, not as the delivered identity.
- Autoplaying motion that cannot be stopped: any loop longer than five seconds has a visible pause control; reduced motion shows the resting state.
- Hiding content behind animation, trapping scroll, or rendering offscreen or in a hidden tab. Flashing: nothing flashes more than three times per second; named rates as in the pillar stage.

## Constraints

- Static Cloudflare Pages export; `/specialisms/branding` from `generateStaticParams`. `ogl` 1.0.11, `gsap` 3.15.1, `lenis` 1.3.27 only.
- Typography and tokens per `DESIGN_SYSTEM.md` (canonical roles, no route-local clamps, one CTA reusing `spec-detail__contact`). Raster media local WebP only; the two archive images already exist. Accent from the directory entry, darkened with `color-mix` when used as light-theme text.
- WebGL lifecycle as the shared `createWebglStage` (try/catch renderer, DPR ≤ 1.5, IntersectionObserver and visibility pause, disposal, context-lost fallback, chunk-failure fallback). Budget: at most 8 draw calls and 1,500 quads for the hero.
- Motion in the editorial sections uses CSS and GSAP ScrollTrigger reveals under `ScrollRuntime`; no pinning beyond an optional short scrubbed diagram.
- QA scripts that list specialism routes are updated in place, never weakened.

## Approaches considered

| | What | Verdict |
|---|---|---|
| A | WebGL hero on the standard specialism template | Fast, but the content reads like every other generic page; undersells "multimedia" |
| **B (chosen)** | WebGL hero plus bespoke editorial sections with archive images and original motion graphics | Delivers the wow and the substance |
| C | Pinned five-pillar stage like Events | Third near-identical fly-through, little text and no images; fails "reader friendly" |

## Design

### Route and wiring

Slug `"branding"` (index 11) in `specialisms.ts` and `SpecialismSlug`, bespoke branch in `[slug]/page.tsx`. The directory entry and homepage link switch from `#` to `/specialisms/branding`; the legacy `global` page stays live with its canonical pointing at Branding (as Social does for Marketing). Update `specialisms-p2c-qa.cjs`, hero smoke arrays, the workflow route list, the footer link if one exists, JSON-LD (`serviceType`: Brand identity, Logo design, Brand guidelines, Print and signage identity) and `docs/current-direction.md`.

### Page structure

1. **Hero (about 100vh, not pinned).** `ogl` scene on the right, headline and one line on the left, scroll cue. The scene responds to pointer on fine pointers and to scroll progress through the hero.
2. **The idea.** One statement, the identity-system diagram animating in on reveal.
3. **Casabella.** Archive image beside a short story; a deliverables list (logo, identity, theme, business cards) whose rows are toggle buttons; no markers are drawn on the archive artwork, so it is never read as new work.
4. **MYMO.** Mirror layout: brand guidelines at the centre with channel spokes (digital, advertising, signage, print), plus the archive image.
5. **Process strip.** Three panels with looping SVG motion (pause control).
6. **Finale.** The single contact CTA, the concept note and the specialism pager.

### The hero scene (original geometry)

A cloud of points drifts, then pulls into a bold abstract mark (a ring cut by a diagonal, built from a few Bézier-sampled strokes), then spreads into a 3×3 module grid (mark, swatch, letterform, pattern, and so on) while stroke lines draw the grid. Progress through the hero and a slow time loop drive the morph; the resting state is the assembled mark. Colours come from theme tokens, re-read on theme change; additive in dark, ink-on-paper in light.

### Fallback

The same hero content with an original SVG poster of the assembled mark and grid; all sections below render identically (they do not depend on WebGL).

### Tests and docs

Pure data check (copy rules and banned terms, documented-deliverable lists, image paths and alt text, motion-rate constants, hero budget); `scripts/branding-qa.cjs` registered in `scripts/ci-browser.cjs` (static tree and landmarks; hero canvas non-blank in both themes; pause offscreen and in hidden tab; no leaked GL contexts; WebGL unavailable, context lost and chunk failure; reduced motion resting state; pause controls work; no horizontal overflow at 320; keyboard through callouts); update the specialism QA, `docs/current-direction.md`; visual review in both themes at 1440, 1366×768, 1024×768, 900×700, and static at 390 and 320.

## Left to the builder

Mark geometry, shaders, colours, section layout details, SVG motion art, callout placement, and how to test the hero headlessly.

## Calls I made (owner to check)

1. Slug `branding` (index 11); legacy `global` canonical points to it.
2. Only the two documented case studies appear; the archive images are labelled as former-site material.
3. Hero scene reuses the shared WebGL stage lifecycle; no pinned stage.
4. All copy, the closing line and the concept note are proposals needing approval.
