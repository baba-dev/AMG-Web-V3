import { SearchJsonLd } from "@/components/search-jsonld";
import { organizationId } from "@/lib/organization-schema";
import { siteUrl, pageMetadata } from "@/lib/seo";
import { AiwaHero } from "@/components/aiwa-hero";

export const metadata = pageMetadata("/", {
  title: "Aiwa Media Group | Creative, Digital & Technology Agency in Oman",
  description: "A Muscat-based creative and technology agency offering creative production, marketing, branding, events, software development and IT support.",
  openGraph: {
    title: "Aiwa Media Group",
    description: "Ideas that move people. Creative, digital and technology, from Muscat to everywhere.",
    type: "website",
    images: [{ url: "/branding/aiwa-logo.webp", width: 480, height: 172, alt: "Aiwa Media Group official logo" }],
  },
});

export default function Home() {
  return <><SearchJsonLd data={{"@context":"https://schema.org","@type":"WebSite","@id":siteUrl("/")+"#website",name:"Aiwa Media Group",url:siteUrl("/"),publisher:{"@id":organizationId},inLanguage:"en"}}/><AiwaHero /></>;
}
