/** The original 48-product launch collection with bespoke Signal Collage artwork. */
export const productMediaSlugs = [
  "24-hour-express-website", "ai-chatbot-development", "animated-logo", "brand-guidelines-book",
  "business-card-printing", "business-email-migration", "business-growth-package", "cloudflare-configuration",
  "company-profile-design", "complete-brand-identity", "complete-event-management", "complete-social-media-management",
  "corporate-photography", "corporate-presentation-design", "corporate-profile-film", "corporate-website",
  "dedicated-email-server-hosting", "digital-transformation-consulting", "food-and-restaurant-photography",
  "google-ads-management", "google-business-profile-setup", "instagram-reel-production", "landing-page-development",
  "linkedin-advertising", "logo-design", "managed-vps-hosting", "managed-website-hosting", "meta-ads-management",
  "monthly-reels-package", "on-page-seo", "packaging-design", "product-photography", "professional-business-email",
  "restaurant-launch-kit", "restaurant-menu-design", "retail-business-kit", "roll-up-banners", "small-business-website",
  "social-media-design-bundles", "starter-e-commerce-website", "startup-launch-kit", "video-editing",
  "website-maintenance", "website-seo-audit", "website-speed-optimization", "whatsapp-advertising-campaigns",
  "whatsapp-business-api-integration", "wordpress-rescue-service",
] as const;

const productMediaSet = new Set<string>(productMediaSlugs);

export function hasProductMedia(slug: string): boolean {
  return productMediaSet.has(slug);
}

export const productMediaPath = (slug: string) => `/media/shop/products/${slug}.webp`;
