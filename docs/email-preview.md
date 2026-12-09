# Email preview and compatibility

Run `node scripts/email-preview.mjs` for 10 sanitized deterministic HTML/plain-text fixtures in `test-artifacts/email`.
Run `node scripts/email-visual-qa.mjs` after Playwright Chromium installation for 360/720px and light/dark screenshot captures. This does not send any mail, use secrets or expose a public endpoint.

**Limitations:** Chromium screenshots approximate email rendering but do not establish Roundcube, Gmail, Outlook or Apple Mail compatibility. Actual inbox delivery and Roundcube light/dark readability must be independently verified. Forced dark-mode inversions can change colors beyond the author's CSS control.

The logo is generated from the original WebP as a transparent PNG by the build; its dark purple letterforms are set against a solid white masthead, with fallback alt text when images are blocked.