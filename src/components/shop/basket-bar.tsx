"use client";

import { useBasket } from "./basket-provider";
import { usePathname } from "next/navigation";
import { formatOmr, vatOf } from "@/lib/shop/pricing";

/** Phone-only floating basket bar on the shop page, so the total and checkout are always one tap away. */
export function BasketBar() {
  const { count, totalBaisa, ready } = useBasket();
  const path = usePathname().replace(/\/$/, "");
  if (!ready || count === 0 || path !== "/shop") return null;
  return (
    <div className="aiwa-site shop-bar" role="region" aria-label="Basket summary">
      <p><strong key={count} className="shop-pop">{count}</strong> {count === 1 ? "item" : "items"} <span>{formatOmr(totalBaisa + vatOf(totalBaisa))} incl. VAT</span></p>
      <a className="shop-bar__go" href="#shop-basket">VIEW BASKET</a>
    </div>
  );
}
