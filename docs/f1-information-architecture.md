# F1 — Information architecture and navigation consolidation

## Dependencies and scope

- PR #123 merged on 10 December 2026 at `72d0776e0889402b55d7f95041fc2af7eaae0f23`; all seven browser shards, pure and export gates passed. Cloudflare confirmed the same production commit and successful deployment `https://b7666d1e.amg-web-v3.pages.dev`.
- PR #124 owns production reconciliation automation. Its revised evidence run [48494322300](https://github.com/baba-dev/AMG-Web-V3/actions/runs/48494322300) reported 720/720 routes and 40/40 browser states with no recorded issues against that release. Mandatory static-export CI and F0 merge are separate gates; do not imply the F1 branch contains unmerged F0 files.
- Preserve current routes, static export, launch flags, approved labels/order, Team and Legal placeholders, and homepage composition. No DNS, cache configuration, payment, email or publication changes.

## F1.1 — Global navigation

Shared controlled AiwaHeader component provides one shell for homepage and inner layout. Each keeps its variant geometry; the homepage retains its existing film refs and orchestration. Path normalization handles clean URLs, trailing slash and .html. Longest canonical matching resolves group overlap, exact destination gets aria-current only once per group. Mobile menu releases scroll lock on desktop resize. Shared skip link, keyboard Escape, arrow navigation and hidden hero controls remain accessible; offscreen faded controls are inert.

## F1.2 — Footer

Inherits the approved footer merge without duplicating its code. Inert Legal placeholder retains #, aria-disabled and tabindex=-1; visual affordance no longer suggests it can be opened. Footer accordion and all exact ordered links are tested.

## F1.3 — Route consolidation and discovery

Keep /products as a meaningful discovery hub rather than retiring it: its six existing approved offerings lead directly to the existing SaaS explorer with offering query and section anchor. Custom development links to the existing service page. No new route or canonical URL; no change to reserved /products/website. The export audit retains the existing missing/obsolete link and route assertions, adds a reachable-route graph and checks the offering anchor. Existing SEO route reachability assertions remain intact. Non-indexed unreachable paths are reported for review, not automatically published.

## F1.4 — Contextual navigation

The six specialisms link to their relevant published division, selected work and case studies; the existing three-item ServiceShopStrip stays authoritative for shop products. All three division portfolios link to relevant services and sibling divisions. Compact, token-based breadcrumb and related navigation is added after the existing bespoke experience rather than modifying hero geometry. Only the three documented software product captures (Creators, MenuMinute, BabaBuilds ERP) gain reciprocal offering/evidence links; no invented case study for other products. Existing specific service-project associations remain unchanged.

## F1.5 — Acceptance

Extend existing always-on IA data and browser suites rather than adding a parallel build. Validate canonical routes, active groups, exact ordered link parity between mobile and desktop, both themes at 1440/768/390 widths, keyboard and Escape, mobile accordion, shop connections, offering query/history and reciprocal evidence. Static-export route and SEO guards still run. Evidence captures go to test-artifacts/navigation-f1; graph to test-artifacts/seo/navigation-graph.json. Existing CI keeps failure/manual diagnostics.

Local clone/build and browser execution are unavailable (network DNS restriction). New tests have not yet been executed here; GitHub Actions is the validation path. Manual review of rendered screenshots, cross-browser scroll restoration and production SHA/deployment verification remain acceptance gates. Do not mark F1 accepted or merge on an unverified head. F0 must be reconciled before F1 merge; keep PR #121 and #111 changes separate.
