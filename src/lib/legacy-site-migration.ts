/** Old public website navigation inventory, separate from V3 route renames.
 * Discovered from public homepage/footer/shop links and cached page content
 * on 2026-12-08. This is not a complete WordPress or backlink export.
 */
export const oldSiteRedirectRecords = [
  {
    "from": "/about-us",
    "to": "/about",
    "reason": "About company"
  },
  {
    "from": "/i-t-and-web-development",
    "to": "/services/development",
    "reason": "Development menu"
  },
  {
    "from": "/it-development",
    "to": "/services/development",
    "reason": "Development footer link"
  },
  {
    "from": "/digital-marketing",
    "to": "/services/marketing",
    "reason": "Digital marketing"
  },
  {
    "from": "/branding",
    "to": "/services/branding",
    "reason": "Branding"
  },
  {
    "from": "/video-production",
    "to": "/services/creative-production",
    "reason": "Video and photography"
  },
  {
    "from": "/event-planning",
    "to": "/services/events",
    "reason": "Events menu"
  },
  {
    "from": "/events",
    "to": "/services/events",
    "reason": "Events footer link"
  },
  {
    "from": "/clients-showcase",
    "to": "/about/clients",
    "reason": "Client directory"
  },
  {
    "from": "/case-study",
    "to": "/work/case-studies",
    "reason": "Case study collection; preserve complete historical source separately"
  },
  {
    "from": "/customer-testimonials",
    "to": "/about/testimonials",
    "reason": "Testimonials"
  },
  {
    "from": "/contact-us",
    "to": "/contact",
    "reason": "Contact"
  }
] as const;
export const oldSiteRedirects = Object.fromEntries(oldSiteRedirectRecords.map(({from,to})=>[from,to])) as Readonly<Record<string,string>>;

/** Explicit unresolved paths: must not be silently redirected or removed on launch. */
export const migrationHoldPaths = [
  {
    "path": "/our-team",
    "kind": "editorial",
    "reason": "No current roster replacement; preserve historical source or approve retirement."
  },
  {
    "path": "/career",
    "kind": "editorial",
    "reason": "No careers page or replacement application workflow."
  },
  {
    "path": "/social-wall",
    "kind": "editorial",
    "reason": "No equivalent public feed."
  },
  {
    "path": "/staff-portal",
    "kind": "operational",
    "reason": "Validate all staff links and access on preserved origin."
  },
  {
    "path": "/shop",
    "kind": "commerce",
    "reason": "Legacy WooCommerce /shop still needs an explicit continuity/retirement decision. The replacement V3 /shop is statically exported but unlaunched/noindex; it does not preserve old orders, accounts, or checkout."
  },
  {
    "path": "/my-account/edit-account",
    "kind": "commerce",
    "reason": "Account editing must not be redirected to public marketing page."
  },
  {
    "path": "/my-account/orders",
    "kind": "commerce",
    "reason": "Existing orders and customer access require continuity."
  },
  {
    "path": "/wp-content/uploads/2024/06/Aiwa-Profile.pdf",
    "kind": "asset",
    "reason": "Indexed historical profile; preserve exact bytes and access subject to publication review."
  },
  {
    "path": "/product/reels-generation-services",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/videography-services",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/photography-services",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/ai-surveillance-solution",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/wordpress-rescue-services",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/software-development-service",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/linkedin-marketing-services",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/instagram-marketing-service",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/whatsapp-advertisement-service",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/facebook-advertisement-service",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/design-kits",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/logo-designing",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/24-hour-website-development",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/e-commerce-development",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/website-development-basic",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  },
  {
    "path": "/product/professional-email-suite",
    "kind": "commerce",
    "reason": "Observed shop product; keep until purchase flow is retired or migrated."
  }
] as const;
export const launchReviewFamilies = [
  "/cart", "/checkout", "/my-account/*", "/product-category/*", "/product-tag/*",
  "/wp-content/uploads/*", "/wp-json/*", "/wp-admin/*", "/wp-login.php",
  "/sitemap_index.xml", "/wp-sitemap.xml", "/?p=…", "payment callbacks/webhooks",
] as const;
