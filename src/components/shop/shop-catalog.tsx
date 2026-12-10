"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Plus, Search, X } from "lucide-react";
import { productPath, shopDepartments, shopItems, type ShopItem } from "@/lib/shop/catalog";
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

const PAGE = 24;
const departments = shopDepartments();
const categoryIndex = new Map(departments.flatMap(d => d.categories.map(c => [c.slug, { ...c, department: d.slug }] as const)));
const matchesMode = (i: ShopItem, mode: Mode) => mode === "all" || (mode === "online" ? i.mode === "checkout" : i.mode === "whatsapp");

export function ShopCatalog() {
  const basket = useBasket();
  const [announce, setAnnounce] = useState("");
  const [mode, setMode] = useState<Mode>("all");
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);
  const root = useRef<HTMLDivElement>(null);

  // Deep links such as /shop?category=photography (also used by product breadcrumbs).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // category accepts a comma list (the Creative service page links to four categories at once).
    const wanted = (params.get("category") ?? "").split(",").filter(c => categoryIndex.has(c));
    const d = params.get("department") ?? "";
    // Deferred so the first client render matches the static HTML.
    queueMicrotask(() => {
      const home = wanted.length ? categoryIndex.get(wanted[0])!.department : "";
      if (wanted.length && wanted.every(c => categoryIndex.get(c)!.department === home)) { setCats(wanted); setDept(home); }
      else if (d && departments.some(x => x.slug === d)) setDept(d);
    });
  }, []);
  const choose = (nextDept: string, nextCats: string[]) => {
    setDept(nextDept); setCats(nextCats); setLimit(PAGE);
    const url = new URL(window.location.href);
    url.searchParams.delete("department"); url.searchParams.delete("category");
    if (nextCats.length) url.searchParams.set("category", nextCats.join(",")); else if (nextDept) url.searchParams.set("department", nextDept);
    window.history.replaceState(null, "", url);
  };
  // Category chips toggle: none selected means the whole department.
  const toggleCat = (deptSlug: string, c: string) => choose(deptSlug, cats.includes(c) ? cats.filter(x => x !== c) : [...cats, c]);

  // Counts follow the search and the buying mode, so a chip never promises items that the other filters hide.
  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shopItems.filter(i => matchesMode(i, mode) && (!q || `${i.title} ${i.summary} ${i.category} ${i.department}`.toLowerCase().includes(q)));
  }, [mode, query]);
  const counts = useMemo(() => {
    const byDept = new Map<string, number>(), byCat = new Map<string, number>();
    for (const i of base) { byDept.set(i.departmentSlug, (byDept.get(i.departmentSlug) ?? 0) + 1); byCat.set(i.categorySlug, (byCat.get(i.categorySlug) ?? 0) + 1); }
    return { byDept, byCat };
  }, [base]);
  const filtered = useMemo(() => base.filter(i => (!cats.length || cats.includes(i.categorySlug)) && (!dept || i.departmentSlug === dept)), [base, dept, cats]);
  const visible = filtered.slice(0, limit);
  const groups = useMemo(() => {
    const out: { slug: string; title: string; items: ShopItem[] }[] = [];
    for (const i of visible) {
      const last = out[out.length - 1];
      if (last && last.slug === i.categorySlug) last.items.push(i); else out.push({ slug: i.categorySlug, title: i.category, items: [i] });
    }
    return out;
  }, [visible]);
  const activeDept = departments.find(d => d.slug === dept);
  const activeCats = cats.map(c => categoryIndex.get(c)!.title);

  // Reveal cards as they scroll in. Cards are visible by default; this only adds a one-off entrance when motion is allowed.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...node.querySelectorAll<HTMLElement>(".shop-item:not([data-reveal])")].filter(el => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    cards.forEach((el, i) => { el.dataset.reveal = "pending"; el.style.setProperty("--reveal-delay", `${(i % 3) * 70}ms`); });
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.reveal = "in"; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    cards.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  const chip = (label: string, count: number, on: boolean, onClick: () => void, key: string) => (
    <li key={key}>
      <button type="button" className="shop-chip" aria-pressed={on} disabled={count === 0 && !on} onClick={onClick}>
        {label}<span className="shop-chip__n">{count}</span>
      </button>
    </li>
  );

  return (
    <div className="shop-catalog" ref={root}>
      <p className="shop-sr" role="status" aria-live="polite">{announce}</p>
      <div className="shop-tools">
        <div className="shop-search">
          <Search size={18} aria-hidden="true" />
          <label className="shop-sr" htmlFor="shop-search">Search services</label>
          <input id="shop-search" type="search" placeholder="Search services" value={query} autoComplete="off" onChange={e => { setQuery(e.target.value); setLimit(PAGE); }} />
        </div>
        <div className="shop-modes" role="group" aria-label="How you want to buy">
          {modes.map(m => (
            <button key={m.id} type="button" className="shop-mode" aria-pressed={mode === m.id} onClick={() => { setMode(m.id); setLimit(PAGE); }}>{m.label}</button>
          ))}
        </div>
        <p className="shop-count" role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? "service" : "services"}</p>
      </div>

      <p className="shop-note">Starting prices in Omani rials, excluding 5% VAT. Monthly plans and custom work are agreed on WhatsApp before anything is charged.</p>
      <section className="shop-filter" aria-label="Filter by category">
        <div className="shop-filter__row">
          <span className="shop-filter__label" id="shop-dept-label">DEPARTMENT</span>
          <ul className="shop-chips" aria-labelledby="shop-dept-label">
            {chip("All", base.length, !dept, () => choose("", []), "all")}
            {departments.map(d => chip(d.title, counts.byDept.get(d.slug) ?? 0, dept === d.slug && !cats.length, () => choose(d.slug, []), d.slug))}
          </ul>
        </div>
        {activeDept && (
          <div className="shop-filter__row shop-filter__row--sub">
            <span className="shop-filter__label" id="shop-cat-label">CATEGORY</span>
            <ul className="shop-chips" aria-labelledby="shop-cat-label">
              {chip(`All ${activeDept.title}`, counts.byDept.get(activeDept.slug) ?? 0, !cats.length, () => choose(activeDept.slug, []), "all-" + activeDept.slug)}
              {activeDept.categories.map(c => chip(c.title, counts.byCat.get(c.slug) ?? 0, cats.includes(c.slug), () => toggleCat(activeDept.slug, c.slug), c.slug))}
            </ul>
          </div>
        )}
        {(dept || cats.length > 0) && (
          <p className="shop-filter__active">
            <span>Showing <strong>{activeCats.length ? activeCats.join(", ") : activeDept?.title}</strong></span>
            <button type="button" className="shop-filter__clear" onClick={() => choose("", [])}><X size={14} aria-hidden="true" />CLEAR CATEGORY</button>
          </p>
        )}
      </section>

      {filtered.length === 0 && (
        <div className="shop-none">
          <p>Nothing matches that search. Try fewer words, or ask us on WhatsApp for something custom.</p>
          <button type="button" className="shop-back" onClick={() => { setQuery(""); setMode("all"); choose("", []); }}>CLEAR FILTERS</button>
        </div>
      )}
      {groups.map((group, gi) => (
        <section key={group.slug + gi} id={`shop-${group.slug}`} className="shop-group" aria-labelledby={`shop-${group.slug}-title`}>
          <header className="shop-group__head">
            <span className="shop-group__num" aria-hidden="true">{String(gi + 1).padStart(2, "0")}</span>
            <h2 id={`shop-${group.slug}-title`}>{group.title.toUpperCase()}.</h2>
            <p>{group.items.length} {group.items.length === 1 ? "service" : "services"}</p>
          </header>
          <ul className="shop-list">
            {group.items.map(item => {
              const inBasket = basket.lines.find(l => l.id === item.id)?.qty ?? 0;
              const atMax = inBasket >= item.maxQty;
              return (
                <li key={item.id} className="shop-item" data-item-id={item.id} data-item-slug={item.slug} data-mode={item.mode}>
                  <div className="shop-item__art">
                    <ShopThumb slug={item.slug} fallbackSrc={`/media/shop/${item.categorySlug}.jpg`} />
                    <span className="shop-badge">{item.mode === "checkout" ? "BUY ONLINE" : item.unitBaisa === null ? "QUOTE" : "PLAN"}</span>
                    {inBasket > 0 && <span className="shop-inbasket">{inBasket} IN BASKET</span>}
                  </div>
                  <div className="shop-item__body">
                    <h3><Link href={productPath(item)}>{item.title}</Link></h3>
                    <p className="shop-item__summary">{item.summary}</p>
                    <Price item={item} />
                    <p className="shop-item__meta">{item.timeline.split(";")[0]}</p>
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
      {filtered.length > visible.length && (
        <div className="shop-more">
          <p className="shop-count">Showing {visible.length} of {filtered.length}</p>
          <button type="button" className="shop-back" onClick={() => { setLimit(l => l + PAGE); setAnnounce(`Showing ${Math.min(limit + PAGE, filtered.length)} of ${filtered.length} services.`); }}>SHOW {Math.min(PAGE, filtered.length - visible.length)} MORE</button>
        </div>
      )}
    </div>
  );
}
