import { ContextNavigation } from "@/components/context-navigation";
import { divisionContext } from "@/lib/context-navigation";
import type { Metadata } from "next";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { creativesPortfolio } from "@/lib/creatives-portfolio";
import { CreativesStory } from "@/components/creatives-portfolio/creatives-story";
import "@/components/aiwa-polish.css";

const title = "Creatives Portfolio | Film, Photography & Design in Oman | Aiwa";
const description = "A day at the Aiwa creative studio: how design, photography, film, motion, social and event work gets made, told chapter by chapter.";
const url = siteUrl("/portfolio/creatives");
export const metadata: Metadata = pageMetadata("/portfolio/creatives", {
  title, description,
  openGraph: { title, description, type: "website" },
});

export default function CreativesPortfolioPage() {
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", name: "Aiwa Creatives Portfolio", description, url,
      publisher: { "@type": "Organization", name: "Aiwa Media Group", url: siteUrl("/") },
      mainEntity: { "@type": "ItemList", itemListElement: creativesPortfolio.chapters.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.discipline + ": " + c.headline })) } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Portfolio", item: siteUrl("/portfolio") },
      { "@type": "ListItem", position: 3, name: "Creatives", item: url },
    ] },
  ] };
  return (
    <div className="aiwa-site cp-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <AiwaInnerHeader />
      <main id="main-content"><CreativesStory /><ContextNavigation trail={[{href:"/",label:"Home"},{href:"/portfolio",label:"Portfolio"},{href:"/portfolio/creatives",label:"Creatives"}]} links={divisionContext("creatives")}/></main>
    </div>
  );
}
