import { ContextNavigation } from "@/components/context-navigation";
import { divisionContext } from "@/lib/context-navigation";
import type { Metadata } from "next";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { campaignsPortfolio } from "@/lib/campaigns-portfolio";
import { CampaignsStory } from "@/components/campaigns-portfolio/campaigns-story";
import "@/components/aiwa-polish.css";

const title = "Campaigns Portfolio | Marketing, Advertising, Brand & Events in Oman | Aiwa";
const description = "Marketing, digital advertising, brand and identity, and event orchestration from Aiwa, with a link to each program and a way to book a consultation.";
const url = siteUrl("/portfolio/campaigns");
export const metadata: Metadata = pageMetadata("/portfolio/campaigns", {
  title, description,
  openGraph: { title, description, type: "website" },
});

export default function CampaignsPortfolioPage() {
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", name: "Aiwa Campaigns Portfolio", description, url,
      publisher: { "@type": "Organization", name: "Aiwa Media Group", url: siteUrl("/") },
      mainEntity: { "@type": "ItemList", itemListElement: campaignsPortfolio.programs.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.label, url: siteUrl(p.href) })) } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Portfolio", item: siteUrl("/portfolio") },
      { "@type": "ListItem", position: 3, name: "Campaigns", item: url },
    ] },
  ] };
  return (
    <div className="aiwa-site cr-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <AiwaInnerHeader />
      <main id="main-content"><CampaignsStory /><ContextNavigation trail={[{href:"/",label:"Home"},{href:"/portfolio",label:"Portfolio"},{href:"/portfolio/campaigns",label:"Campaigns"}]} links={divisionContext("campaigns")}/></main>
    </div>
  );
}
