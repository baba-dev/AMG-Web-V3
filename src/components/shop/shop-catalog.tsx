"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { shopItems, type ShopKind } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";
import { useBasket } from "./basket-provider";

const groups: readonly { kind: ShopKind; title: string; lead: string }[] = [
  { kind: "service", title: "SERVICES.", lead: "Book Aiwa's team for the work." },
  { kind: "email", title: "PROFESSIONAL EMAIL.", lead: "Mailboxes and setup on your own domain." },
  { kind: "credits", title: "TOOL CREDITS.", lead: "Credit packs for Aiwa's tools." },
];

export function ShopCatalog() {
  const basket = useBasket();
  const [announce, setAnnounce] = useState("");
  return (
    <div className="shop-catalog">
      <p className="shop-sr" role="status" aria-live="polite">{announce}</p>
      {groups.map(group => (
        <section key={group.kind} className="shop-group" data-kind={group.kind} aria-labelledby={`shop-${group.kind}-title`}>
          <header className="shop-group__head">
            <h2 id={`shop-${group.kind}-title`}>{group.title}</h2>
            <p>{group.lead}</p>
          </header>
          <ul className="shop-list">
            {shopItems.filter(i => i.kind === group.kind).map(item => {
              const inBasket = basket.lines.find(l => l.id === item.id)?.qty ?? 0;
              const atMax = inBasket >= item.maxQty;
              return (
                <li key={item.id} className="shop-item" data-item-id={item.id}>
                  <div className="shop-item__body">
                    <h3>{item.title}</h3>
                    <p className="shop-item__summary">{item.summary}</p>
                    <p className="shop-item__price"><span>{formatOmr(item.unitBaisa)}</span> / {item.unitLabel}</p>
                  </div>
                  <button type="button" className="shop-add" disabled={atMax} onClick={() => { basket.add(item.id); setAnnounce(`${item.title} added to basket.`); }}>
                    {atMax ? "MAXIMUM IN BASKET" : <><Plus size={18} aria-hidden="true" />{inBasket ? "ADD ANOTHER" : "ADD TO BASKET"}</>}
                    <span className="shop-sr"> — {item.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
