# Digital Advertising service page: "Reach, aimed."

Status: **approved by the owner on 12 Dec 2026** (seventh `/services` page; hero concept approved; "polish and animate"). Route: `/services/digital-advertising`.

## Intent and why

Digital advertising has no page of its own. The mega-menu "Digital Advertising" entry and the campaigns reel panel both land on `/services/marketing`. The owner wants a dedicated page with a wow-factor hero in the family of the Marketing, Branding and Events heroes, linked into the rest of the site, so advertising enquiries have a proper home.

## Goals

- A scroll-driven `ogl` hero: audience points scatter, the pointer pulls them toward a targeting reticle, they funnel into a narrow beam, and the beam resolves into a column of ad-format frames. Accent: the campaigns-reel sky blue `#8fd3ff` (darkened with `color-mix` when used as light-theme text).
- Reader-first sections below: the idea, scope, a three-step approach, archive evidence (MYMO, Casabella), one contact CTA.
- Polished motion: GSAP ScrollTrigger reveals (fly mode only), looping SVG graphics with a pause control, a clear resting state everywhere.
- Linked in: mega-menu entry, campaigns reel panel, services directory, public route registry, sitemap/search catalogue, a link back from Marketing.

## Non-goals and anti-goals

- No platform names (Meta, Google, TikTok and so on), channel counts, budgets, results, ROAS or reach claims, awards, new clients or logos. Documented scope only: "paid and organic advertising creative and management" and the two archive case studies' advertising wording.
- No change to the footer's owner-approved six "Promote your business" entries, the header or the global chrome. No new dependency. No pinned stage or scroll hijack.
- Archive images are labelled as material from the former site, never as new deliverables.

## Constraints

- Static export; page comes from `generateStaticParams`. `ogl`, `gsap`, `lenis` already pinned. Tokens and canonical type roles only (`DESIGN_SYSTEM.md`); one CTA reusing `spec-detail__contact`.
- Shared `createWebglStage` lifecycle: DPR at most 1.5, paused offscreen and in hidden tabs, context-lost and chunk-failure fallback, at most 8 draw calls. Fly mode only at 900x700 or larger with motion and WebGL; otherwise an original SVG poster with identical content.
- Every motion rate is a named constant of at most 3 Hz, fed to shaders as uniforms and scanned by the data check.
- Both themes, 320px to wide desktop, no overflow, keyboard and focus, reduced motion.

## Approaches

| | What | Verdict |
|---|---|---|
| A | Section inside the Marketing page | No registry changes, but advertising gets no page of its own |
| **B (chosen)** | Seventh service page, Branding-pattern hero (150svh native sticky, no pin) plus editorial sections | Meets the request; reuses proven modules |
| C | Pinned multi-pillar stage (Events pattern) | Third near-identical fly-through; copy is too thin for five pillars |

## Design

Slug `digital-advertising` (content slug identical). Pieces: `src/lib/digital-advertising.ts` (single source for copy, rates, links), `src/components/digital-advertising/` (hero, scene build and shaders, poster, sections, motion control, CSS), a bespoke branch in `src/app/services/[slug]/page.tsx`, a directory entry, and registry/menu/reel/search wiring.

Page: hero (kicker, headline, one line, scroll cue); the idea ("Say it to the people who matter"-style statement, animated aim diagram); scope of the documented capabilities as native disclosures; Approach "Aim. Place. Learn." as three looping SVG panels with pause control; archive evidence for MYMO and Casabella; one contact CTA, concept note and pager.

Tests: `scripts/digital-advertising-data-check.mjs` (pure; copy bans, link targets, rates, shader scan, assets) run in CI before the build; `scripts/digital-advertising-qa.cjs` registered in `scripts/ci-browser.cjs`; the services route lists in existing QA scripts and `all-pages-theme-qa.cjs` updated in place, never weakened.

## Left to the builder

Scene geometry and shaders, layout details, SVG art, exact section copy within the rules above.

## Calls I made (owner to check)

1. Slug `digital-advertising`; footer untouched.
2. Hero is 150svh with native sticky, like Branding.
3. All copy is a proposal pending owner approval; concept note: "Conceptual illustration and archive artwork, not new client deliverables."
