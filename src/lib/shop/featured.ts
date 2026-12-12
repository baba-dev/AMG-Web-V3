import { getItem, type ShopItem } from "./catalog";

/**
 * The three shop services featured at the bottom of each /services page, and where "view all" opens the shop.
 * Keys are the internal service content slugs (see serviceContentSlugs in routes.ts).
 * Picks reflect broad market demand for each division, chosen by the owner's brief; change them here only.
 */
export const serviceShopFeatures = {
  "film-motion": { label: "film and motion", ids: ["AMG-VD-005", "AMG-VD-008", "AMG-VD-001"], query: "category=video-and-film-production,audio-animation-and-motion" },
  creatives: {
    label: "creative", ids: ["AMG-GD-001", "AMG-PH-001", "AMG-VD-001"],
    // Narrower than the whole department so Branding is not repeated: its four non-branding categories.
    query: "category=graphic-and-creative-design,photography,video-and-film-production,audio-animation-and-motion",
  },
  photography: { label: "photography", ids: ["AMG-PH-001", "AMG-PH-004", "AMG-PH-013"], query: "category=photography" },
  marketing: { label: "marketing", ids: ["AMG-MK-002", "AMG-SM-001", "AMG-SE-001"], query: "department=marketing-and-growth" },
  tech: { label: "development", ids: ["AMG-WB-003", "AMG-EC-001", "AMG-SW-003"], query: "department=development" },
  "it-support": { label: "IT support", ids: ["AMG-IT-002", "AMG-EM-001", "AMG-CL-003"], query: "department=business-technology" },
  branding: { label: "branding", ids: ["AMG-BR-001", "AMG-BR-004", "AMG-BR-005"], query: "category=branding-and-identity" },
  "digital-advertising": { label: "digital advertising", ids: ["AMG-MK-002", "AMG-MK-029", "AMG-MK-005"], query: "category=digital-marketing-and-advertising" },
  audio: { label: "audio", ids: ["AMG-AU-013", "AMG-AU-017", "AMG-AU-020"], query: "category=audio-animation-and-motion" },
  events: { label: "events", ids: ["AMG-EV-001", "AMG-EV-011", "AMG-PS-009"], query: "department=events-and-physical-media" },
} as const;

export type ServiceShopKey = keyof typeof serviceShopFeatures;

export function featuredFor(key: string): { label: string; href: string; items: ShopItem[] } | undefined {
  const f = (serviceShopFeatures as Record<string, { label: string; ids: readonly string[]; query: string }>)[key];
  if (!f) return undefined;
  const items = f.ids.map(id => getItem(id)).filter((i): i is ShopItem => !!i);
  return { label: f.label, href: `/shop?${f.query}`, items };
}
