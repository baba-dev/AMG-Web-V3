import { pageMetadata, siteOrigin, siteUrl } from "@/lib/seo";
import type { Metadata } from "next";
import { workProjects } from "@/lib/work/projects";
import { mediaForRole } from "@/lib/work/media";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { WorkGallery } from "@/components/work-gallery";
import { WorkProcess } from "@/components/work-process";
import { WorkConversion } from "@/components/work-conversion";
import { WorkHero } from "@/components/work-hero";
import { WorkTrust, WorkEvidence, WorkTechnology } from "@/components/work-proof";
import { WorkManifesto } from "@/components/work-manifesto";
import { WorkMotion } from "@/components/work-motion";
import "@/components/aiwa-polish.css";
import "./work-directory.css";

const url = siteUrl("/work");
const description = "Explore Aiwa Media Group’s selected branding, marketing, production and technology projects in Oman.";
const socialAsset = mediaForRole(workProjects[0].media, "social-preview");
const social = socialAsset.variants[0];
export const metadata: Metadata = pageMetadata("/work", {
  title: "Selected Work | Aiwa Media Group",
  description,

  openGraph: {
    title: "Selected Work — Aiwa Media Group",
    description: "Ideas that make noise. Explore the people, brands and creative projects behind Aiwa's work.",
    type: "website", url,
    images: [{url:social.src,width:social.width,height:social.height,alt:socialAsset.alt}],
  },
  twitter: {card:"summary_large_image",title:"Selected Work — Aiwa Media Group",description,images:[social.src]},
});

export default function WorkDirectory() {
  const origin = siteOrigin;
  const schema = {"@context":"https://schema.org","@graph":[
    {"@type":"CollectionPage",name:"Selected Work — Aiwa Media Group",description,url,
      mainEntity:{"@type":"ItemList",itemListElement:workProjects.map((project,index)=>({
        "@type":"ListItem",position:index+1,name:project.client,url:origin+"/work/"+project.slug
      }))}},
    {"@type":"BreadcrumbList",itemListElement:[
      {"@type":"ListItem",position:1,name:"Home",item:origin+"/"},
      {"@type":"ListItem",position:2,name:"Work",item:url}
    ]}
  ]};
  return (
    <div className="aiwa-site work-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
      <AiwaInnerHeader />
      <WorkMotion />
      <div className="work-progress" aria-hidden="true" data-work-progress />
      <main id="main-content">
        <WorkHero />
        <WorkTrust />
        <section className="work-page__paper" aria-labelledby="work-index-title" id="work-index">
          <div className="work-page__index-header work-page__gutter" data-work-reveal>
            <div>
              <span className="work-page__eyebrow">01 / PORTFOLIO</span>
              <h2 id="work-index-title">Selected work<span>.</span></h2>
            </div>
            <p>The brands, ideas and digital experiences we have helped bring into focus.</p>
          </div>
          <WorkGallery />
        </section>
        <WorkEvidence />
        <WorkManifesto />
        <WorkTechnology />
        <WorkProcess />
        <WorkConversion />
      </main>
    </div>
  );
}
