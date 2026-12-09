import { makeCameraPath, type CameraKeyframe, type SceneBudget, type SceneView, type Vec3 } from "@/lib/pillar-stage";

/**
 * Customer testimonials: statements supplied by the owner (8 Dec 2026), rewritten for presentation without adding claims.
 * Attribution is company-level only: no person names, titles or roles. No stat tiles and no traffic-growth figure; the only
 * numbers are the 3,000 downloads (MyMo) and the 105,000 / 35,000 reach (Casabella), which the published case studies already
 * carry, and they appear only inside those two quotes. Burger Master carries no unconfirmed production claims.
 */
export type SectorId = "web" | "tech" | "marketing" | "events";

export type Sector = Readonly<{ id: SectorId; label: string; line: string; href: string; cta: string }>;
export const sectors: readonly Sector[] = [
  { id: "web", label: "Web and corporate", line: "Websites that carry the credibility of the business behind them.", href: "/about/clients", cta: "VIEW OUR CLIENTS" },
  { id: "tech", label: "Technology and infrastructure", line: "Custom systems, hosting and secure business technology.", href: "/services/development", cta: "SEE DEVELOPMENT" },
  { id: "marketing", label: "Marketing and brand", line: "Campaigns and identities built to be noticed.", href: "/work/case-studies", cta: "READ THE CASE STUDIES" },
  { id: "events", label: "Events", line: "Experiences and presence at live moments.", href: "/services/events", cta: "SEE OUR EVENTS WORK" },
];

export type Testimonial = Readonly<{
  id: string; company: string; sector: SectorId; sectorLine: string; /** Empty when no period was supplied. */ period: string;
  headline: string; body: string; short?: string;
  clientId?: string; workSlug?: string;
  /** Specialism pages that show this statement as a pull-quote, most relevant first. Left empty for pages with owner rules against results or named clients/events (branding, marketing, social, events). */
  specialisms: readonly string[];
  seo: readonly string[];
  event?: Readonly<{ dates: string; show: string; venue: string }>;
}>;

