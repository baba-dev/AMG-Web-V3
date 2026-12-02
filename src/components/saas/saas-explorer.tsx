"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CloudCog, FileText, Mail, QrCode, ReceiptText, Sparkles, Store } from "lucide-react";
import type { SaasProduct } from "@/lib/saas-products";

const icons = { aiwamail: Mail, "aiwa-creators": Sparkles, "menu-minute": QrCode, storefront: Store, "web-hosting": CloudCog, "bababuilds-erp": ReceiptText } as const;
const roles = ["hello", "sales", "support"] as const;
const cleanHost = (value: string) =>
  value.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 36) || "yourcompany.com";
const delay = (ms: number) => ({ animationDelay: ms + "ms" });

/** Original conceptual scenes, drawn per product. Not product screenshots. */
function Scene({ id }: { id: SaasProduct["id"] }) {
  switch (id) {
    case "aiwamail":
      return <g>{[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 150 + (i % 3) * 170, y = 100 + Math.floor(i / 3) * 140;
        return <g key={i} className="saas-scene__pop" style={delay(i * 90)}>
          <rect x={x} y={y} width="140" height="104" rx="14" fill="currentColor" opacity={i % 2 ? 0.82 : 1}/>
          <path d={`M${x + 18} ${y + 30} L${x + 70} ${y + 66} L${x + 122} ${y + 30}`} fill="none" stroke="#17151a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          <rect x={x + 18} y={y + 78} width="64" height="8" rx="4" fill="#17151a" opacity=".5"/>
        </g>;
      })}</g>;
    case "aiwa-creators":
      return <g>
        {[0, 1, 2, 3].map((i) => <g key={i} className="saas-scene__pop" style={delay(i * 110)}>
          <rect x={120 + i * 150} y="70" width="130" height="200" rx="14" fill={["#b9a2f9", "#ff8fb7", "#8ea5ff", "#f2ad67"][i]}/>
          <circle cx={185 + i * 150} cy="140" r="26" fill="#fff" opacity=".75"/>
          <path d={`M${120 + i * 150} 270 q65 -90 130 0 z`} fill="#17151a" opacity=".35"/>
          <rect x={136 + i * 150} y="238" width="48" height="8" rx="4" fill="#fff" opacity=".8"/>
        </g>)}
        <g className="saas-scene__slide" style={delay(520)}>
          <rect x="120" y="304" width="560" height="64" rx="32" fill="#25232b" stroke="currentColor" strokeWidth="3"/>
          <text x="156" y="344" fill="#cfcfd6" fontSize="20" fontFamily="var(--type-mono)">Describe it. Make it 9:16.</text>
          <circle cx="640" cy="336" r="22" fill="currentColor"/>
          <path d="M630 336 h20 m-8 -8 l8 8 l-8 8" fill="none" stroke="#17151a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
        {[[96, 60, 12], [700, 96, 9], [712, 280, 11]].map(([x, y, r], i) => <path key={i} className={"saas-art__spark saas-art__spark--" + i} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#fff"/>)}
      </g>;
    case "menu-minute":
      return <g>
        <g className="saas-scene__pop"><rect x="120" y="90" width="190" height="190" rx="16" fill="#fff"/>
          {Array.from({ length: 36 }, (_, i) => ((i * 7 + (i >> 2)) % 3 !== 0) && <rect key={i} x={140 + (i % 6) * 25} y={110 + Math.floor(i / 6) * 25} width="19" height="19" rx="3" fill="#17151a"/>)}
          <text x="215" y="318" textAnchor="middle" fill="currentColor" fontSize="20" fontFamily="var(--type-mono)">SCAN TO ORDER</text></g>
        <g className="saas-scene__pop" style={delay(150)}><rect x="350" y="60" width="150" height="320" rx="26" fill="#25232b" stroke="currentColor" strokeWidth="4"/>
          {[0, 1, 2, 3].map((i) => <g key={i}><rect x="370" y={100 + i * 62} width="110" height="46" rx="10" fill="currentColor" opacity={0.95 - i * 0.18}/></g>)}</g>
        {[0, 1].map((i) => <g key={i} className="saas-scene__slide" style={delay(450 + i * 200)}><rect x="540" y={110 + i * 110} width="150" height="90" rx="12" fill="#25232b" stroke="currentColor" strokeWidth="3"/>
          <rect x="558" y={130 + i * 110} width="90" height="10" rx="5" fill="currentColor"/><rect x="558" y={152 + i * 110} width="60" height="8" rx="4" fill="#8d8f99"/>
          <path d={`M660 ${150 + i * 110} l8 8 l16 -18`} fill="none" stroke="#c3eb6a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></g>)}
      </g>;
    case "storefront":
      return <g>
        <g className="saas-scene__pop">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${150 + i * 83} 70 h83 l-10 70 h-63 z`} fill={i % 2 ? "#fff" : "currentColor"}/>)}
          <rect x="160" y="140" width="480" height="14" rx="4" fill="#25232b"/></g>
        <g className="saas-scene__pop" style={delay(150)}><rect x="170" y="200" width="250" height="170" rx="16" fill="#25232b" stroke="currentColor" strokeWidth="4"/>
          <rect x="190" y="220" width="210" height="52" rx="8" fill="currentColor" opacity=".9"/>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={215 + (i % 3) * 66} cy={302 + Math.floor(i / 3) * 24} r="8" fill="#8d8f99"/>)}</g>
        <g className="saas-scene__receipt"><rect x="480" y="210" width="130" height="190" rx="6" fill="#fff"/>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="498" y={232 + i * 28} width={i % 2 ? 70 : 94} height="8" rx="4" fill="#17151a" opacity=".6"/>)}</g>
      </g>;
    case "web-hosting":
      return <g>
        <g className="saas-scene__float"><path d="M250 190 a60 60 0 0 1 116 -22 a50 50 0 0 1 84 38 a42 42 0 0 1 -8 84 H280 a46 46 0 0 1 -30 -100 z" fill="currentColor"/></g>
        {[0, 1, 2].map((i) => <g key={i} className="saas-scene__slide" style={delay(200 + i * 140)}><rect x="250" y={318 + i * 0} width="0" height="0"/>
          <rect x={210 + i * 130} y="330" width="110" height="80" rx="12" fill="#25232b" stroke="currentColor" strokeWidth="3"/>
          <circle cx={232 + i * 130} cy="352" r="6" className="saas-scene__led" style={delay(i * 300)} fill="#c3eb6a"/><rect x={250 + i * 130} y="346" width="56" height="9" rx="4" fill="#8d8f99"/><rect x={228 + i * 130} y="372" width="70" height="8" rx="4" fill="#8d8f99" opacity=".6"/></g>)}
        {[0, 1, 2].map((i) => <path key={i} className="saas-scene__flow" d={`M${265 + i * 130} 330 V${300 - (i === 1 ? 0 : 10)}`} stroke="currentColor" strokeWidth="3" strokeDasharray="4 10" strokeLinecap="round" fill="none"/>)}
      </g>;
    default:
      return <g>
        <g className="saas-scene__pop"><rect x="120" y="70" width="230" height="310" rx="14" fill="#fff"/>
          <rect x="144" y="96" width="90" height="14" rx="7" fill="currentColor"/>
          {[0, 1, 2, 3].map((i) => <g key={i}><rect x="144" y={138 + i * 30} width={150 - (i % 2) * 40} height="9" rx="4" fill="#17151a" opacity=".55"/><rect x="300" y={138 + i * 30} width="32" height="9" rx="4" fill="#17151a" opacity=".55"/></g>)}
          <path className="saas-scene__sign" d="M146 330 q20 -34 34 -6 t30 -4 t34 -10 t34 8" fill="none" stroke="#17151a" strokeWidth="5" strokeLinecap="round" pathLength="1"/></g>
        <g transform="translate(400 90)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} className="saas-scene__bar" style={delay(300 + i * 120)} x={i * 66} y={250 - [90, 140, 110, 190, 230][i]} width="46" height={[90, 140, 110, 190, 230][i]} rx="8" fill="currentColor" opacity={0.6 + i * 0.1}/>)}
          <path d="M0 262 H330" stroke="#8d8f99" strokeWidth="3"/></g>
      </g>;
  }
}

/** Interactive explorer for every offering. Auto-cycles while visible until the visitor interacts. */
export function SaasExplorer({ products }: { products: readonly SaasProduct[] }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [domain, setDomain] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const shown = cleanHost(domain);
  const product = products[active];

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
        <svg viewBox="0 0 800 450" className="saas-explorer__svg" aria-hidden="true" focusable="false" key={product.id}><Scene id={product.id}/></svg>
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
      </div>
    </div>
  );
}
