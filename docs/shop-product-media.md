# Shop product media — Signal Collage

Status: **production-ready — all 48 launch artworks are integrated, budgeted and covered by pure and browser QA.**

## Target outcome

The shop's generated rosette and `IMAGE SOON` label are replaced by a bespoke
selling image for every product in the original 48-service launch collection. The selected direction combines tactile
paper collage, dimensional objects, registration marks and Aiwa's vivid signal
palette while keeping the surrounding shop chrome neutral and canonical.

Visual reference: [`shop-media/signal-collage-reference.webp`](shop-media/signal-collage-reference.webp).

## Product and publication contract

- Every slug in `productMediaSlugs` resolves to one local `1600 × 700` WebP under
  `public/media/shop/products/`. Products added by the later 510-service catalogue
  expansion use canonical category artwork until their own collection is commissioned.
- Artwork is original conceptual service illustration. It must not be described
  as client work, a delivered interface, a campaign result or an endorsement.
- No third-party logos or stock media are embedded.
- Card titles, summaries, prices, fulfilment modes and checkout behaviour remain
  owned by the canonical catalogue and are not baked into media.
- The existing card title is the accessible name for the product; the adjacent
  image is intentionally decorative.

## Performance and QA

The required pure CI check `npm run test:shop-media` enforces the 48-file one-to-one
mapping, static WebP format and dimensions, exact-byte duplicate detection,
a 10 KB minimum, a 300 KB per-file cap and a 9 MB total collection cap (decimal bytes).
This is a structural integrity check, not proof of artistic originality.

Shop browser QA checks the canonical slug mapping, actual image decoding at 1600 × 700,
lazy loading, decorative semantics, search, purchase-mode filters, basket interaction,
keyboard focus and reduced motion. It captures light and dark at 320, 390, 768,
1024 and 1440 pixels plus a labelled contact sheet. GitHub retains the review
artifact; inspect it for repeated concepts, cropping and subject clarity before merge.
A passing test is not a substitute for that visual review.

The accepted 48-file collection is optimized below the original 9 MB delivery
budget without changing its agreed dimensions. The manifest remains separate from
the generated catalogue so future catalogue imports cannot silently create broken
image requests.