export const testimonials: readonly Testimonial[] = [
  {
    id: "global-wealth-investments", company: "Global Wealth Investments", sector: "web",
    sectorLine: "Wealth management · Financial services", period: "May – June 2026",
    headline: "A digital presence that reflects the calibre of our business.",
    body: "Aiwa Media Group understood that our digital presence needed to communicate confidence, discretion and sophistication. Their team translated our vision into a refined website that reflects the standards expected within the wealth advisory sector. From the visual identity and content presentation to the seamless mobile experience, every detail was thoughtfully considered. Their ability to combine creative direction with technical expertise made them a valuable partner.",
    short: "Aiwa translated our vision into a refined website that reflects the standards of the wealth advisory sector, combining creative direction with technical expertise.",
    clientId: "global-wealth-investments", specialisms: ["tech"],
    seo: ["Premium website design", "financial services websites", "corporate web development"],
  },
  {
    id: "fundoo-toys", company: "Fundoo Toys", sector: "tech",
    sectorLine: "Retail · E-commerce · Business automation", period: "March – April 2026",
    headline: "Technology built around the way our business actually operates.",
    body: "What distinguishes Aiwa Media Group is their willingness to understand the operational challenges behind a business. Rather than offering an off-the-shelf solution, they developed custom WooCommerce and point-of-sale integrations tailored to our retail requirements. From bilingual receipts and refund management to supplier reporting and inventory cost tracking, their work addressed practical challenges across our operations.",
    short: "Aiwa built custom WooCommerce and point-of-sale integrations around our retail operations, from bilingual receipts to supplier reporting and inventory cost tracking.",
    clientId: "fundoo-toys", specialisms: ["tech"],
    seo: ["Custom software development", "WooCommerce development", "retail automation", "POS integration"],
  },
  {
    id: "healthzone-oman", company: "HealthZone Oman", sector: "web",
    sectorLine: "Sports · Lifestyle · Community", period: "January 2026",
    headline: "They captured the energy of our community.",
    body: "We wanted a website that reflected the energy, diversity and ambition of HealthZone. Aiwa Media Group brought that vision to life through a vibrant, contemporary digital experience that feels authentic to our sports community. Their attention to visual storytelling, mobile responsiveness and technical implementation was evident throughout the project.",
    short: "Aiwa brought the energy and ambition of HealthZone to life in a vibrant, contemporary website that feels authentic to our sports community.",
    clientId: "health-zone-padel", specialisms: ["creatives", "tech"],
    seo: ["Website design in Oman", "sports and lifestyle marketing", "responsive web development"],
  },
  {
    id: "the-gulf-post", company: "The Gulf Post", sector: "tech",
    sectorLine: "Digital media · News and publishing", period: "June – July 2025",
    headline: "Dependable technical expertise when it mattered most.",
    body: "In digital publishing, a reliable technology platform is essential. Aiwa Media Group demonstrated exceptional technical understanding while addressing the deployment and infrastructure challenges facing our publication. Their systematic approach to resolving complex application and server issues helped establish a more dependable production environment, with attention to security and application performance.",
    short: "Aiwa's systematic approach to complex application and server issues helped establish a more dependable production environment for our publication.",
    clientId: "the-gulf-post", specialisms: ["tech"],
    seo: ["Laravel development", "server management", "application recovery", "digital publishing infrastructure"],
  },
  {
    id: "ace-pack-international", company: "Ace Pack International", sector: "tech",
    sectorLine: "Enterprise · Business communications · UAE", period: "March – April 2025",
    headline: "Enterprise technology with security and control at its core.",
    body: "Aiwa Media Group helped us establish a self-hosted corporate email infrastructure designed around the security, reliability and administrative control our organisation requires. Their team demonstrated a thorough understanding of enterprise communications, from email authentication and infrastructure protection to user management, with attention to long-term maintainability.",
    short: "Aiwa helped us establish a self-hosted corporate email infrastructure built around the security, reliability and administrative control our organisation requires.",
    specialisms: ["tech"],
    seo: ["Enterprise IT solutions", "corporate email hosting", "cloud infrastructure"],
  },
  {
    id: "global-phone-technology", company: "Global Phone Technology Groups", sector: "web",
    sectorLine: "Technology · Electronics · Distribution", period: "December 2024 – January 2025",
    headline: "A stronger digital foundation for an ambitious business.",
    body: "Our business needed a digital presence capable of presenting our diverse capabilities through a clear and professional experience. Aiwa Media Group delivered a website that brings together thoughtful design, modern web technology and a strong technical foundation. Their focus on performance, security and search engine optimisation showed that a corporate website must do more than look impressive.",
    short: "Aiwa delivered a website that brings together thoughtful design, modern web technology and a strong technical foundation, with a focus on performance, security and search.",
    specialisms: ["tech"],
    seo: ["Corporate website development in Oman", "technical SEO", "website security"],
  },
  {
    id: "aqua-petrochemicals-web", company: "Aqua Petrochemicals", sector: "web",
    sectorLine: "Industrial · Petrochemicals · B2B", period: "November – December 2023",
    headline: "They understood the importance of credibility in our industry.",
    body: "For a business operating in the petrochemical sector, our online presence must communicate professionalism, reliability and technical credibility. Aiwa Media Group combined a professional digital presentation with secure infrastructure, performance optimisation and search visibility. We appreciated their ability to translate the needs of a specialised industrial business into an accessible and technically robust corporate website.",
    short: "Aiwa translated the needs of a specialised industrial business into an accessible, technically robust corporate website that communicates credibility.",
    clientId: "aquapetro-chemicals", workSlug: "aqua-petro", specialisms: ["tech", "corporate"],
    seo: ["Industrial website design", "B2B web development", "technical SEO"],
  },
  {
    id: "falcon-logistics-defence", company: "Falcon Logistics & Defence Services", sector: "web",
    sectorLine: "Logistics · Aviation · Oil and gas", period: "July 2023",
    headline: "Complex business capabilities, communicated with clarity.",
    body: "Presenting the capabilities of a multi-sector organisation requires an understanding of both business communication and technology. Aiwa Media Group helped us communicate our expertise across logistics, aviation and industrial services through a cohesive corporate website. Their approach balanced professional presentation with performance, security and accessibility.",
    short: "Aiwa helped us communicate our expertise across logistics, aviation and industrial services through a cohesive corporate website.",
    clientId: "falcon-services-logistics", specialisms: ["corporate", "tech"],
    seo: ["Logistics website development", "corporate communications", "B2B digital solutions"],
  },
  {
    id: "mymo-express", company: "MyMo Express", sector: "marketing",
    sectorLine: "FinTech · Brand management · Digital marketing · App promotion", period: "",
    headline: "Aiwa turned an ambitious idea into a brand people noticed.",
    body: "Introducing an innovative mobile banking solution requires more than conventional advertising. It requires building awareness, establishing trust and communicating a new concept in a way that connects with people. Aiwa Media Group brought these elements together through strategic brand management, digital marketing and targeted advertising. Their campaigns helped us achieve over 3,000 app downloads within 30 days.",
    short: "Aiwa helped us turn an innovative banking concept into a brand that connects with people. Their integrated digital marketing and advertising campaigns helped generate over 3,000 app downloads within 30 days.",
    workSlug: "mymo-express", specialisms: [],
    seo: ["FinTech marketing", "app promotion", "brand management", "Google Ads management"],
  },
  {
    id: "casabella-oman", company: "Casabella Oman", sector: "marketing",
    sectorLine: "Retail · Consumer brands · Digital advertising · Social media", period: "",
    headline: "Creative thinking backed by measurable results.",
    body: "What we value about working with Aiwa Media Group is their ability to combine creative thinking with a commercially focused marketing strategy. Their understanding of consumer behaviour and the Omani retail market helped us strengthen our digital presence and reach new audiences. Our campaign achieved a reach of 105,000 within just seven days, including 35,000 in organic reach.",
    short: "Aiwa combines creative thinking with a strong understanding of retail marketing. A campaign reach of 105,000 in just seven days showed their ability to turn strategy into audience engagement.",
    workSlug: "casabella-oman", specialisms: [],
    seo: ["Retail marketing in Oman", "social media management", "digital advertising"],
  },
  {
    id: "burger-master-event", company: "Burger Master Event, Muscat", sector: "events",
    sectorLine: "Events · Food and beverage · Experiential marketing", period: "",
    headline: "Creating an experience, not just an event.",
    body: "A successful food event is about more than bringing people together. It is about creating an atmosphere that celebrates food, connects brands with their audiences and leaves people with something memorable. Aiwa Media Group brought a creative and energetic approach to Burger Master in Muscat, understanding the importance of audience experience and brand presence.",
    short: "Aiwa understands that memorable events are built around people and experiences. Their creative approach brought together the energy of food culture, brand presence and audience engagement.",
    specialisms: [],
    seo: ["Event management in Muscat", "food festivals in Oman", "experiential marketing"],
  },
  {
    id: "aquapetro-opes-2024", company: "AquaPetro Chemicals, OPES 2024", sector: "events",
    sectorLine: "Corporate events · Industrial communications · Content production", period: "April 2024",
    headline: "Making specialist expertise visible on an international stage.",
    body: "Representing a specialist industrial business at a major energy exhibition requires a considered approach to corporate communication. For our presence at the Oman Petroleum & Energy Show, Aiwa Media Group understood the importance of presenting our technical capabilities through clear, professional and engaging visual communication.",
    short: "Aiwa knows how to communicate complex industrial expertise through professional visual storytelling, making them a valuable partner for corporate events and exhibitions.",
    clientId: "aquapetro-chemicals", specialisms: ["corporate", "creatives"],
    seo: ["Corporate event coverage in Oman", "exhibition marketing", "industrial photography"],
    event: { dates: "22–24 April 2024", show: "Oman Petroleum & Energy Show", venue: "Oman Convention & Exhibition Centre, Muscat" },
  },
];

