"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Plus, Search } from "lucide-react";
import { shopCategories, shopItems, type ShopItem } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";
import { whatsappLink } from "@/lib/shop/whatsapp";
import { useBasket } from "./basket-provider";
import { ShopThumb } from "./shop-thumb";
import { burstAt } from "./shop-burst";

type Mode = "all" | "online" | "chat";
const modes: readonly { id: Mode; label: string }[] = [
  { id: "all", label: "All" },
  { id: "online", label: "Buy online" },
  { id: "chat", label: "Via WhatsApp" },
];

function Price({ item }: { item: ShopItem }) {
  if (item.unitBaisa === null) return <p className="shop-item__price"><span>Custom quote</span></p>;
  return (
    <p className="shop-item__price">
      <small>from</small><span>{formatOmr(item.unitBaisa)}</span>
      {item.unitLabel && <em>/ {item.unitLabel}</em>}
    </p>
  );
}

export function ShopCatalog() {
  const basket = useBasket();
  const [announce, setAnnounce] = useState("");
  const [mode, setMode] = useState<Mode>("all");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const root = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shopCategories()
      .map(c => ({
        ...c,
        items: c.items.filter(i =>
          (mode === "all" || (mode === "online" ? i.mode === "checkout" : i.mode === "whatsapp")) &&
          (!q || `${i.title} ${i.summary} ${i.category}`.toLowerCase().includes(q))),
      }))
      .filter(c => c.items.length > 0);
  }, [mode, query]);
  const shown = categories.reduce((n, c) => n + c.items.length, 0);

  // Reveal cards as they scroll in. Cards are visible by default; this only adds a one-off entrance when motion is allowed.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...node.querySelectorAll<HTMLElement>(".shop-item")].filter(el => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    cards.forEach((el, i) => { el.dataset.reveal = "pending"; el.style.setProperty("--reveal-delay", `${(i % 2) * 70}ms`); });
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.reveal = "in"; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    cards.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [categories]);

  // Highlight the category chip for the section in view.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(entries => {
      const hit = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id.replace(/^shop-/, ""));
    }, { rootMargin: "-20% 0px -65% 0px" });
    node.querySelectorAll(".shop-group").forEach(g => io.observe(g));
    return () => io.disconnect();
  }, [categories]);

  return (
    <div className="shop-catalog" ref={root}>
      <p className="shop-sr" role="status" aria-live="polite">{announce}</p>
      <div className="shop-tools">
        <div className="shop-search">
          <Search size={18} aria-hidden="true" />
          <label className="shop-sr" htmlFor="shop-search">Search services</label>
          <input id="shop-search" type="search" placeholder="Search services" value={query} autoComplete="off" onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="shop-modes" role="group" aria-label="How you want to buy">
          {modes.map(m => (
            <button key={m.id} type="button" className="shop-mode" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
        </div>
        <p className="shop-count" role="status" aria-live="polite">{shown} {shown === 1 ? "service" : "services"}</p>
      </div>
      <nav className="shop-cats" aria-label="Shop categories">
        {categories.map(c => (
          <a key={c.slug} href={`#shop-${c.slug}`} aria-current={active === c.slug ? "true" : undefined}>{c.title}</a>
        ))}
      </nav>
      {shown === 0 && (
        <div className="shop-none">
          <p>Nothing matches that search. Try fewer words, or ask us on WhatsApp for something custom.</p>
          <button type="button" className="shop-back" onClick={() => { setQuery(""); setMode("all"); }}>CLEAR FILTERS</button>
        </div>
      )}
      {categories.map((group, gi) => (
        <section key={group.slug} id={`shop-${group.slug}`} className="shop-group" aria-labelledby={`shop-${group.slug}-title`}>
          <header className="shop-group__head">
            <span className="shop-group__num" aria-hidden="true">{String(gi + 1).padStart(2, "0")}</span>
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
                  <div className="shop-item__art">
                    <ShopThumb seed={idx} />
                    <span className="shop-badge">{item.mode === "checkout" ? "BUY ONLINE" : item.unitBaisa === null ? "QUOTE" : "PLAN"}</span>
                    {inBasket > 0 && <span className="shop-inbasket">{inBasket} IN BASKET</span>}
                  </div>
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
                    <button type="button" className="shop-add" disabled={atMax} onClick={e => { basket.add(item.id); burstAt(e.currentTarget); setAnnounce(`${item.title} added to basket.`); }}>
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
