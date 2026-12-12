import type { ServiceSlug } from "@/lib/routes";

/** Sales panel above each reader-first service page's contact call to action. Claims stay within the approved specialism scope. */
export type ServiceSales = Readonly<{ kicker: string; headline: string; copy: string }>;

export const serviceSales: Partial<Record<ServiceSlug, ServiceSales>> = {
  "creative-production": {
    kicker: "WHY AIWA",
    headline: "One team from the first sketch to the final frame.",
    copy: "Design, photography, film and motion made together in Muscat, so your campaign looks and sounds like one idea. Tell us what you are launching and we will come back with a direction, a plan and a clear scope.",
  },
  marketing: {
    kicker: "WHY AIWA",
    headline: "Strategy, creative and channels that pull the same way.",
    copy: "Every post, ad and campaign planned as part of one conversation, not a pile of separate deliverables. Tell us the goal and we will map your first move.",
  },
};