export const getTestimonial = (id: string) => testimonials.find(t => t.id === id);
export const forClient = (clientId: string) => testimonials.filter(t => t.clientId === clientId);
export const forWork = (slug: string) => testimonials.filter(t => t.workSlug === slug);
/** The most relevant statement for a specialism page, in data order. */
export const forSpecialism = (slug: string) => testimonials.find(t => t.specialisms.includes(slug));
export const homepageShorts = () => testimonials.filter(t => t.short);
/** Homepage carousel: only statements whose client has a supplied logo (public/media/client-logos/web). */
export const homepageVoices = () => testimonials.filter(t => t.short && t.clientId);
export const voiceLogo = (clientId: string, size: 300 | 600) => "/media/client-logos/web/" + size + "/" + clientId + ".webp";

export const testimonialsContent = {
  rootId: "testimonials",
  headingText: "Customer Testimonials",
  kicker: "CUSTOMER TESTIMONIALS",
  heroHeadline: ["WHAT CLIENTS", "SAY."],
  lead: "Twelve statements from eleven clients across web, technology, marketing and events.",
  featuredLabel: "Featured statement",
  closingLine: "Statements shared with Aiwa by its clients.",
  conceptNote: "Conceptual constellation; each node is one statement.",
} as const;

/**
 * Photosensitivity: every drift, link and shimmer rate the hero uses is listed here, each at most 3 Hz.
 * The shaders receive these as uniforms, so this list is the source of truth.
 */
