import type { ServiceSlug } from "@/lib/routes";

/** Sales panel above each reader-first service page's contact call to action. Claims stay within the approved specialism scope. */
export type ServiceSales = Readonly<{ kicker: string; headline: string; copy: string }>;

export const serviceSales: Partial<Record<ServiceSlug, ServiceSales>> = {
  "creative-production": {
    kicker: "WHY AIWA",
    headline: "One team from the first sketch to the final frame.",
    copy: "Design, photography, film and motion made together in Muscat, so your campaign looks and sounds like one idea. Tell us what you are launching and we will come back with a direction, a plan and a clear scope.",
  },
  "web-development": {
    kicker: "WHY AIWA",
    headline: "Design and engineering in the same room.",
    copy: "The people who shape the site also build it, so what you approve is what ships. Tell us what the site has to do and we will return with a scope and a plan.",
  },
  "app-development": {
    kicker: "WHY AIWA",
    headline: "From first prototype to a working product.",
    copy: "Interface, build and integrations handled by one team in Muscat. Tell us the task the app should make easier and we will map a first version.",
  },
  "management-systems": {
    kicker: "WHY AIWA",
    headline: "Systems shaped around how you already work.",
    copy: "We start from your orders, stock and people, then build the system to fit. Tell us where information gets stuck and we will propose a first module.",
  },
  marketing: {
    kicker: "WHY AIWA",
    headline: "Strategy, creative and channels that pull the same way.",
    copy: "Every post, ad and campaign planned as part of one conversation, not a pile of separate deliverables. Tell us the goal and we will map your first move.",
  },
};
