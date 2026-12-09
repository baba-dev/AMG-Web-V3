"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { featuredFor } from "@/lib/shop/featured";
import { productPath } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";
import "./service-shop-strip.css";

/** Compact "buy online" row at the bottom of a service page: three featured shop services and a filtered link to the shop. */
export function ServiceShopStrip({ service }: { service: string }) {
  const feature = featuredFor(service);
  const root = useRef<HTMLElement>(null);
  // Cards are visible by default; this only adds a one-off staggered entrance when motion is allowed.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...node.querySelectorAll<HTMLElement>(".svc-shop__card")].filter(el => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    cards.forEach((el, i) => { el.dataset.svcReveal = "pending"; el.style.setProperty("--reveal-delay", `${i * 90}ms`); });
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.svcReveal = "in"; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -10% 0px" });
    cards.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  if (!feature) return null;
  return (
    <section ref={root} className="svc-shop spec-pad" aria-labelledby={`svc-shop-${service}`} data-service-shop={service}>
      <header className="svc-shop__head">
        <div>
          <span className="svc-shop__kicker">BUY ONLINE / FROM THE SHOP</span>
          <h2 id={`svc-shop-${service}`}>START WITH THESE.</h2>
        </div>
        <Link className="svc-shop__all" href={feature.href}>View all {feature.label} services <ArrowRight size={18} aria-hidden="true" /></Link>
      </header>
      <ul className="svc-shop__list">
        {feature.items.map(item => (
          <li key={item.id} className="svc-shop__card">
            <h3><Link href={productPath(item)}>{item.title}</Link></h3>
            <p className="svc-shop__summary">{item.summary}</p>
            <p className="svc-shop__price">
              {item.unitBaisa === null ? <span>Custom quote</span> : <><small>from</small><span>{formatOmr(item.unitBaisa)}</span>{item.unitLabel && <em>/ {item.unitLabel}</em>}</>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
