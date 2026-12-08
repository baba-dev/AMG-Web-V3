export type ShopKind = "service" | "email" | "credits";

export type ShopItem = Readonly<{
  id: string;
  kind: ShopKind;
  title: string;
  summary: string;
  /** Price per unit in baisa (1 OMR = 1000 baisa). */
  unitBaisa: number;
  maxQty: number;
  unitLabel: string;
}>;

/**
 * Shop catalog, shared by the UI and the checkout functions (single source of truth).
 * PLACEHOLDER entries: the owner supplies the real items, copy and OMR prices.
 */
export const shopItems: readonly ShopItem[] = [
  { id: "service-discovery-session", kind: "service", title: "Discovery session", summary: "A scoped working session to shape your brief. (PLACEHOLDER)", unitBaisa: 25000, maxQty: 5, unitLabel: "session" },
  { id: "service-project-deposit", kind: "service", title: "Project deposit", summary: "Reserve a production slot against an agreed scope. (PLACEHOLDER)", unitBaisa: 100000, maxQty: 10, unitLabel: "deposit" },
  { id: "service-support-block", kind: "service", title: "Support block", summary: "A block of hands-on technical support time. (PLACEHOLDER)", unitBaisa: 60000, maxQty: 10, unitLabel: "block" },
  { id: "email-mailbox-month", kind: "email", title: "Professional mailbox, 1 month", summary: "One professional email account on your domain. (PLACEHOLDER)", unitBaisa: 2500, maxQty: 50, unitLabel: "mailbox-month" },
  { id: "email-mailbox-year", kind: "email", title: "Professional mailbox, 12 months", summary: "One professional email account on your domain for a year. (PLACEHOLDER)", unitBaisa: 25000, maxQty: 50, unitLabel: "mailbox-year" },
  { id: "email-domain-setup", kind: "email", title: "Domain email setup", summary: "DNS, mailbox and device setup for your domain. (PLACEHOLDER)", unitBaisa: 15000, maxQty: 1, unitLabel: "setup" },
  { id: "credits-100", kind: "credits", title: "100 tool credits", summary: "A starter pack of credits for Aiwa tools. (PLACEHOLDER)", unitBaisa: 5000, maxQty: 20, unitLabel: "pack" },
  { id: "credits-500", kind: "credits", title: "500 tool credits", summary: "A team pack of credits for Aiwa tools. (PLACEHOLDER)", unitBaisa: 22000, maxQty: 20, unitLabel: "pack" },
  { id: "credits-1000", kind: "credits", title: "1000 tool credits", summary: "A studio pack of credits for Aiwa tools. (PLACEHOLDER)", unitBaisa: 40000, maxQty: 20, unitLabel: "pack" },
];

export function getItem(id: string): ShopItem | undefined {
  return shopItems.find(item => item.id === id);
}
