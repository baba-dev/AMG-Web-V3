"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CloudCog, FileText, Mail, QrCode, ReceiptText, Sparkles, Store } from "lucide-react";
import { offeringProject } from "@/lib/context-navigation";
import type { SaasProduct } from "@/lib/saas-products";
import { SaasScene } from "./saas-scene";

const icons = { aiwamail: Mail, "aiwa-creators": Sparkles, "menu-minute": QrCode, storefront: Store, "web-hosting": CloudCog, "bababuilds-erp": ReceiptText } as const;
const roles = ["hello", "sales", "support"] as const;
const cleanHost = (value: string) =>
  value.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 36) || "yourcompany.com";
const delay = (ms: number) => ({ animationDelay: ms + "ms" });

/** Interactive explorer for every offering. Auto-cycles while visible until the visitor interacts. */
export function SaasExplorer({ products }: { products: readonly SaasProduct[] }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [domain, setDomain] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const shown = cleanHost(domain);
  const product = products[active];
  const evidence = offeringProject(product.id);

  useEffect(() => {
    // Deep link from the homepage: /products/saas?offering=menu-minute
    const wanted = new URLSearchParams(window.location.search).get("offering");
    const index = products.findIndex((item) => item.id === wanted);
    if (index >= 0) queueMicrotask(() => { setActive(index); setTouched(true); });
  }, [products]);

  useEffect(() => {
    const root = ref.current;
    if (!root || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    let visible = false;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.35 });
    io.observe(root);
    const id = window.setInterval(() => {
      if (visible && !root.matches(":hover,:focus-within")) setActive((value) => (value + 1) % products.length);
    }, 5200);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [touched, products.length]);

  const linkProps = product.link.kind === "external" ? { target: "_blank", rel: "noopener", "aria-label": product.link.label.toLowerCase() + " (opens in a new tab)" } : {};
  return (
    <div className="saas-explorer" ref={ref} data-work-pause style={{ "--p": product.accent } as React.CSSProperties}>
      <div className="saas-explorer__tabs" role="group" aria-label="Offerings">
        {products.map((item, i) => {
          const Icon = icons[item.id];
          return <button key={item.id} type="button" aria-pressed={active === i} onClick={() => { setTouched(true); setActive(i); }} style={{ "--p": item.accent } as React.CSSProperties}>
            <Icon size={22} aria-hidden="true"/><span>{item.name}</span><small>0{i + 1}</small>
          </button>;
        })}
      </div>
      <div className="saas-explorer__panel">
        <svg viewBox="0 0 800 450" className="saas-explorer__svg" aria-hidden="true" focusable="false" key={product.id}><SaasScene id={product.id}/></svg>
        <span className="saas-explorer__badge">{product.category.toUpperCase()}</span>
        {product.badge && <span className="saas-explorer__badge saas-explorer__badge--status">{product.badge.toUpperCase()}</span>}
      </div>
      <div className="saas-explorer__detail" key={product.id + "-detail"} aria-live={touched ? "polite" : "off"}>
        <span className="saas-eyebrow">0{active + 1} / 0{products.length}</span>
        <h3>{product.name}</h3>
        <p className="saas-explorer__lead">{product.lead}</p>
        <p>{product.copy}</p>
        <ul className="saas-chips">{product.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
        {product.docs.length > 0 && <ul className="saas-docs" aria-label={product.name + " downloads"}>
          {product.docs.map((doc) => <li key={doc.href}><a href={doc.href} target="_blank" rel="noopener" aria-label={doc.label + " (PDF, " + doc.size + ", opens in a new tab)"}>
            <FileText size={20} aria-hidden="true"/><span>{doc.label}</span><small>PDF / {doc.size}</small></a></li>)}
        </ul>}
        {product.id === "aiwamail" && <div className="saas-domain">
          <label htmlFor="saas-domain-input">Try your domain</label>
          <input id="saas-domain-input" type="text" inputMode="url" autoComplete="off" spellCheck={false} maxLength={60} placeholder="yourcompany.com" value={domain} onChange={(event) => setDomain(event.target.value)}/>
          <ul aria-label="Example addresses on your domain">{roles.map((role, i) => <li key={role + shown} style={delay(i * 80)}>{role}@<strong>{shown}</strong></li>)}</ul>
          <small>Illustration of domain-based addresses, not an account setup.</small>
        </div>}
        {product.link.kind === "internal"
          ? <Link className="saas-visit" href={product.link.href}>{product.link.label} <ArrowUpRight size={20} aria-hidden="true"/></Link>
          : <a className="saas-visit" href={product.link.href} {...linkProps}>{product.link.label} <ArrowUpRight size={20} aria-hidden="true"/></a>}
        {evidence && <Link className="saas-visit" href={evidence}>SEE THE PRODUCT EXPERIENCE <ArrowUpRight size={20} aria-hidden="true"/></Link>}
      </div>
    </div>
  );
}
