# Customer Testimonials "Constellation" design

Status: approved approach (A) and title by the owner, 8 Dec 2026; this document is the design for review before planning.

## Intent
A top-level page, **Customer Testimonials**, at `/testimonials`: an `ogl` hero followed by normal, readable editorial content, the same pattern as `/specialisms/branding`. It turns 12 supplied client statements into proof that is easy to read and easy to find from the rest of the site.

## Goals
- One hero scene of 12 nodes (one per testimonial) grouped by sector, assembling as the reader scrolls.
- Readable body: featured quote, sector filter over all 12 testimonials, per-sector onward links, one contact CTA.
- Reuse the shared kit (`createWebglStage`, `createSceneLoader`, `StageRuntime`, `useScrollRuntime`, sticky 150svh hero, `remapScroll`, fly/static fallback) and the Branding page patterns.
- Integrate the content elsewhere: client directory, case studies and work pages, specialism pages, homepage, footer and menu.

## Non-goals and anti-goals
- No invented speakers, titles, results or dates. Attribution is company-level only (owner decision). No named individuals.
- No stat tiles, and no 170% traffic claim (owner: leave out the historical reported figures). The 3,000 downloads (MyMo) and 105K / 35K reach (Casabella) appear only inside those two quotes, as the case-study pages already publish them.
- No logo walls implying more engagements than the 12 quotes; client marks only where the registry already has them.
- Burger Master carries no production, attendance, sponsor or logistics claims (owner note in the source). Its quote is general, as supplied.
- Nothing flashes above 3 Hz; no scroll hijack; no hero that is necessary to read the content.

## Content (owner supplied, rewritten for presentation)
Twelve entries, each: id, company, sector line, period, headline quote, body, short version (carousel), sector group, and placements. Aqua Petrochemicals appears twice (website 2023, OPES 2024 event: 22–24 April 2024, Oman Convention & Exhibition Centre, Muscat); the two are **not** merged. Source order: Global Wealth Investments, Fundoo Toys, HealthZone Oman, The Gulf Post, Ace Pack International, Global Phone Technology Groups, Aqua Petrochemicals (website), Falcon Logistics & Defence Services, MyMo Express, Casabella Oman, Burger Master Event, AquaPetro Chemicals OPES 2024. SEO focus text drives page metadata and placement, not visible copy. Company names in the client directory ("Health Zone Padel", "AquaPetro Chemicals") are matched through an explicit id map, not by string.

Sector groups (the constellation clusters and the filter): Web and corporate, Technology and infrastructure, Marketing and brand, Events.

## Page structure (`/testimonials`)
1. **Hero** (sticky 150svh, fly mode only): kicker CUSTOMER TESTIMONIALS, headline, one-line lead. Scene: dust forms 12 nodes in four clusters and links them as scroll progresses. Static/no-WebGL/reduced-motion: an SVG poster of the same constellation with all text visible.
2. **Featured quote:** one large quote, rotating only by user choice (previous/next buttons), never autoplaying.
3. **All testimonials:** sector filter (buttons with `aria-pressed`, "All" default) over a card grid; each card shows company, sector, period, headline, and body. No JS means all 12 show.
4. **Where this connects:** per-sector links to Work, Clients, Case studies, and the matching specialism.
5. **Finale:** the single contact CTA and the shared specialism-style pager.

Typography follows the homepage roles verified against the Branding fix: Anton display, Space Grotesk 400 body at the shared size, Space Grotesk 600 uppercase labels, unnumbered descriptive kickers, no local type scale.

## Integration (all approved)
- Footer "Customer Testimonials" link and a mega-menu entry (About group) point to `/testimonials`.
- Client directory: "Read testimonial" link on cards for matching clients.
- Case studies and work pages (MyMo, Casabella, AquaPetro, others as matched): a short pull-quote with a link to the page.
- Specialism pages (Development, Branding, Events, Marketing and others): one relevant quote each, driven by the placements data.
- Homepage: a short-quote carousel using the short versions, with pause control and no autoplay under reduced motion.
- A single `testimonials` data module is the source for all of it.

## Approaches considered
A (chosen): constellation hero, node per testimonial, clustered by sector. Reuses the Branding engine, links the scene to real clients.
B: a quote-mark forge. Cheaper but a near-copy of Branding, with less meaning.
C: typographic hero without WebGL. Lightest, but not the hero style requested.

## Constraints
Static Cloudflare export, no new dependencies, both themes, 320px to wide desktop, keyboard and reduced-motion support, 44px targets, the shared header/footer/menu as single sources, CI policy (data check in the workflow, QA suite registered in `ci-browser.cjs`).

## Left to the builder
Node layout, scene shaders and camera path (within the Branding budget: at most 8 draw calls, ≤3 Hz rates, framing check), card styling, exact link wording, and the integration component shapes. Rulings are recorded in the plan ledger. Copy still needs the owner's final read, and the statements need company-level publication sign-off to be recorded in the data.

## Open items
Owner final copy approval; a lighter phone scene (as for other pages) remains undecided.
