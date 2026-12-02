import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { saasProducts } from "@/lib/saas-products";
import { SaasArt } from "@/components/saas/saas-art";
import { SaasScene } from "@/components/saas/saas-scene";
import { AiwaSaasMotion } from "@/components/aiwa-saas-motion";
import "./aiwa-saas.css";

/** Homepage section 6: SaaS offerings. Server-rendered; motion is progressive (see AiwaSaasMotion). */
export function AiwaSaas() {
  return (
    <section className="aiwa-saas" id="saas" aria-labelledby="aiwa-saas-heading" data-aiwa-saas>
      <AiwaSaasMotion />
      <div className="aiwa-saas__top">
        <span>06 / SAAS</span>
        <span>SOFTWARE &amp; SERVICES</span>
      </div>
      <div className="aiwa-saas__header">
        <div className="aiwa-saas__copy">
          <h2 id="aiwa-saas-heading"><span>MAKE WORK</span><span><em>FLOW.</em></span></h2>
          <p>Software and services from Aiwa Media Group, from professional email and AI creative tools to menus, point of sale, hosting and business software.</p>
          <Link href="/saas/" className="aiwa-saas__cta">EXPLORE ALL OFFERINGS <ArrowUpRight size={22} aria-hidden="true"/></Link>
        </div>
        <div className="aiwa-saas__art"><SaasArt/></div>
      </div>
      <ol className="aiwa-saas__grid" aria-label="SaaS offerings">
        {saasProducts.map((product, index) => (
          <li key={product.id} className="aiwa-saas__card" style={{ "--p": product.accent, "--i": index } as React.CSSProperties}>
            <Link href={"/saas/?offering=" + product.id + "#saas-products"} aria-label={product.name + ": " + product.lead + " Explore this offering."}>
              <span className="aiwa-saas__panel">
                <svg viewBox="0 0 800 450" aria-hidden="true" focusable="false"><SaasScene id={product.id}/></svg>
                <span className="aiwa-saas__badge">{product.category.toUpperCase()}</span>
              </span>
              <span className="aiwa-saas__meta">
                <span className="aiwa-saas__no">0{index + 1}</span>
                <strong>{product.name}</strong>
                <span className="aiwa-saas__lead">{product.lead}</span>
                <ArrowUpRight className="aiwa-saas__arrow" size={26} strokeWidth={1.6} aria-hidden="true"/>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
