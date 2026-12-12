import { shopLaunched } from "./shop/launch";
import { iaRoutes as r, servicePath } from "./routes";

export type FooterLink = Readonly<{ label: string; href: string }>;
/** Published destinations, except the owner-approved Legal placeholder. */
export const footerGroups: readonly Readonly<{ title: string; links: readonly FooterLink[] }>[] = [
  { title: "Get Started", links: [
    { label: "About Us", href: r.about },
    { label: "Resources", href: r.resources },
    ...(shopLaunched ? [{ label: "Aiwa Shop", href: r.shop }] : []),
    { label: "Contact Us", href: r.contact },
    { label: "Legal", href: "#" },
  ] },
  { title: "Promote your business", links: [
    { label: "Digital Marketing", href: servicePath("marketing") },
    { label: "I.T Development", href: servicePath("development") },
    { label: "Web Development", href: servicePath("web-development") },
    { label: "App Development", href: servicePath("app-development") },
    { label: "Management Systems", href: servicePath("management-systems") },
    { label: "I.T Support & Cloud", href: servicePath("it-support") },
    { label: "Video Production", href: servicePath("film-motion") },
    { label: "Digital Branding", href: servicePath("branding") },
    { label: "Events Orchestration", href: servicePath("events") },
  ] },
  { title: "Learn about Aiwa", links: [
    { label: "Portfolio", href: r.portfolio },
    { label: "Our Office", href: r.office },
    { label: "Our Clients", href: r.clients },
    { label: "Case Studies", href: r.caseStudies },
    { label: "Products & SaaS", href: r.products },
    { label: "Customer Testimonials", href: r.testimonials },
  ] },
];
export const footerStart: FooterLink = { label: "WORK WITH AIWA", href: r.contact + "#enquiries" };
export const footerLegal: readonly FooterLink[] = [
  { label: "PRIVACY NOTES", href: r.privacy },
  { label: "SITE TERMS", href: r.terms },
];
export const footerPhone = { label: "+968 9613 8461", href: "tel:+96896138461" };
export { aiwaSocialProfiles as footerSocials } from "./aiwa-presence";
