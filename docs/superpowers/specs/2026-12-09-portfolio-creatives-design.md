# Creatives portfolio: "A Day at the Studio" (`/portfolio/creatives`)

Status: **approved by the owner, 9 Dec 2026**. Date: 9 Dec 2026. Route: `/portfolio/creatives`.

## Intent and why

The owner wants a scroll-driven, editorial storytelling page that showcases the Creatives portfolio, "spunky, with lots of heart", spoken in the studio's own **"we" voice**. It is the Creatives sibling of `/portfolio/development`, but where Development is an evidence gallery of captures, this page is a story: one continuous scroll that follows a creative project from first brief to final cut, one chapter per craft, with the published work appearing as the result.

## Goals

- A single scroll narrative of six chapters, one per Creatives discipline (Design, Photography, Film, Motion, Social, Events, in craft-journey order rather than the order of `creativeDisciplines`), told as a project's journey: brief, sketch, shoot, edit, release, live.
- Personality: warm, quick, human captions; original hand-drawn-feel SVG motion per chapter; a recurring "studio" motif that travels down the page (a pencil line that becomes a film strip, then a signal, and so on) so the page reads as one object, not six sections.
- Real, cleared work as proof: the two published archive campaign artworks (MYMO, Casabella) plus, as owner-approved, the other archive images, each labelled as archive material. Original conceptual art only where disclosed as conceptual.
- A ready slot per chapter for real footage, stills or audio, so cleared material can be dropped in later without changing structure.
- Complete without motion or JavaScript: reduced motion, no JS and narrow screens show the same chapters, copy and media as a plain editorial page.
- Both themes, 320px to wide desktop, no horizontal overflow, keyboard operable, visible focus.

## Non-goals

- No new client work, results, awards, team bios or named people. No invented project claims.
- No WebGL hero, no pinned 3D fly-through, no sound, no new dependencies.
- No changes to the header, footer, mega-menu, the Creatives specialism page or `/work`, beyond adding this route to `/portfolio`, the route registry and search catalogue.
- No "Selected work" grid: `/work` already does that; this page links to it.

## Anti-goals

- Archive or conceptual images presented as new work, or implied to show Aiwa staff or shoots (see `public/media/archive/README.md`).
- Motion that hides content, hijacks scroll, loops offscreen, or runs under reduced motion. Any loop longer than five seconds has a visible pause control; nothing flashes more than three times per second.
- Copy written in a different voice per section, or "we" claims about capabilities that are not already documented.

## Constraints

- Static export; plain static route `/portfolio/creatives` (no dynamic params). No server code.
- Typography and tokens per `DESIGN_SYSTEM.md` and `src/styles/typography.css` (Anton display, Barlow Condensed 900 italic emphasis, Space Grotesk text, Geist Mono metadata). No route-local font scale or palette; the Creatives accent `#f2ad67` from `site-navigation.ts`, darkened with `color-mix` when used as light-theme text. Discipline colours are artwork only, as on the Creatives specialism page.
- Shared header, footer and navigation are reused, not recreated (`AiwaInnerHeader`).
- Existing libraries only: `gsap` ScrollTrigger on native scroll (no Lenis, no pinning, no scroll hijack). Local WebP only for raster media; SVG for vectors and motion.
- Both themes and the WCAG checks in the QA suites.

## Approaches considered

| | What | Verdict |
|---|---|---|
| **A (chosen)** | One continuous "day at the studio" scroll; six craft chapters; archive work appears as results; a travelling motif ties the page together | Most heart; honest with the media we can publish today; footage drops in later |
| B | Six pinned discipline scenes with project reels | Closest to Development's fly-through but near-identical to other pages, and needs real media we lack |
| C | First-person letters from named team members | Distinctive, but needs real voices and bios we must not invent |

Owner chose A with the studio "we" voice, 9 Dec 2026.

## Design

### Route and wiring

New `src/app/portfolio/creatives/page.tsx` (server component, metadata, `CollectionPage` + `BreadcrumbList` JSON-LD), a client island for scroll choreography, and `creatives-portfolio.css` scoped under a page class. Copy and media live in a typed data file `src/lib/creatives-portfolio.ts` (chapter id, discipline, caption, media with provenance and alt text), so tests can check the rules. Wiring: add to the `/portfolio` directory list, `public-routes.ts` and `ia2-route-contract.md`, the search catalogue and the sitemap generation; the Creatives specialism page gets a link to it (the mega-menu is untouched: `current-direction.md` records Creatives as "no changes"); `current-direction.md` records the route.

### Page structure

1. **Hero.** Kicker `PORTFOLIO / CREATIVES`, headline in the shared poster roles, one "we" line, scroll cue. The motif begins here as a pencil stroke drawing the first line of the headline.
2. **Chapter 01 Brief / Design.** The stroke sketches an identity; Casabella archive artwork resolves as the result, labelled archive.
3. **Chapter 02 Shoot / Photography.** The stroke becomes a viewfinder; a focus-pull reveal on archive imagery.
4. **Chapter 03 Roll / Film.** The viewfinder unspools into a film strip; frame-scrub strip with a slot for a real clip.
5. **Chapter 04 Cut / Motion.** The strip turns into a timeline; original SVG motion study.
6. **Chapter 05 Release / Social.** The timeline splits into formats; MYMO archive artwork as the result.
7. **Chapter 06 Live / Events.** The signal becomes a venue crowd of light; event archive imagery.
8. **Finale.** "Roll credits" line, a link to `/work` and `/work/case-studies`, and the single global contact CTA (existing component).

Each chapter is one pinned-free section: a Geist Mono chapter label, a headline, two short "we" sentences, and one media block. The reveal uses scroll progress for the motif and simple entrance reveals for text.

### Voice

Studio "we", short, warm, a little cheeky, never boastful: process and craft, not claims about results. All copy is a **proposal needing owner approval**. Factual statements stay within what `specialisms.ts` and `case-studies.ts` already document.

### Media rules

Archive images carry an "Archive / former site" caption; conceptual art carries the existing conceptual disclosure. The media ledger (`docs/work-media`) gets rows for any file newly used. Image slots without cleared media show original SVG art, never a blank or a stock photo.

### Fallback and accessibility

Reduced motion, no JS and short or narrow viewports render the resting state: motif drawn, all text and media visible, chapters stacked. Semantic landmarks, one `h1`, chapter `h2`s, alt text on all media, focus-visible on every control, 44px touch targets, pause controls on long loops.

### Tests and docs

A pure data check (copy voice rules and banned claims, provenance on every image, alt text, local paths); `scripts/creatives-portfolio-qa.cjs` registered in `scripts/ci-browser.cjs` (landmarks, no horizontal overflow at 320 and wide, both themes, reduced-motion resting state, motif present, no console errors); updates in place to the IA route and search checks. Visual check in both themes at desktop and mobile before claiming parity. Docs: `current-direction.md` section and the route contract.

## Left to the builder

Chapter motion art and motif geometry, layout details, exact copy polish within the voice, scroll timing, and how to test the choreography headlessly.

## Calls I made (owner to check)

1. Route is a static `/portfolio/creatives`, linked from `/portfolio`, the specialism page and search.
2. Chapters follow the six disciplines in the existing order and are mapped to a craft-journey (brief, shoot, roll, cut, release, live).
3. Media is limited to the archive images and original SVG art; no generated "conceptual" stills unless you want them, because they would blur the "real work" story.
4. No new dependencies and no WebGL.
5. All copy and chapter titles are proposals needing your approval.
