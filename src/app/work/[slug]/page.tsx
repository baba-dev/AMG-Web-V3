import { projectSlugs, getProjectRecord } from "@/lib/work/project-registry";
import TechnologyProjectPage, { technologyProjectMetadata } from "@/components/technology/technology-project-page";
import { siteUrl } from "@/lib/seo";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { PullQuote } from "@/components/testimonials/pull-quote";
import { forWork } from "@/lib/testimonials";
import { WorkCaseStudyArticle } from "@/components/work-case-study-article";
import { workProjects, getWorkProject } from "@/lib/work/projects";
import { workVisuals } from "@/lib/work/directory";
import { getEditorialStory } from "@/lib/work/case-studies";
import { mediaForRole } from "@/lib/work/media";
import "@/components/aiwa-polish.css";
import "../work-directory.css";
import "./project-page.css";

type ProjectProps={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return projectSlugs.map(slug=>({slug}));}

export async function generateMetadata({params}:ProjectProps):Promise<Metadata>{
 const {slug}=await params;
 const record=getProjectRecord(slug);
 if(record?.kind==="technology")return technologyProjectMetadata({params});
 const project=getWorkProject(slug);
 const story=getEditorialStory(slug);
 if(!project || !story)return {title:"Project not found | Aiwa Media Group",robots:{index:false}};
 const social=mediaForRole(project.media,"social-preview").variants.at(-1)!;
 return {
  title:project.client+" — "+story.hero.line1+" | Aiwa Media Group",
  description:story.context.slice(0,155),
  alternates:{canonical:siteUrl("/work/"+project.slug)},
  robots:story.confidence==="limited"?{index:false,follow:true}:undefined,
  twitter:{card:"summary_large_image",title:project.client+" | Aiwa Media Group",description:story.context.slice(0,155),images:[social.src]},
  openGraph:{title:project.client+" — Aiwa Media Group",description:story.context.slice(0,155),type:"article",url:siteUrl("/work/"+project.slug),
    images:[{url:social.src,width:social.width,height:social.height,alt:mediaForRole(project.media,"social-preview").alt}]},
 };
}

export default async function WorkProjectCaseStudy({params}:ProjectProps){
 const {slug}=await params;
 const record=getProjectRecord(slug);
 if(record?.kind==="technology")return <TechnologyProjectPage params={params}/>;
 const project=getWorkProject(slug);
 const story=getEditorialStory(slug);
 if(!project || !story)notFound();
 const index=workProjects.findIndex(p=>p.slug===slug);
 const palette=workVisuals[project.slug].accent;
 const vars={"--case-accent":palette} as CSSProperties;
 const schema={
  "@context":"https://schema.org",
  "@graph":[{
  "@type":"WebPage",
  url:siteUrl("/work/"+project.slug),
  name:project.client+" — Aiwa Media Group",
  description:story.context,
  about:{"@type":"Thing",name:project.client},
  publisher:{"@type":"Organization",name:"Aiwa Media Group",url:siteUrl("/")},
  },{"@type":"BreadcrumbList",itemListElement:[["Home","/"],["Work","/work/"],[project.client,"/work/"+project.slug]].map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:siteUrl(path)}))}]
 };
 const quote=forWork(slug)[0];
 const schemaJson=JSON.stringify(schema).replace(/</g,"\\u003c");
 return <div className={"aiwa-site work-page work-project-page case-study--"+project.slug}
   data-case-study={project.slug} style={vars}>
    <span className="case-scroll-progress" aria-hidden="true"/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:schemaJson}}/>
    <AiwaInnerHeader/>
    <main id="main-content">
      <WorkCaseStudyArticle project={project} story={story} index={index} testimonial={quote?<PullQuote item={quote}/>:undefined}/>
    </main>
  </div>;
}
