# Campaigns portfolio: "The Campaign Reel" (`/portfolio/campaigns`)

Status: **approved by the owner, 9 Dec 2026** (with the media and copy rulings below). Date: 9 Dec 2026. Route: `/portfolio/campaigns`.

## Intent and why

The owner wants `/portfolio/campaigns` to highlight four Campaigns programs, **marketing, digital advertising, brand & identity and events orchestration**, each with a link to its page, as a scroll-driven, animated page with an **ogl hero and ogl elements**. The page exists to get visitors to **book a consultation**, and **marketing matters most**. It is the Campaigns sibling of `/portfolio/development` and `/portfolio/creatives`, but it is a program hub, not a media gallery.

The owner chose the full cinematic approach: a pinned horizontal "campaign reel" where vertical scroll drives a sideways journey through the four programs, over a persistent ogl scene.

## Goals

- An ogl hero that makes "campaigns" visible: a field of audience points that gathers into one beam and fans into four coloured lanes, one per program.
- A pinned horizontal reel of four panels in the order **Marketing, Digital advertising, Brand & identity, Events**. Marketing is first and about twice as wide as the others, and carries the page's strongest moment.
- One conversion goal: **Book a consultation**, linking to the existing `/contact/book`, in the hero, at the end of the Marketing panel and in the finale. All three use the same existing CTA pattern.
- Every panel links to its destination: Marketing and Digital advertising to `/services/marketing` (Digital advertising has no page of its own; it links to the Marketing page's advertising scope, anchored if a stable anchor exists), Brand & identity to `/services/branding`, Events to `/services/events`. A secondary link goes to `/work`.
- The persistent ogl scene reacts to reel progress: the active program's lane brightens and the others recede.
- Complete without WebGL, motion or JavaScript: narrow or short screens, reduced motion, no WebGL, lost context or a failed chunk get an original SVG poster hero and the reel becomes a swipeable row (or stacked panels) with identical content and links.
- Both themes, 320px to wide desktop, no horizontal page overflow, keyboard operable, visible focus.

## Non-goals

- No new dependencies (`gsap`, `lenis` and `ogl` are already pinned). No new CTA style and no second global CTA. No sound.
- No change to the mega-menu, header, footer, or the Marketing, Branding and Events pages beyond one link back to this page.
- No duplication of the Marketing page's "campaign anatomy" widget.
- No invented clients, results, awards, metrics or named people. No archive or client media (placeholders only).

## Anti-goals

- Trapping scroll or keyboard users in the pinned reel; content visible only through animation; a render loop that runs offscreen or in a hidden tab.
- Two competing CTAs, or a Marketing lane that looks equal to the others (marketing matters most).
- Archive or conceptual media presented as new client work.

## Constraints

- Static export; `/portfolio/campaigns` is a plain static route. No server code.
- `AGENTS.md` and `DESIGN_SYSTEM.md`: canonical typography roles, theme tokens and editorial tokens only; no route-local type scale or palette. Program lane colours are artwork only: Marketing `#f59abb`, Brand `#cb9e6c`, Events `#c3eb6a` (from `specialisms-directory.ts`), Digital advertising a derived tone chosen by the builder.
- The shared header, footer and navigation are reused. The pinned reel pins below the shared header (as `PinnedStage` does with `[data-inner-header]`).
- WebGL lifecycle follows the shared stage: try/catch renderer, DPR at most 1.5, IntersectionObserver and visibility pause, disposal, context-lost and chunk-failure fallback. The reel only pins at `WIDGET_WIDE_QUERY` (min 900px wide, min 700px tall) with motion allowed, as the existing widgets do.
- Lenis, if used, is scoped to this route with the same watchdog as the Development fly-through.
- Copy states only documented capability from `specialisms.ts` and `case-studies.ts`, written the way a person talks: short, concrete sentences, no marketing filler, no meta-statements about the page or the studio's principles. The data check bans common filler phrases (builder to maintain the list).

## Approaches considered

| | What | Verdict |
|---|---|---|
| A | Signal-to-campaign: vertical story, ogl hero, Marketing big chapter and three slimmer ones | Most coherent and cheapest, but less cinematic |
| **B (chosen)** | Four-lane pinned horizontal reel over a persistent ogl scene, Marketing leading | Full cinematic; heaviest to build and test on mobile; needs a strong fallback |
| C | Marketing-first interactive story, three compact cards | Strongest marketing pitch but repeats the Marketing page |

Owner chose B, 9 Dec 2026. Because B can read as four equal programs, Marketing is made first, widest and the only panel with its own CTA.

## Design

### Route and wiring

New `src/app/portfolio/campaigns/page.tsx` (server component, metadata through the shared `pageMetadata`, `CollectionPage` and `BreadcrumbList` JSON-LD) and a client island. Copy, program data, links and media provenance live in `src/lib/campaigns-portfolio.ts`, checked by a pure data script. Wiring: widen `portfolioPath` to include `"campaigns"`, add the route to `public-routes.ts`, the search catalogue and `/portfolio` list, update `ia2-route-contract.md`, and add one link from the Marketing page. The mega-menu is unchanged.

### Page structure

1. **Hero (about one screen).** Kicker `PORTFOLIO / CAMPAIGNS`, headline in the shared poster roles, one line of copy and the booking CTA, over the ogl scene. Points drift; the pointer disturbs them.
2. **The reel (pinned).** The scene's beam splits into four lanes as the reel starts. Panels travel sideways with scroll. Each panel has a chapter label, a headline, two short sentences, an original animated motif, one link to its page and, for Marketing only, the booking CTA. A progress indicator with four jump buttons lets keyboard and pointer users move between panels.
3. **Placeholders.** Every panel uses an original labelled placeholder image (as on the Creatives page) until real campaign media is cleared. There is no proof strip of archive work for now.
4. **Finale.** The booking CTA again, with `/work` and `/work/case-studies` as secondary links.

### Fallbacks

Below `WIDGET_WIDE_QUERY`, with reduced motion, without WebGL or without JavaScript: SVG poster hero; the reel is a horizontal swipe row with scroll snapping (or stacked panels on the narrowest screens) with the same content, links and one booking CTA per place.

### Tests and docs

A pure data check (copy rules, banned claims, link targets, provenance); `scripts/campaigns-portfolio-qa.cjs` registered in `scripts/ci-browser.cjs` (static tree, hero canvas non-blank, reel progress monotonic and never trapping scroll, jump buttons and keyboard, fallbacks, reduced motion, both themes at 320 to 1440, no horizontal overflow, console clean); a `scripts/all-pages-theme-qa.cjs` entry; updates in place to route and search checks. Visual check in both themes at desktop and mobile. Docs: `current-direction.md` section and the route contract.

## Left to the builder

Scene geometry and shaders, the Digital advertising lane colour, panel art, exact panel widths and travel distance, jump-button design, the optional proof strip, and how to test the pinned reel headlessly.

## Calls I made (owner to check)

1. Digital advertising links to `/services/marketing`; it gets a card but no page of its own.
2. Marketing is first, about twice as wide, and the only panel with its own CTA; the booking CTA also appears in the hero and the finale.
3. The reel pins only on wide, tall screens with motion allowed; everywhere else it is a swipe row with identical content.
4. **Media (owner ruling):** every panel uses an original labelled placeholder image, as on the Creatives page. No archive or client media.
   **Copy (owner ruling):** plain, human and friendly. No AI-sounding filler, slogans-about-slogans or declarations (for example "we don't make claims", "not client deliverables" style disclaimers beyond the one short placeholder note, or lines about what the page will or will not do). Say what the program is and what the visitor gets, in short everyday sentences.
5. The work should branch from the Creatives branch (or wait for that PR to merge), because both touch the same route wiring.
6. All copy is a proposal needing owner approval.
