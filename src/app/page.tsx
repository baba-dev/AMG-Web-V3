import { SearchJsonLd } from "@/components/search-jsonld";
import { organizationId, webPageSchema } from "@/lib/organization-schema";
import { siteUrl, pageMetadata, socialCard } from "@/lib/seo";
import { AiwaHero } from "@/components/aiwa-hero";

export const metadata = pageMetadata("/", {
  title: "Aiwa Media Group | Creative, Digital & Technology Agency in Oman",
  description: "A Muscat-based creative and technology agency offering creative production, marketing, branding, events, software development and IT support.",
  openGraph: {
    title: "Aiwa Media Group",
    description: "Ideas that move people. Creative, digital and technology, from Muscat to everywhere.",
    type: "website",
    images: [{ url: socialCard.path, width: socialCard.width, height: socialCard.height, alt: socialCard.alt }],
  },
});

export default function Home() {
  return <><SearchJsonLd data={{"@context":"https://schema.org","@type":"WebSite","@id":siteUrl("/")+"#website",name:"Aiwa Media Group",url:siteUrl("/"),publisher:{"@id":organizationId},inLanguage:"en"}}/><SearchJsonLd data={webPageSchema("/","WebPage",String(metadata.title),String(metadata.description))}/><AiwaHero /></>;
}
