import { shopLaunched } from "./shop/launch";
import { iaRoutes as r, servicePath } from "./routes";

export type FooterLink = Readonly<{ label: string; href: string }>;
/** Every link resolves to published content. No placeholder destinations. */
export const footerGroups: readonly Readonly<{ title: string; links: readonly FooterLink[] }>[] = [
  { title: "Get Started", links: [
    { label: "About Us", href: r.about },
    { label: "Resources", href: r.resources },
    { label: "Brochures & Guides", href: r.downloads },
    ...(shopLaunched ? [{ label: "Shop", href: r.shop }] : []),
    { label: "Contact Us", href: r.contact },
    { label: "Book a Meeting", href: r.book },
  ] },
  { title: "Promote your business", links: [
    { label: "Digital Marketing", href: servicePath("marketing") },
    { label: "Social Media", href: servicePath("marketing") },
    { label: "I.T Development", href: servicePath("development") },
    { label: "Video Production", href: servicePath("creative-production") },
    { label: "Digital Branding", href: servicePath("branding") },
    { label: "Events Orchestration", href: servicePath("events") },
    { label: "IT Support", href: servicePath("it-support") },
  ] },
  { title: "Learn about Aiwa", links: [
    { label: "Our Clients", href: r.clients },
    { label: "Case Studies", href: r.caseStudies },
    { label: "Customer Testimonials", href: r.testimonials },
    { label: "Portfolio", href: r.portfolio },
    { label: "Products & SaaS", href: r.products },
    { label: "Our Office", href: r.office },
  ] },
];
export const footerStart: FooterLink = { label: "WORK WITH AIWA", href: r.contact + "#enquiries" };
export const footerLegal: readonly FooterLink[] = [
  { label: "PRIVACY NOTES", href: r.privacy },
  { label: "SITE TERMS", href: r.terms },
];
export const footerPhone = { label: "+968 9613 8461", href: "tel:+96896138461" };
export { aiwaSocialProfiles as footerSocials } from "./aiwa-presence";
