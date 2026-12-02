import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Boxes, LayoutDashboard, ReceiptText } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { WorkMotion } from "@/components/work-motion";
import { WorkTicker } from "@/components/work-ticker";
import { ScrubStatement } from "@/components/work-manifesto";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import { SaasArt } from "@/components/saas/saas-art";
import { SaasExplorer } from "@/components/saas/saas-explorer";
import { saasProducts, customSaas } from "@/lib/saas-products";
import "@/components/aiwa-polish.css";
import "./saas.css";

const origin = "https://next.aiwamediagroup.com";
export const metadata: Metadata = {
  title: "SaaS Products | Aiwa Media Group",
  description: "Software products and custom SaaS from Aiwa Media Group in Muscat, Oman, starting with AiwaMail professional email services.",
  alternates: { canonical: "/saas/" },
  openGraph: { title: "SaaS Products — Aiwa Media Group", description: "Make work flow. Software products and custom SaaS from Muscat.", type: "website", url: origin + "/saas/" },
};

const icons = [Boxes, ReceiptText, LayoutDashboard] as const;

export default function SaasPage() {
  const ticker = [...saasProducts.map((item) => item.name), ...customSaas.deliverables];
  const categories = new Set(saasProducts.map((item) => item.category)).size;
  const structured = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Aiwa SaaS Products", url: origin + "/saas/",
    publisher: { "@type": "Organization", name: "Aiwa Media Group", url: "https://aiwamediagroup.com/" },
    mainEntity: { "@type": "ItemList", itemListElement: saasProducts.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, ...(item.link.kind === "external" ? { url: item.link.href } : {}) })) },
  };
  return (
    <div className="aiwa-site saas-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}/>
      <AiwaInnerHeader/>
      <WorkMotion/>
      <div className="work-progress" aria-hidden="true" data-work-progress/>
      <main id="main-content">
        <section className="saas-hero saas-gutter" aria-labelledby="saas-title" data-work-hero>
          <div className="saas-hero__ink" aria-hidden="true"><InkCalligraphy word="tech" variant="background"/></div>
          <div className="saas-hero__copy">
            <span className="saas-eyebrow">SAAS / PRODUCTS / MUSCAT</span>
            <h1 id="saas-title"><span>MAKE WORK</span><span><em>FLOW.</em></span></h1>
            <p>Five offerings from Aiwa Media Group, from professional email and hosting to point of sale, menus and business software, plus custom SaaS built around you.</p>
            <div className="saas-hero__actions">
              <a href="#saas-products" className="saas-link">EXPLORE THE OFFERINGS <ArrowDown size={20} aria-hidden="true"/></a>
              <Link href="/contact#enquiries" className="saas-link saas-link--quiet">START A CONVERSATION <ArrowUpRight size={20} aria-hidden="true"/></Link>
            </div>
          </div>
          <div className="saas-hero__art"><SaasArt/></div>
        </section>

        <WorkTicker words={ticker.map((word) => word.toUpperCase())}/>

        <ScrubStatement id="saas-statement-title" ink="innovation" gutterClass="saas-gutter" eyebrowClass="saas-eyebrow"
          eyebrow="SOFTWARE, MADE USEFUL"
          lead="Good software disappears into the work. We build products that" emphasis="keep a business moving."
          stats={[
            { to: saasProducts.length, label: "OFFERINGS TO EXPLORE" },
            { to: categories, label: "KINDS OF SOFTWARE & SERVICE" },
            { text: "MUSCAT", label: "BUILT IN OMAN" },
          ]}/>

        <section id="saas-products" className="saas-products saas-gutter" aria-labelledby="saas-products-title">
          <div className="saas-section-head" data-work-reveal>
            <span className="saas-eyebrow">01 / THE OFFERINGS</span>
            <h2 id="saas-products-title">ALL <em>OFFERINGS.</em></h2>
            <p>Software and services we run and build ourselves. Pick one to explore it.</p>
          </div>
          <SaasExplorer products={saasProducts}/>
          <p className="saas-note">Illustrations are conceptual, not product screenshots. AiwaMail: Professional Email Services by Aiwa Media Group.</p>
        </section>

        <section className="saas-custom saas-gutter" aria-labelledby="saas-custom-title">
          <div className="saas-section-head" data-work-reveal>
            <span className="saas-eyebrow">02 / BEYOND THE INBOX</span>
            <h2 id="saas-custom-title">CUSTOM <em>SAAS.</em></h2>
            <p><strong>{customSaas.lead}</strong> {customSaas.copy}</p>
          </div>
          <ol className="saas-cards">
            {customSaas.deliverables.map((item, index) => {
              const Icon = icons[index];
              return (
                <li key={item} data-work-reveal style={{ "--reveal-i": index } as React.CSSProperties}>
                  <span className="saas-cards__icon"><Icon size={30} strokeWidth={1.6} aria-hidden="true"/></span>
                  <span className="saas-cards__no">0{index + 1}</span>
                  <h3>{item}</h3>
                </li>
              );
            })}
          </ol>
          <div className="saas-custom__links">
            <Link href="/specialisms/tech" className="saas-link">EXPLORE DEVELOPMENT <ArrowUpRight size={20} aria-hidden="true"/></Link>
            <Link href="/work/technology" className="saas-link saas-link--quiet">SEE WHAT WE HAVE BUILT <ArrowUpRight size={20} aria-hidden="true"/></Link>
          </div>
        </section>

        <section className="saas-outro saas-gutter" aria-labelledby="saas-outro-title" data-work-reveal>
          <span className="saas-eyebrow">HAVE A PRODUCT IN MIND?</span>
          <h2 id="saas-outro-title">LET&rsquo;S BUILD<br/><em>SOMETHING USEFUL.</em></h2>
          <Link href="/contact#enquiries" className="saas-link">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true"/></Link>
        </section>
      </main>
    </div>
  );
}
