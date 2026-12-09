# Work W3 media audit and publication ledger

**Audit date:** 8 December 2026  
**Scope:** the six projects in `src/lib/work/projects.ts`  
**Public-media rule:** an accessible file is not presumed publishable. Only Aiwa-published archive material and explicitly disclosed original conceptual art enter the public Work registry.

The typed registry in `src/lib/work/media.ts` is the runtime source of truth. `scripts/work-media-check.mjs` verifies stable IDs, required roles, local references, WebP headers, intrinsic dimensions, aspect ratios, provenance, publication status, alternative text and size ceilings.

## Audit inventory

| Project | Asset and location | Source | Media type | Authenticity | Publication rights | Quality | Suitable placements | Required processing / decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MYMO Express | `public/media/archive/mymo-coffee.webp` | Former Aiwa public website, 2024 archive snapshot | Published campaign artwork | Published Aiwa archive | Approved as previously published archive material; no expanded authorship claim | 1080×1080, good | Hero, execution evidence, case-study archive | Responsive 320/640/1080 WebP variants created; contain rather than crop |
| MYMO Express | `public/media/work/mymo-express/*.webp` | Original W3 generation and art direction | Editorial still life | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized production derivatives | Landscape, List, Grid, mobile, opening, two details, social | No logo/UI embedded; every use carries conceptual provenance |
| MYMO Express | Legacy `mymo-network.svg` / `mymo-express.svg` | Existing Aiwa V3 repository | Vector illustration | Conceptual | Existing public conceptual asset | Clean vector | Compatibility and legacy consumers | Retained; no longer primary Work presentation media |
| Casabella Oman | `public/media/archive/casabella-discount.webp` | Former Aiwa public website, 2024 archive snapshot | Published campaign artwork | Published Aiwa archive | Approved as previously published archive material; no expanded authorship claim | 1080×1080, good | Hero, execution evidence, case-study archive | Responsive 320/640/1080 WebP variants created; contain rather than crop |
| Casabella Oman | `public/media/work/casabella-oman/*.webp` | Original W3 generation and art direction | Interiors editorial still life | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized production derivatives | Landscape, List, Grid, mobile, opening, two details, social | Explicitly not presented as a store, real Casabella product or delivered campaign |
| BEST by Genetco | `public/media/work/best-genetco/*.webp` | Original W3 generation and art direction | Generic product editorial | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized derivatives | Landscape, List, Grid, mobile, opening, two details, social | Fictional unbranded forms; BEST deliverables remain unconfirmed |
| BEST by Genetco | `public/media/technology/best-appliances/*` | Owner-supplied technology intake | Website captures | Unverified public capture | **Pending rights review** | Responsive variants already optimized | None in public W3 Work pages | Do not publish through Work registry until owner approves capture, redaction and relationship |
| Aqua Petro Chemicals | `public/media/work/aqua-petro/*.webp` | Original W3 generation and art direction | Industrial/scientific still life | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized derivatives | Landscape, List, Grid, mobile, opening, two details, social | Disclosure states it is not a facility, employee, equipment or operations photograph |
| Aqua Petro Chemicals | `public/media/technology/aqua-petro-chemicals/*` | Owner-supplied technology intake | Website captures | Unverified public capture | **Pending rights review** | Responsive variants already optimized | None in public W3 Work pages | Requires publication approval and confirmation that captured content is current and non-sensitive |
| RazMazaan | `public/media/work/razmazaan/*.webp` | Original W3 generation and art direction | Hospitality editorial still life | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized derivatives | Landscape, List, Grid, mobile, opening, two details, social | No menu, food dish, packaging, interior or logo represented as delivered work |
| RazMazaan | `public/media/client-logos/web/{300,600}/razmazaan.webp` | Owner-supplied client-logo package | Client mark | Supplied identity asset | **Rights confirmation pending in logo-library record** | Raster softness noted | None in W3 project media | Keep out of W3 case study until publication permission is confirmed |
| Vitamin Phones | `public/media/work/vitamin-phones/*.webp` | Original W3 generation and art direction | Technology/device editorial | Conceptual | Approved only with conceptual disclosure | 1536×1024 master; 10 optimized derivatives | Landscape, List, Grid, mobile, opening, two details, social | Screens are deliberately blank; no fabricated interface or customer data |
| Vitamin Phones | `public/media/client-logos/web/{300,600}/vitamin-phones.webp` | Owner-supplied client-logo package | Client/POS mark | Supplied identity asset | **Rights and intended lockup confirmation pending** | Source note requires confirmation | None in W3 project media | Confirm “POINT OF SALE” lockup and publication permission before integration |

