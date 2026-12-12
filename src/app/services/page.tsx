import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { StageRuntime } from "@/components/pillar-stage/stage-runtime";
import { ServicesHero } from "@/components/services-hero/services-hero";
import { directoryGroups, directorySpecialisms } from "@/lib/specialisms-directory";
import "@/components/aiwa-polish.css";
import "./specialisms-directory.css";

export const metadata: Metadata = pageMetadata("/services", {
  title:"Services | Creatives, Marketing, Web & App Development, Management Systems, IT Support & Cloud, Branding, Events, Advertising, Audio & Film | Aiwa Media Group",
  description:"Explore twelve connected services at Aiwa Media Group: creatives, marketing, development, web development, app development, management systems, IT support and cloud operations, branding, events, digital advertising, audio and film production.",

  openGraph:{
    title:"What we do — Aiwa Media Group",
    description:"Twelve ways to make a real difference. Creative, social, production and technology from Muscat.",
    type:"website",
  },
});

const total=directorySpecialisms.length;
const groups=directoryGroups.map((group,g)=>({
 ...group,
 members:group.slugs.map((slug,i)=>({service:directorySpecialisms.find(item=>item.slug===slug)!,number:directoryGroups.slice(0,g).reduce((sum,x)=>sum+x.slugs.length,0)+i+1})),
}));

export default function SpecialismsDirectory(){
 return <div className="aiwa-site spec-site spec-directory" data-specialisms-directory>
  <AiwaInnerHeader/>
  <StageRuntime><main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Services","/services"]])}/>
   <div className="spec-directory__hero" style={{"--spec-accent":"#ef6559"} as React.CSSProperties}><ServicesHero/></div>

   <section id="all-services" className="spec-directory__gallery spec-pad" aria-labelledby="all-services-heading">
    <header className="spec-directory__gallery-heading">
     <div><span className="spec-kicker">01 / THE DISCIPLINES</span><h2 id="all-services-heading">WHAT WE <em>DO.</em></h2></div>
     <p>Different disciplines. Shared curiosity. Choose a direction and see what Aiwa brings to it.</p>
    </header>
    {groups.map(group=>{
     const members=group.members;
     return <section key={group.id} className="spec-group" data-spec-group={group.id} aria-label={group.label.charAt(0)+group.label.slice(1).toLowerCase()} style={{"--spec-accent":members[0].service.accent} as React.CSSProperties}>
      <header className="spec-group__head">
       <span className="spec-group__index">{group.index}</span>
       <p className="spec-group__label">{group.label}</p>
       <p className="spec-group__title"><span>{group.title[0]}</span><em>{group.title[1]}</em></p>
       <p className="spec-group__intro">{group.intro}</p>
      </header>
      <ol className="spec-directory__items">
       {members.map(({service,number})=>{
        return <li key={service.slug} className="spec-directory__item" data-specialism-card={service.slug} style={{"--spec-accent":service.accent} as React.CSSProperties}>
         <Link href={service.href} className="spec-directory__card" aria-label={"Explore "+service.name+" specialism"}>
          <div className="spec-directory__card-media">
           <Image src={service.art} alt={""} width={1200} height={900} unoptimized
            loading="lazy" sizes="(max-width:767px) 100vw, 40vw"/>
           <span className="spec-directory__arrow" aria-hidden="true"><ArrowUpRight size={29}/></span>
          </div>
          <div className="spec-directory__card-content">
           <div className="spec-directory__card-line"><span>{String(number).padStart(2,"0")} / {String(total).padStart(2,"0")}</span><span>{service.position}</span></div>
           <h3>{service.name}</h3>
           <p>{service.title}</p>
           <span className="spec-directory__proof">EXPLORE THE DISCIPLINE</span>
          </div>
         </Link>
        </li>;
       })}
      </ol>
     </section>;
    })}
    <div className="spec-directory__gallery-foot"><span>ALL TWELVE / ONE CONNECTED CREATIVE GROUP</span><Link href="/work">EXPLORE SELECTED WORK <ArrowUpRight size={19}/></Link></div>
   </section>

   <section className="spec-directory__promise spec-pad" aria-labelledby="spec-directory-promise">
    <span className="spec-kicker">02 / HOW WE WORK TOGETHER</span>
    <h2 id="spec-directory-promise">THE RIGHT<br/>EXPERTISE.<br/><em>ONE IDEA.</em></h2>
    <div className="spec-directory__promise-bottom"><p>Whether you need a focused identity, a film, a digital experience or a connected campaign, the work should begin with the problem you want solved.</p><Link href="/work">SEE THE THINKING IN ACTION <ArrowUpRight size={21}/></Link></div>
   </section>
   <section className="spec-directory__contact spec-pad" aria-labelledby="spec-directory-contact">
    <span className="spec-kicker">HAVE AN IDEA THAT NEEDS A TEAM?</span>
    <h2 id="spec-directory-contact">LET’S MAKE<br/><em>IT HAPPEN.</em></h2>
    <Link href="/contact">START A CONVERSATION <ArrowUpRight size={25}/></Link>
   </section>
  </main></StageRuntime>
 </div>;
}
