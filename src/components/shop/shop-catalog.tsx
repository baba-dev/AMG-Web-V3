"use client";

import { useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import { shopCategories, shopItems, type ShopItem } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";
import { whatsappLink } from "@/lib/shop/whatsapp";
import { useBasket } from "./basket-provider";
import { ShopThumb } from "./shop-thumb";

function Price({ item }: { item: ShopItem }) {
  if (item.unitBaisa === null) return <p className="shop-item__price">Custom quotation</p>;
  return <p className="shop-item__price"><span>from {formatOmr(item.unitBaisa)}</span>{item.unitLabel ? ` / ${item.unitLabel}` : ""}<small> excl. VAT</small></p>;
}

export function ShopCatalog() {
  const basket = useBasket();
  const [announce, setAnnounce] = useState("");
  const categories = shopCategories();
  return (
    <div className="shop-catalog">
      <p className="shop-sr" role="status" aria-live="polite">{announce}</p>
      <nav className="shop-cats" aria-label="Shop categories">
        {categories.map(c => <a key={c.slug} href={`#shop-${c.slug}`}>{c.title}</a>)}
      </nav>
      {categories.map(group => (
        <section key={group.slug} id={`shop-${group.slug}`} className="shop-group" aria-labelledby={`shop-${group.slug}-title`}>
          <header className="shop-group__head">
            <h2 id={`shop-${group.slug}-title`}>{group.title.toUpperCase()}.</h2>
            <p>{group.items.length} {group.items.length === 1 ? "service" : "services"}</p>
          </header>
          <ul className="shop-list">
            {group.items.map(item => {
              const idx = shopItems.indexOf(item);
              const inBasket = basket.lines.find(l => l.id === item.id)?.qty ?? 0;
              const atMax = inBasket >= item.maxQty;
              return (
                <li key={item.id} className="shop-item" data-item-id={item.id} data-mode={item.mode}>
                  <ShopThumb seed={idx} />
                  <div className="shop-item__body">
                    <h3>{item.title}</h3>
                    <p className="shop-item__summary">{item.summary}</p>
                    <Price item={item} />
                    <p className="shop-item__meta">{item.timeline.split(";")[0]}</p>
                    <details className="shop-item__more">
                      <summary>What is included</summary>
                      <dl>
                        <dt>We need from you</dt><dd>{item.requirements}</dd>
                        <dt>Revisions</dt><dd>{item.revisions}</dd>
                        <dt>Not included</dt><dd>{item.exclusions}</dd>
                      </dl>
                    </details>
                  </div>
                  {item.mode === "checkout" ? (
                    <button type="button" className="shop-add" disabled={atMax} onClick={() => { basket.add(item.id); setAnnounce(`${item.title} added to basket.`); }}>
                      {atMax ? "MAXIMUM IN BASKET" : <><Plus size={18} aria-hidden="true" />{inBasket ? "ADD ANOTHER" : "ADD TO BASKET"}</>}
                      <span className="shop-sr"> — {item.title}</span>
                    </button>
                  ) : (
                    <a className="shop-add shop-add--chat" href={whatsappLink(item)} target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={18} aria-hidden="true" />{item.unitBaisa === null ? "ASK FOR A QUOTE" : "CHAT ON WHATSAPP"}
                      <span className="shop-sr"> — {item.title} (opens WhatsApp in a new tab)</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
