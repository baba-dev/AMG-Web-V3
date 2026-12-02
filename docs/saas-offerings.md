# SaaS offerings page (`/saas`)

Static route listing Aiwa's SaaS and software offerings, linked from the Development mega menu ("SaaS Products").

**Offerings (owner list, 2 Dec 2026), in order:** AiwaMail, Aiwa Creators, MenuMinute, Storefront (POS), Web Hosting, BabaBuilds ERP. Data lives in `src/lib/saas-products.ts`.

**Brochures.** Owner-supplied PDFs are served from `public/downloads/brochures/` and linked from each offering: Aiwa Creators brochure (EN/AR), MenuMinute restaurant brochure and user guide (EN/हिन्दी), BabaBuilds ERP sales brochure. The restaurant brochure was recompressed (20 MB to 2.6 MB; large photographic images only, logos and transparent images untouched); the others are unmodified. The static export workflow checks the files exist. **Not published:** the Aiwa company profile PDF, held for owner review because it contains unverified result figures (e.g. follower and reach numbers), third-party client logos not in the approved Client Directory, stock photography and a legal-entity line. The brochures include business contact details by design (sales email and WhatsApp number, a named sales contact in the Creators brochure).

**Content rules.** Copy comes only from owner-approved sources: `src/lib/development.ts`, `src/lib/work/technology.ts`, and the line published on aiwamail.com ("Professional Email Services By aiwamediagroup.com"). No plans, pricing, feature lists, customer numbers or product URLs beyond those on record. Illustrations are original, conceptual, and not product screenshots; private POS media stays excluded.

**Destinations (all open in a new tab).** AiwaMail `https://aiwamail.com/`; MenuMinute `https://food.bababuilds.com/` (portfolio record; spelled MenuMinute per the owner); Storefront (POS) `https://pos.bababuilds.com/` and BabaBuilds ERP `https://erp.bababuilds.com/` (owner-supplied 2 Dec 2026). Web Hosting has no product page on record, so it links to the contact enquiry.

**Open items for the owner:** a one-line description and official URL for Web Hosting; confirm the contact details printed in the brochures may be public; decide whether the company profile should be published after a content review. The "Try your domain" box only illustrates domain-based addresses.

**Motion.** Reuses the shared kit (`work-motion.*`): ticker, scrubbed statement, counters, reveals, progress bar, calligraphy (`tech`, `innovation`). Illustrations pause offscreen and are static under reduced motion; the explorer auto-cycles until first interaction.
