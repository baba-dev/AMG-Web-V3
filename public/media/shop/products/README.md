# Shop product artwork

This directory contains one original conceptual product artwork for each of
Aiwa's original 48 launch services. The images illustrate the type of service being sold; they are not
client work, delivered campaign evidence or depictions of a specific customer's
brand.

## Visual contract

- Direction: **Signal Collage** — tactile torn paper, print registration,
  dimensional hero objects and a small set of vivid signal colours on black and
  warm paper.
- Runtime crop: `1600 × 700` WebP (`16:7`).
- Naming: the exact catalogue slug, for example `logo-design.webp`.
- Content: product-specific subject matter, no external brand marks, no service
  title baked into the image, no watermarks and no placeholder copy.
- Accessibility: the adjacent card title and summary carry the meaning; artwork
  is decorative to avoid duplicate announcements.
- Motion: the card may apply a restrained scale/saturation response. The artwork
  itself is static and remains complete with reduced motion.

Run `npm run test:shop-media` to validate completeness, dimensions,
unique file contents and delivery budgets against the canonical catalogue. This is a
required CI gate. Browser QA also decodes the actual exported images and creates
review screenshots; subjective art direction requires visual acceptance.
