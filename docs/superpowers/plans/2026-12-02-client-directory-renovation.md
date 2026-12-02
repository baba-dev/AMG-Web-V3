# Client Directory renovation plan (`/work/clients`)

Status: **draft for owner approval.** Nothing below is implemented except the first item.

## Done with this plan
- Removed "Technology Portfolio" from the **Work** mega-menu (`src/lib/site-navigation.ts`). The route `/work/technology` and the Development menu link are unchanged.

## Where the page is today (observed 2 Dec 2026, 1440 and 390 wide, dark)
Strong bones: hero collage, searchable/sortable index with Gallery / Index / Play views, industry filters with counts, native dossier dialogs, FLIP reordering. Gaps against the rest of the site:
1. **Own palette.** A lime accent and pill filters set it apart from `/work`, which uses the shared `--work-accent` coral and square-edged controls. `DESIGN_SYSTEM.md` forbids route palettes in page chrome.
2. **Little scroll choreography.** Beyond the hero, nothing responds to scroll; `/work` now has ticker, manifesto, reveals and progress.
3. **No Thuluth calligraphy**, unlike `/work` and `/specialisms/tech`.
4. **Thin connective content.** Most brands show only a logo and an industry; 2 identities are held pending confirmation.
5. **Weak bridge to the rest of Work.** The three discipline links at the bottom are the only cross-links.
6. Directory CSS is a separate 372-line file with its own type/spacing choices; needs normalising to shared roles.

## Proposed slices (one PR, several commits)
1. **Tokens and chrome parity.** Swap lime for the shared accent via the Work token set (or `aiwa-polish.css` editorial tokens), square the filter chips and controls to the `/work` vocabulary, align type roles to `src/styles/typography.css`. Both themes. *No visual redesign of logo cards (white logo panels stay).*
2. **Hero.** Keep GOOD COMPANY and the four-card collage; add pointer depth on the cards, a staged entrance, and the `design`/`oman` Thuluth word through `InkCalligraphy`. Add the client-name ticker used on `/work` only if it reads differently enough (decision below).
3. **Scroll motion.** Statement band with scroll-scrubbed words and counters (brand count, industry count, both derived from the registry), staged card reveals as rows enter, reading-progress bar, sticky filter bar polish. All behind `prefers-reduced-motion`, content visible without JS.
4. **Content depth.** Dossier: add industry, linked selected-work project (already in the registry) and the official website where supplied; "Related work" strip by shared industry/discipline. No invented services, dates, results or endorsements.
5. **Industry navigation.** Turn industry filters into a short editorial rail with counts; empty states and clear/reset kept; URL state preserved (`q`, `industry`, `view`, `sort`).
6. **Cross-links and ending.** Replace the generic outro with links to Selected Work, Case Studies and Contact, matching the `/work` ending.
7. **QA and docs.** Extend `scripts/client-directory-qa.cjs` for new interactions; both themes at 320 / 390 / 768 / 1024 / 1440; keyboard and dialog focus; reduced motion; static-export link check; update `docs/client-directory-release.md`.

## Constraints carried over
Static export only, no new dependencies, shared header/footer untouched, white logo surfaces and 300/600 asset pairs kept, no active-client or results claims, the two pending-identity logos stay hidden.

## Decisions needed from the owner
1. Retire the lime accent in favour of the shared coral? (Recommended; otherwise a documented rationale is required.)
2. Ticker on this page too, or keep `/work`'s ticker unique?
3. Are the 2 pending logos (RCS Oman / Renaissance, Vitamin Phones) now confirmed?
4. Industry tags and publication permission for all 27: confirmed, or still to review?
5. Which Arabic words? Existing traced words (`design`, `innovation`, `oman`) are available now; client-specific words such as عملاء or شركاء need supplied source images.

## Risks
Calligraphy rights note still asks to confirm the image generator's terms. Public site checks for several client domains were inconclusive earlier, so link uptime must be rechecked before launch.
