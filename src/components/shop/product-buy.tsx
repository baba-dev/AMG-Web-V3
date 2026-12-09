"use client";

import Link from "next/link";
import { MessageCircle, Plus } from "lucide-react";
import type { ShopItem } from "@/lib/shop/catalog";
import { whatsappLink } from "@/lib/shop/whatsapp";
import { useBasket } from "./basket-provider";
import { burstAt } from "./shop-burst";

/** The product page call to action: basket for online items, a drafted WhatsApp message otherwise. */
export function ProductBuy({ item }: { item: ShopItem }) {
  const basket = useBasket();
  if (item.mode !== "checkout") {
    return (
      <a className="shop-add shop-add--chat shop-product__cta" href={whatsappLink(item)} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={18} aria-hidden="true" />{item.unitBaisa === null ? "ASK FOR A QUOTE" : "START ON WHATSAPP"}
        <span className="shop-sr"> (opens WhatsApp in a new tab)</span>
      </a>
    );
  }
  const inBasket = basket.lines.find(l => l.id === item.id)?.qty ?? 0;
  const atMax = inBasket >= item.maxQty;
  return (
    <div className="shop-product__buy">
      <button type="button" className="shop-add shop-product__cta" disabled={atMax} onClick={e => { basket.add(item.id); burstAt(e.currentTarget); }}>
        {atMax ? "MAXIMUM IN BASKET" : <><Plus size={18} aria-hidden="true" />{inBasket ? "ADD ANOTHER" : "ADD TO BASKET"}</>}
      </button>
      <p className="shop-sr" role="status" aria-live="polite">{inBasket ? `${item.title}: ${inBasket} in basket.` : ""}</p>
      {inBasket > 0 && <Link className="shop-product__basket" href="/shop/checkout">{inBasket} IN BASKET · CHECK OUT</Link>}
    </div>
  );
}
