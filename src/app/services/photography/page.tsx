import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ContextNavigation } from "@/components/context-navigation";
import { ServiceShopStrip } from "@/components/shop/service-shop-strip";
import { StageRuntime } from "@/components/pillar-stage/stage-runtime";
import { PhotographyHero } from "@/components/photography/hero/photography-hero";
import { PhotographyMotion } from "@/components/photography/photography-motion";
import { PhotographyManifesto, PhotographyIndex, PhotographyFormats, PhotographyProcess, PhotographyProof, PhotographyFinale } from "@/components/photography/photography-sections";
import { divisionLinks } from "@/lib/context-navigation";
import { iaRoutes, servicePath } from "@/lib/routes";
import { siteUrl, pageMetadata } from "@/lib/seo";
import { photographyGroups } from "@/lib/photography";
import "@/components/aiwa-polish.css";
import "../specialisms-directory.css";
import "../[slug]/specialism-detail.css";
import "@/components/photography/photography.css";

const path = iaRoutes.photography;
const title = "Photography in Oman | Product, Corporate, Interior & Event | Aiwa";
const description = "Product, corporate, interior, industrial and event photography in Muscat, Oman. Planned, shot and retouched by Aiwa Media Group for web, print and social.";

export const metadata: Metadata = pageMetadata(path, {
  title, description,
  openGraph: { title, description, url: siteUrl(path), type: "website" },
  twitter: { card: "summary_large_image", title, description },
});

export default function PhotographyPage() {
  const structured = {
    "@context": "https://schema.org", "@type": "Service",
    name: "Photography — Aiwa Media Group", description, url: siteUrl(path),
    provider: { "@type": "Organization", name: "Aiwa Media Group", url: siteUrl("/"), "@id": siteUrl("/") + "#organization" },
    areaServed: { "@type": "Place", name: "Oman" },
    serviceType: photographyGroups.map(group => group.name),
  };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Services", "/services"], ["Photography", path]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item: siteUrl(item) })) };
  return (
    <div className="aiwa-site spec-site spec-detail spec-detail--photography ph-page" style={{ "--spec-accent": "#f2ad67", "--spec-ink": "#21190f" } as React.CSSProperties} data-specialism="photography">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, "\\u003c") }} />
      <AiwaInnerHeader />
      <PhotographyMotion />
      <StageRuntime>
        <main id="main-content">
          <PhotographyHero />
          <PhotographyManifesto />
          <PhotographyIndex />
          <PhotographyFormats />
          <PhotographyProcess />
          <PhotographyProof />
          <ServiceShopStrip service="photography" />
          <PhotographyFinale />
          <ContextNavigation
            trail={[{ href: "/", label: "Home" }, { href: iaRoutes.services, label: "Services" }, { href: path, label: "Photography" }]}
            links={[{ href: servicePath("creative-production"), label: "Creative production" }, divisionLinks.creatives, { href: iaRoutes.caseStudies, label: "Documented case studies" }]} />
        </main>
      </StageRuntime>
    </div>
  );
}
