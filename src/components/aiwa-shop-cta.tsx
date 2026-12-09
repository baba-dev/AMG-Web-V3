import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { iaRoutes } from "@/lib/routes";
import "./aiwa-shop-cta.css";

/** Shared commerce shortcut; the shop is a published static route. */
export function AiwaShopCta() {
  return (
    <a className="aiwa-shop-cta" href={iaRoutes.shop} aria-label="Visit the Aiwa shop">
      <ShoppingBag size={16} strokeWidth={1.9} aria-hidden="true" />
      <span className="aiwa-shop-cta__label">SHOP</span>
      <ArrowUpRight className="aiwa-shop-cta__arrow" size={15} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
}
