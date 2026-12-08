/** Shared placeholder for destinations that do not exist yet. Replace with the real route when the page ships. */
export const footerPlaceholder = "#";

export type FooterLink = Readonly<{ label: string; href: string }>;

/**
 * Footer destinations. Every `href` is an existing static route (checked against the export);
 * `footerPlaceholder` marks pages that are planned but not built (team, testimonials, downloads, a Marketing
 * specialism, an Events specialism, a service brochure).
 */
export const footerGroups: readonly Readonly<{ title: string; links: readonly FooterLink[] }>[] = [
  { title: "Get Started", links: [
    { label: "About Us", href: "/about" },
    { label: "Service Brochure", href: footerPlaceholder },
    { label: "Book a Meeting", href: "/book" },
    { label: "Contact Us", href: "/contact" },
  ] },
  { title: "Promote your business", links: [
    { label: "Digital Marketing", href: footerPlaceholder },
    { label: "Social Media", href: "/specialisms/social" },
    { label: "I.T Development", href: "/specialisms/tech" },
    { label: "Video Production", href: "/specialisms/creatives" },
    { label: "Digital Branding", href: "/specialisms/branding" },
    { label: "Events Orchestration", href: "/specialisms/events" },
  ] },
  { title: "Learn about Aiwa", links: [
    { label: "Our Team", href: footerPlaceholder },
    { label: "Our Clients", href: "/work/clients" },
    { label: "Case Studies", href: "/work/case-studies" },
    { label: "Customer Testimonials", href: "/testimonials" },
    { label: "Contact Us", href: "/contact" },
    { label: "Downloadables", href: footerPlaceholder },
  ] },
];

export const footerStart: FooterLink = { label: "WORK WITH AIWA", href: "/contact#enquiries" };
export const footerLegal: readonly FooterLink[] = [
  { label: "PRIVACY NOTES", href: "/privacy" },
  { label: "SITE TERMS", href: "/terms" },
];
export const footerPhone = { label: "+968 9613 8461", href: "tel:+96896138461" };
// Official profiles are maintained in src/lib/aiwa-presence.ts.
export { aiwaSocialProfiles as footerSocials } from "./aiwa-presence";