export const testimonialsRates = {
  driftHz: 0.15,   // slow wander of the dust
  linkHz: 0.2,     // soft pulse travelling along the cluster links
  shimmerHz: 0.5,  // gentle twinkle of the nodes
  loopHz: 0.2,     // the CSS motion-graphic loops
} as const;
export const flashRatesHz: readonly number[] = Object.values(testimonialsRates);

export const testimonialsBudget: SceneBudget = { instancesPerCluster: 1500, totalInstances: 1500, drawCalls: 8, maxDpr: 1.5 };
export const testimonialsView: SceneView = { fovDeg: 40, shiftX: -0.38, near: 0.1, far: 120 };

/** Twelve nodes in four sector clusters: web upper left, technology lower left, marketing upper right, events lower right. */
export const nodeLayout: readonly Readonly<{ id: string; sector: SectorId; position: Vec3 }>[] = [
  { id: "global-wealth-investments", sector: "web", position: [-2.6, 2.3, 0] },
  { id: "healthzone-oman", sector: "web", position: [-1.2, 2.7, 0.3] },
  { id: "global-phone-technology", sector: "web", position: [-2.9, 1.0, -0.3] },
  { id: "aqua-petrochemicals-web", sector: "web", position: [-1.5, 1.2, 0.2] },
  { id: "falcon-logistics-defence", sector: "web", position: [-0.3, 1.9, -0.2] },
  { id: "fundoo-toys", sector: "tech", position: [-2.5, -1.2, 0.2] },
  { id: "the-gulf-post", sector: "tech", position: [-1.1, -2.1, -0.3] },
  { id: "ace-pack-international", sector: "tech", position: [-2.4, -2.6, 0.3] },
  { id: "mymo-express", sector: "marketing", position: [1.6, 2.5, 0.2] },
  { id: "casabella-oman", sector: "marketing", position: [2.8, 1.3, -0.2] },
  { id: "burger-master-event", sector: "events", position: [1.5, -1.5, 0.3] },
  { id: "aquapetro-opes-2024", sector: "events", position: [2.7, -2.5, -0.2] },
];

/** Extremes of everything the hero draws; the framing check projects these as well as every node. */
export const testimonialsExtent: readonly Vec3[] = [[-3.2, -3.2, 0], [3.2, -3.2, 0], [3.2, 3.2, 0], [-3.2, 3.2, 0]];

const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 17], target: [0, 0, 0] },
  { at: 1, position: [1.2, 0.8, 15.5], target: [0, 0, 0] },
];
export const testimonialsCameraAt = makeCameraPath(keyframes);
