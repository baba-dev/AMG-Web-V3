# F2 — Site-wide design-system consolidation

Base: F1 merge 426d229. The homepage remains the visual authority. No route, catalogue, API, secrets, DNS, payment or email changes. No new dependencies or fonts.

## Implementation

| Phase | Change | Remaining acceptance |
|---|---|---|
| F2.1 | Root editorial palette and semantic typography roles; preserve existing fit-aware display roles. | Verify real font loading and heading hierarchy in rendered captures. |
| F2.2 | Generic directory and contextual navigation use shared gutters, reading measure and section rhythm; remove redundant contact/SaaS gutter declarations. | Inspect 320–1440px and confirm cinematic geometry is unchanged. |
| F2.3 | Shared target, field, focus, card and radius tokens adopted by Shop shortcut, service cards, booking, contact, shop and SaaS fields. | Test real input/validation and keyboard journeys. |
| F2.4 | Repair evidenced contrast failures for completed checkout steps, contact accent labels, development scene labels and light media cards in dark mode. Decorative outlined words retain their appearance with legible CSS fallback; they are not reading text. | Rerun full axe audit in #121, inspect both themes and review intentional artwork exceptions. |
| F2.5 | New targeted computed-style contract in the existing IA browser suite; five viewport widths, both themes, actual text/background ratios, control geometry and screenshots. Existing full theme and specialist suites remain. | CI, manual screenshot review, deployed SHA and final F0 evidence run. |

## Design decisions and boundaries

The root CSS file retains the established editorial paper/ink/muted values rather than replacing the operational shadcn palette. Contact keeps its established page-specific surfaces; only its warm accent and gutter are reconciled. Shared field tokens do not impose a boxed treatment on the contact console. Existing artwork, poster fit variants, and cinematic motion are deliberately preserved. Generic directories use the shared role rather than an independent oversized title scale. The 44px minimum applies to controls, not decorative indicators.

The 9 December #121 accessibility artifacts showed contrast failures in 11 route/theme combinations. F2 addresses those selectors at the CSS source; the old axe results are not proof that this branch passes. #121 changes the accessibility suite and several TSX forms; coordinate with its owner before merge, rerun that suite on combined main. #111 also edits shop.css for product artwork; F2 edits only form and checkout progress styling, not product media. Reconcile overlaps before integrating that branch.

The new test writes test-artifacts/design-f2/report.json and screenshots. Existing browser diagnostics retain artifacts on failures/manual dispatch; passing PR runs report in job logs. Use manual dispatch for retained review screenshots if needed. No pixel-perfect comparison or whole-site WCAG conformance is asserted. Compare homepage and representative service, shop, portfolio and contact captures against the F1 baseline using the same browser and viewport; verify actual focus and scroll behavior. Keep production unchanged until all required CI checks pass and manual review is accepted.

Local clone/build execution unavailable: container DNS cannot resolve github.com, local Node differs from the repository's pinned version. Changes and tests are committed through GitHub; GitHub Actions must execute them. Production acceptance is pending.
