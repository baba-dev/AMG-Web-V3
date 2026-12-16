import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { OfficeHero } from "@/components/office-hero/office-hero";
import { StageRuntime } from "@/components/pillar-stage/stage-runtime";
import { SearchJsonLd } from "@/components/search-jsonld";
import { officeId, officeSchema, breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata, siteUrl } from "@/lib/seo";
import "@/components/aiwa-polish.css";
import "../contact-page.css";
import "@/app/services/specialisms-directory.css";
import "@/app/services/[slug]/specialism-detail.css";

export const metadata = pageMetadata("/contact/office", {
  title: "Visit Aiwa Media Group | Muscat, Oman",
  description: "Find Aiwa Media Group at 3711 Way in Muscat, Oman. Office address, directions, phone and meeting requests.",
  openGraph: { title: "Our office in Muscat | Aiwa Media Group", description: "Find our Muscat office and plan your visit.", type: "website" },
});
export default function OfficePage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Aiwa Media Group office",
    url: siteUrl("/contact/office"),
    mainEntity: {"@id": officeId},
  };
  return <div className="aiwa-site spec-site contact-page" style={{"--spec-accent":"#4fc3b5"} as React.CSSProperties}><AiwaInnerHeader/><StageRuntime><main id="main-content">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <SearchJsonLd data={officeSchema}/>
    <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Contact","/contact"],["Office","/contact/office"]])}/>
    <OfficeHero/>
  </main></StageRuntime></div>;
}
