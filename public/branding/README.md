# Official Aiwa identity assets

The site owner supplied Aiwa Media Group's official logo and favicon on 2 December 2026. The local delivery assets preserve the supplied artwork's shapes and colours: the horizontal logo has transparent padding removed and is optimized at 480 × 172; the icon is centered on a 192 × 192 transparent canvas. Retain the original uploads as archival masters.

The official horizontal logo has purple emblem artwork and dark-ink lettering. The shared `AiwaBrand` component uses the same transparent asset in both themes, without a white badge. On dark backgrounds, `src/components/aiwa-brand.css` overlays **only the wordmark region** in white to make the text readable; the purple emblem is unchanged. The overlay is aligned with the original asset and uses its cached URL, rather than duplicating or redrawing the logo. In light mode the untouched dark lettering remains visible. Validate both themes on the homepage, inner headers and shared footer.

- `aiwa-logo.webp`: official horizontal brandmark used by global site branding.
- `aiwa-icon.png`: tab icon, Apple touch icon and web manifest icon.