No approved Vitamin Phones product capture or sanitised POS screenshot exists in the audited repository. That is an explicit content blocker, not an engineering omission.

## Runtime asset roles

Each project receives seven source-aware asset records covering nine roles: landscape cover, gallery cover, List thumbnail, mobile cover, case-study opening, detail study A, detail study B, execution showcase and social preview. MYMO and Casabella each add one approved published-archive record. Across the six projects the registry contains **44 asset records, 56 role placements and 66 responsive files**.

## Measured output

| Project | Files | Total | Smallest | Largest |
| --- | ---: | ---: | ---: | ---: |
| Aqua Petro | 10 | 463,726 B | 9,614 B | 87,068 B |
| BEST by Genetco | 10 | 357,982 B | 6,028 B | 78,984 B |
| Casabella Oman | 13 | 913,874 B | 7,630 B | 162,480 B |
| MYMO Express | 13 | 824,384 B | 8,282 B | 136,964 B |
| RazMazaan | 10 | 1,050,358 B | 14,936 B | 210,580 B |
| Vitamin Phones | 10 | 326,774 B | 5,798 B | 68,164 B |

The complete production set is approximately **3.94 MB**. Small simple images compress below the nominal lower targets without lowering the chosen WebP quality; the validator enforces upper budgets and exact intrinsic dimensions.

## Final art-direction prompts

All six masters were generated with the built-in image workflow, then inspected and converted locally into crop-specific WebP derivatives. Common constraints: 3:2 master, photorealistic material lighting, crop-safe focal point, no logo, no readable text, no watermark, no artificial people and no representation of generated content as delivered client work.

- **MYMO — Connected by Design:** warm paper-white set, restrained burnt orange, translucent communication card, metallic network lines and tactile community nodes; human, accessible financial connectivity without application UI.
- **Casabella — A New Retail Language:** natural-light interiors editorial with an original sculptural chair-like form, travertine, linen, walnut and restrained vermilion; explicitly not a real product or store.
- **BEST — Making the Everyday Visible:** cool architectural product studio with fictional unbranded appliance silhouettes, controlled daylight, mineral grey and brushed metal; explicitly not BEST product photography.
- **Aqua Petro — Science with a Human Face:** controlled industrial laboratory still life with clear vessels, steel plates, deep blue structure and one cyan fluid element; no facility, employee or hazardous-process claim.
- **RazMazaan — An Identity Worth Gathering Around:** warm hospitality still life using saffron linen, brass tableware, whole spices and tactile paper; no actual menu, food dish, packaging or interior claim.
- **Vitamin Phones — Commerce Connected:** precise contemporary counter with generic phone, tablet and POS device, blank neutral screens and restrained violet details; no fabricated UI or data.

## Outstanding publication blockers

1. Approve or reject the owner-supplied Aqua Petro and BEST website captures for use outside the Technology intake.
2. Supply and approve sanitised Vitamin Phones POS, inventory and storefront captures; confirm that no customer, financial, credential or internal URL data remains.
3. Confirm public-use rights for the RazMazaan and Vitamin Phones supplied marks, including whether the Vitamin “POINT OF SALE” lockup is the intended public identity.
4. Provide original Casabella, RazMazaan and MYMO identity applications if the portfolio should move beyond archive evidence and conceptual editorial support.

Until those decisions are recorded, the public site intentionally prefers honest conceptual editorial art over plausible-looking fabricated deliverables.

## Creatives portfolio placeholders (9 Dec 2026)

`public/media/creatives-portfolio/placeholder-*.svg` are original placeholder illustrations for `/portfolio/creatives`, not client work and not part of the Work registry. The archive images `ridhwan-showcase.webp` (carries third-party brands) and `production-team.webp` (blurred stock-style photograph that does not show Aiwa work) are deliberately not used there. Replace the placeholders only with media cleared for publication and record its provenance here.

## Campaigns portfolio placeholders (9 Dec 2026)

`public/media/campaigns-portfolio/placeholder-*.svg` are original placeholder illustrations for `/portfolio/campaigns`, not client work and not part of the Work registry. No archive or client media is used on that page until real campaign material is cleared for publication.
