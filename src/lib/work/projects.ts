import { createWorkMedia, type WorkMediaCollection } from "./media";

/**
 * Source-backed, conservative copy for Aiwa's publicly documented work.
 *
 * Public sources:
 * https://aiwamediagroup.com/case-study/
 * https://aiwamediagroup.com/branding/
 *
 * Artwork in /public/media/work/ is original *conceptual editorial art*,
 * not a claimed photograph or reproduction of any client campaign.
 */

export type WorkDiscipline =
  | "BRAND IDENTITY"
  | "DIGITAL MARKETING"
  | "CONTENT & PRODUCTION"
  | "DIGITAL EXPERIENCE";

export type WorkProject = Readonly<{
  slug: string;
  client: string;
  title: string;
  discipline: WorkDiscipline;
  shortDescription: string;
  alt: string;
  artwork: `/media/work/${string}.svg`;
  /** Optional artwork published on Aiwa's former public website. */
  archiveArtwork?: `/media/archive/${string}.webp`;
  archiveLabel?: string;
  href: `https://aiwamediagroup.com/${string}`;
  visualLabel: string;
  /** Set true only for the original editorial art shipped with this site. */
  conceptualArt: true;
  media: WorkMediaCollection;
  video?: Readonly<{
    /** An optional locally hosted, explicitly approved MP4. Never required. */
    src: `/media/work/${string}.mp4`;
    poster: `/media/work/${string}.svg`;
  }>;
}>;

export const workProjects = [
  {
    slug: "mymo-express",
    client: "MYMO EXPRESS",
    title: "Connected by design",
    discipline: "BRAND IDENTITY",
    shortDescription: "Brand guidelines and a consistent visual identity for MYMO.",
    alt: "Original conceptual artwork of a mobile banking network, with a stylized SIM chip and connected nodes",
    artwork: "/media/work/mymo-network.svg",
    archiveArtwork: "/media/archive/mymo-coffee.webp",
    archiveLabel: "PUBLISHED AIWA ARCHIVE",
    href: "https://aiwamediagroup.com/branding/",
    visualLabel: "CONNECTION / IDENTITY",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "mymo-express",
      alt: "Conceptual editorial still life of an amber communication card connecting a network of architectural community forms",
      focalPoint: { x: 47, y: 52 },
      caption: "Original conceptual editorial art exploring connection and access; not a MYMO product or campaign photograph.",
      archive: { alt: "MYMO promotional artwork from Aiwa's published archive", label: "Published Aiwa archive, recovered from the former Aiwa website (2024 snapshot)." },
    }),
  },
  {
    slug: "casabella-oman",
    client: "CASABELLA OMAN",
    title: "A new retail language",
    discipline: "BRAND IDENTITY",
    shortDescription: "Retail brand identity and design systems for Casabella Oman.",
    alt: "Original editorial art showing a sculptural chair-like object against vermilion and pink forms",
    artwork: "/media/work/casabella-oman.svg",
    archiveArtwork: "/media/archive/casabella-discount.webp",
    archiveLabel: "PUBLISHED AIWA ARCHIVE",
    href: "https://aiwamediagroup.com/branding/",
    visualLabel: "DESIGN / RETAIL",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "casabella-oman",
      alt: "Conceptual interiors editorial still life with a sculptural chair, travertine, timber and a restrained vermilion plane",
      focalPoint: { x: 56, y: 52 },
      caption: "Original conceptual interiors study; not a Casabella showroom, product photograph or delivered campaign asset.",
      archive: { alt: "Casabella promotional artwork from Aiwa's published archive", label: "Published Aiwa archive, recovered from the former Aiwa website (2024 snapshot)." },
    }),
  },
  {
    slug: "best-genetco",
    client: "BEST BY GENETCO",
    title: "Making the everyday visible",
    discipline: "DIGITAL MARKETING",
    shortDescription: "Aiwa features BEST by Genetco, a home-appliance brand, in its portfolio; specific project deliverables require confirmation.",
    alt: "Original blue editorial composition with a simplified home-appliance silhouette and light",
    artwork: "/media/work/best-genetco.svg",
    href: "https://aiwamediagroup.com/",
    visualLabel: "CULTURE / HOME",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "best-genetco",
      alt: "Conceptual product editorial scene with an unbranded refrigerator-like form and circular ventilation geometry",
      focalPoint: { x: 60, y: 51 },
      caption: "Original conceptual product study using fictional unbranded appliances; not BEST product photography or campaign work.",
    }),
  },
  {
    slug: "aqua-petro",
    client: "AQUA PETRO CHEMICALS",
    title: "Science with a human face",
    discipline: "CONTENT & PRODUCTION",
    shortDescription: "Website, search content, photography and event coverage for an industrial specialist.",
    alt: "Original cyan laboratory-inspired editorial composition with sculptural glass forms",
    artwork: "/media/work/aqua-petro.svg",
    href: "https://aiwamediagroup.com/case-study/",
    visualLabel: "IDEAS / INDUSTRY",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "aqua-petro",
      alt: "Conceptual industrial editorial still life with clear laboratory vessels, steel sample plates and a controlled cyan fluid element",
      focalPoint: { x: 45, y: 52 },
      caption: "Original conceptual industrial study; it does not depict AquaPetro facilities, employees, equipment or operations.",
    }),
  },
  {
    slug: "razmazaan",
    client: "RAZMAZAAN",
    title: "An identity worth gathering around",
    discipline: "BRAND IDENTITY",
    shortDescription: "Restaurant brand guidelines, colour and visual identity for RazMazaan.",
    alt: "Original saffron, maroon and green editorial artwork referencing a dining table and spice forms",
    artwork: "/media/work/razmazaan.svg",
    href: "https://aiwamediagroup.com/branding/",
    visualLabel: "CULTURE / FLAVOUR",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "razmazaan",
      alt: "Conceptual hospitality still life with saffron linen, brass tableware, whole spices and warm natural materials",
      focalPoint: { x: 50, y: 54 },
      caption: "Original conceptual hospitality study; not a RazMazaan menu, interior, food photograph or delivered identity application.",
    }),
  },
  {
    slug: "vitamin-phones",
    client: "VITAMIN PHONES",
    title: "Commerce connected",
    discipline: "DIGITAL EXPERIENCE",
    shortDescription: "Unified point-of-sale, inventory and e-commerce workflows for a phone retailer.",
    alt: "Original violet editorial visual showing illuminated phone-shaped rectangles and transaction lines",
    artwork: "/media/work/vitamin-phones.svg",
    href: "https://aiwamediagroup.com/case-study/",
    visualLabel: "COMMERCE / SYSTEMS",
    conceptualArt: true,
    media: createWorkMedia({
      slug: "vitamin-phones",
      alt: "Conceptual retail technology counter with generic unbranded phone, tablet and point-of-sale devices with blank screens",
      focalPoint: { x: 50, y: 52 },
      caption: "Original conceptual device composition with intentionally blank screens; not a Vitamin Phones interface or production environment.",
    }),
  },
] as const satisfies readonly WorkProject[];

export type FeaturedWorkProject = (typeof workProjects)[number];
export function getWorkProject(slug: string): FeaturedWorkProject | undefined {
  return workProjects.find((project) => project.slug === slug);
}

export function isApprovedPortfolioDestination(href: string): boolean {
  try {
    const url = new URL(href);
    return (
      url.protocol === "https:" &&
      url.hostname === "aiwamediagroup.com" &&
      (url.pathname === "/case-study/" || url.pathname === "/branding/" || url.pathname === "/")
    );
  } catch {
    return false;
  }
}
