import { legacyEvidenceHref } from "@/lib/legacy-evidence";
import { serviceSlugs, servicePath, servicePathForContent, type ServiceSlug } from "@/lib/routes";
import { siteUrl, pageMetadata } from "@/lib/seo";
import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { AiwaCreativesMotion } from "@/components/aiwa-creatives-motion";
import { WorkMotion } from "@/components/work-motion";
import { WorkTicker } from "@/components/work-ticker";
import { ScrubStatement } from "@/components/work-manifesto";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import { specialismPolish } from "@/lib/specialism-polish";
import { CampaignAnatomy } from "@/components/marketing/campaign-anatomy";
import { MarketingHero } from "@/components/marketing/hero/marketing-hero";
import { FilmHero } from "@/components/film-hero/film-hero";
import { WebHero } from "@/components/web-hero/web-hero";
import { AppHero } from "@/components/app-hero/app-hero";
import { CreativesHero } from "@/components/creatives-hero/creatives-hero";
import { DevelopmentExperience } from "@/components/development/development-experience";
import { FlightRuntime } from "@/components/development/flight-runtime";
import { ScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { ItSupportExperience } from "@/components/it-support/it-support-experience";
import { StageRuntime } from "@/components/pillar-stage/stage-runtime";
import { EventsExperience } from "@/components/events/events-experience";
import { PullQuote } from "@/components/testimonials/pull-quote";
import { forSpecialism } from "@/lib/testimonials";
import { BrandingExperience } from "@/components/branding/branding-experience";
import { FilmMotion } from "@/components/film-motion";
import { AudioExperience } from "@/components/audio/audio-experience";
import { DigitalAdvertisingExperience } from "@/components/digital-advertising/digital-advertising-experience";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ContextNavigation } from "@/components/context-navigation";
import { serviceContext } from "@/lib/context-navigation";
import { serviceSales } from "@/lib/service-sales";
import { ServiceShopStrip } from "@/components/shop/service-shop-strip";
import {
 specialisms, getSpecialismForRoute, getRelatedProjects, nextSpecialism, previousSpecialism,
} from "@/lib/specialisms";
import "@/components/aiwa-polish.css";
import "../specialisms-directory.css";
import "./specialism-detail.css";

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return serviceSlugs.map(slug=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug:routeSlug}=await params;
 const service=getSpecialismForRoute(routeSlug);
 if(!service)return {title:"Specialism not found | Aiwa Media Group",robots:{index:false}};
 const slug=service.slug;
 const description=service.lead;
 if(slug==="tech"){const title="Technology Development in Oman | Web, SaaS, Cloud & IoT | Aiwa",url=siteUrl("/services/development");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,url,type:"website",images:[siteUrl("/media/technology/aiwa-creators/desktop-1600.webp")]},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="branding"){const title="Branding in Oman | Brand Identity, Logo Design & Brand Guidelines | Aiwa",url=siteUrl("/services/branding");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="digital-advertising"){const title="Digital Advertising in Oman | Paid & Organic Campaigns | Aiwa",url=siteUrl("/services/digital-advertising");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="audio"){const title="Audio in Oman | Voiceover, Podcasts, Sound Design & Sonic Branding | Aiwa",url=siteUrl("/services/audio");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="events"){const title="Events in Oman | Event Planning, Branded Experiences & Esports | Aiwa",url=siteUrl("/services/events");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,url,type:"website"},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="web-development"){const title="Web Development in Oman | Websites, Online Stores & Web Platforms | Aiwa",url=siteUrl("/services/web-development");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url,images:[{url:siteUrl(service.art),alt:service.alt}]},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="app-development"){const title="App Development in Oman | Mobile, Web & Cross-Platform Apps | Aiwa",url=siteUrl("/services/app-development");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url,images:[{url:siteUrl(service.art),alt:service.alt}]},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="management-systems"){const title="Management Systems in Oman | ERP, CRM, POS & Inventory Software | Aiwa",url=siteUrl("/services/management-systems");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,type:"website",url,images:[{url:siteUrl(service.art),alt:service.alt}]},twitter:{card:"summary_large_image",title,description}});}
 if(slug==="it-support"){const title="IT Support & Cloud Operations in Oman | Hosting, Email, App Care & Monitoring | Aiwa",url=siteUrl("/services/it-support");return pageMetadata(servicePathForContent(slug), {title,description,openGraph:{title,description,url,type:"website"},twitter:{card:"summary_large_image",title,description}});}
 return pageMetadata(servicePathForContent(slug), {
  title:service.name+" in Oman | "+service.title+" | Aiwa Media Group",
  description,
  openGraph:{title:service.name+" | Aiwa Media Group Specialisms",description,type:"website",images:[{url:siteUrl(service.art),alt:service.alt}]},
  twitter:{card:"summary_large_image",title:service.name+" | Aiwa Media Group",description},
 });
}
export default async function SpecialismDetail({params}:Props){
 const {slug:routeSlug}=await params;
 const service=getSpecialismForRoute(routeSlug);
 if(!service)notFound();
 const slug=service.slug;
 const isDevelopment=slug==="tech";
 const isItSupport=slug==="it-support";
 const isEvents=slug==="events";
 const isBranding=slug==="branding";
 const isAdvertising=slug==="digital-advertising";
 const isAudio=slug==="audio";
 const isMarketing=slug==="marketing";
 const isWeb=slug==="web-development";
 const isApp=slug==="app-development";
 const isFilm=slug==="film-motion";
 const isBespoke=isFilm||isDevelopment||isItSupport||isEvents||isBranding||isAdvertising||isAudio;
 const Runtime=isDevelopment?FlightRuntime:slug==="marketing"?ScrollRuntime:(isItSupport||isEvents||isBranding||isAdvertising||isAudio||isFilm||isWeb||isApp||slug==="creatives")?StageRuntime:Fragment;
 const related=getRelatedProjects(service);
 const before=previousSpecialism(service),after=nextSpecialism(service);
 const polish=isBespoke?undefined:specialismPolish[slug];
 const isEnhanced=Boolean(polish);
 const isCreatives=slug==="creatives";
 const hasStageHero=isMarketing||isCreatives||isWeb||isApp; // these open on their own pinned WebGL stage instead of the generic hero and art
 const tickerWords=polish?.tickerWords??service.capabilities.map(item=>item.name);
 const reveal=(i=0)=>isEnhanced?{"data-work-reveal":"","style":{"--reveal-i":i} as CSSProperties}:{};
 const vars={"--spec-accent":service.accent,"--spec-ink":service.ink} as CSSProperties;
 const structured={
  "@context":"https://schema.org","@type":"Service",
  name:service.name+" — Aiwa Media Group",
  description:service.lead,
  url:siteUrl(servicePathForContent(slug)),
  provider:{"@type":"Organization",name:"Aiwa Media Group",url:siteUrl("/"),"@id":siteUrl("/")+"#organization"},
  areaServed:{"@type":"Place",name:"Oman"},
  image:siteUrl(service.art),
  mainEntityOfPage:siteUrl(servicePathForContent(slug)),
  // Offer catalogue mirrors the visible capabilities list on this page; no prices or invented scope.
  hasOfferCatalog:{"@type":"OfferCatalog",name:service.name+" capabilities",itemListElement:service.capabilities.map(item=>({"@type":"Offer",itemOffered:{"@type":"Service",name:item.name,description:item.copy}}))},
  ...(isBranding?{serviceType:["Brand identity","Logo design","Brand guidelines","Print and signage identity"]}:{}),
  ...(isFilm?{serviceType:["Video production","Motion graphics","Film editing"]}:{}),
  ...(isAdvertising?{serviceType:["Digital advertising","Paid and organic advertising creative","Advertising campaign management"]}:{}),
  ...(isAudio?{serviceType:["Voiceover","Podcast production and editing","Sound design","Sonic branding","Jingles and original music"]}:{}),
  ...(isEvents?{serviceType:["Event planning","Branded experiences","Esports event orchestration","Event production and coordination","Event coverage and content"]}:{}),
  ...(isItSupport?{serviceType:["Cloud operations and hosting","Business email hosting","Application maintenance","Systems review","Connected monitoring"]}:{}),
  ...(slug==="web-development"?{serviceType:["Website development","Online store development","Arabic and multilingual websites","Website redesign and migration"]}:{}),
  ...(slug==="app-development"?{serviceType:["Mobile app development","Web application development","Progressive web apps","SaaS and MVP development"]}:{}),
  ...(slug==="management-systems"?{serviceType:["ERP development","CRM development","Point-of-sale systems","Inventory management software"]}:{}),
  ...(isDevelopment?{serviceType:["Web and app development","SaaS and business software","Cloud and DevOps","Professional and dedicated email hosting","AI and business automation","Industrial IoT and connected hardware"]}:{}),
 };
 return <div className={"aiwa-site spec-site spec-detail spec-detail--"+service.slug}
    style={vars} data-specialism={service.slug}>
   <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html:JSON.stringify(structured).replace(/</g,"\\u003c"),
   }}/>
   <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html:JSON.stringify({"@context":"https://schema.org",...{"@type":"BreadcrumbList",itemListElement:[["Home","/"],["Services","/services"],[service.name,servicePathForContent(slug)]].map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:siteUrl(path)}))}}).replace(/</g,"\\u003c"),
   }}/>
   {/* Visible question and answer from the "point of view" section, as a direct-answer source. */}
   {!isBespoke&&<script type="application/ld+json" dangerouslySetInnerHTML={{
    __html:JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",url:siteUrl(servicePathForContent(slug)),mainEntity:[{"@type":"Question",name:service.question,acceptedAnswer:{"@type":"Answer",text:service.answer}}]}).replace(/</g,"\\u003c"),
   }}/>}
   <AiwaInnerHeader/>
   {isEnhanced&&<><WorkMotion/><div className="work-progress" aria-hidden="true" data-work-progress/></>}
   <Runtime><main id="main-content">
    {isFilm?<><FilmHero/><FilmMotion service={service} hero/></>:isDevelopment?<DevelopmentExperience/>:isItSupport?<ItSupportExperience/>:isEvents?<EventsExperience/>:isBranding?<BrandingExperience/>:isAdvertising?<DigitalAdvertisingExperience/>:isAudio?<AudioExperience/>:<>
    {isMarketing?<MarketingHero/>:isCreatives?<CreativesHero/>:isWeb?<WebHero/>:isApp?<div style={{"--spec-accent":"#27c98b"} as CSSProperties}><AppHero/></div>:<>
    <section className="spec-detail__hero spec-pad" aria-labelledby="specialism-heading" {...(isEnhanced?{"data-work-hero":""}:{})}>
     {polish&&<div className="creatives-hero-ink" aria-hidden="true"><InkCalligraphy word={polish.heroInk} variant="background"/></div>}
     <div className="spec-detail__hero-nav">
      <Link href="/services"><ArrowLeft size={19} aria-hidden="true"/> ALL SPECIALISMS</Link>
      {!isEnhanced&&<span>AIWA / {String(service.index).padStart(2,"0")} OF {String(specialisms.length).padStart(2,"0")}</span>}
     </div>
     <div className="spec-detail__hero-main">
      {!isEnhanced&&<span className="spec-kicker">{service.kicker}</span>}
      <h1 id="specialism-heading" className={isEnhanced?"spec-detail__sr-only":undefined}>{service.name}</h1>
      <p className="spec-detail__hero-headline"><span>{service.headline[0]}</span><span><em>{service.headline[1]}</em></span></p>
      <div className="spec-detail__hero-bottom">
       <p>{service.lead}</p>
       <a href="#service-thinking">GET INTO IT <ArrowDown size={22} aria-hidden="true"/></a>
      </div>
     </div>
     {!isEnhanced&&<div className="spec-detail__hero-foot"><span>{service.position}</span><span>CREATIVE / MUSCAT</span></div>}
    </section>

    </>}

    {isEnhanced&&<WorkTicker words={tickerWords.map(word=>word.toUpperCase())}/>}

    {!hasStageHero&&<figure className="spec-detail__art" aria-labelledby="specialism-art-caption">
     <Image src={service.art} width={1200} height={900} unoptimized priority sizes="100vw" alt={service.alt}/>
     <figcaption id="specialism-art-caption"><span>AIWA / {service.name.toUpperCase()} / ORIGINAL ART</span><span>CONCEPTUAL SERVICE ILLUSTRATION / NOT CLIENT CAMPAIGN MEDIA</span></figcaption>
    </figure>}

    {polish&&<ScrubStatement id="specialism-statement-title" ink={isMarketing ? undefined : polish.ink} gutterClass="spec-pad" eyebrowClass="spec-kicker"
      eyebrow={polish.eyebrow} lead={polish.lead} emphasis={polish.emphasis}
      stats={[
        {to:tickerWords.length,label:polish.countLabel},
        {to:service.approach.length,label:"STAGES FROM IDEA TO DELIVERY"},
        {text:"MUSCAT",label:"MADE IN OMAN, SEEN EVERYWHERE"},
      ]}/>}
    {service.slug==="creatives" && <AiwaCreativesMotion/>}
    {slug==="marketing" && <CampaignAnatomy/>}

    <section id="service-thinking" className="spec-detail__thinking spec-pad" aria-labelledby="service-thinking-heading">
     <div className="spec-detail__thinking-rail">
      <span className="spec-kicker">01 / THE POINT OF VIEW</span>
      {isMarketing && (
       <svg className="marketing-signal" viewBox="0 0 300 100" fill="none" stroke="currentColor" aria-hidden="true">
        <path opacity=".25" d="M0 50H300 M150 0V100" />
        {[0,1,2,3,4].map(i => (
         <path key={i} pathLength="1" strokeWidth="2" strokeLinecap="round"
          opacity={1-i*.16} d={`M2 50 C80 50 90 ${-52+i*22} 150 50 S235 50 298 50`} />
        ))}
        <circle cx="150" cy="50" r="5" fill="currentColor" />
       </svg>
      )}
      <span>WHAT MAKES THIS SPECIALISM MATTER</span>
     </div>
     <div>
      <h2 id="service-thinking-heading">{service.question}</h2>
      <p className="spec-detail__thinking-lead">{service.title}</p>
      <p className="spec-detail__thinking-text">{service.answer}</p>
     </div>
    </section>

    <section className="spec-detail__approach spec-pad" aria-labelledby="service-approach-heading">
     <div className="spec-detail__approach-top">
      <span className="spec-kicker">02 / THE APPROACH</span>
      <span>THINK / MAKE / MOVE</span>
     </div>
     <h2 id="service-approach-heading" {...reveal()}>HOW WE<br/><em>MAKE IT MATTER.</em></h2>
     <ol>
      {service.approach.map((phase,i)=><li key={phase.name} {...reveal(i)}>
       <span>0{i+1} / 03</span><h3>{phase.name}</h3><p>{phase.copy}</p><ArrowUpRight size={22} aria-hidden="true"/>
      </li>)}
     </ol>
    </section>

    <section className="spec-detail__capabilities spec-pad" aria-labelledby="service-capabilities-heading">
     <header>
      <span className="spec-kicker">03 / CAPABILITIES</span>
      <h2 id="service-capabilities-heading" {...reveal()}>THE RIGHT<br/><em>TOOLS FOR IT.</em></h2>
      <p>Capabilities are drawn from Aiwa’s publicly described services; specific scope is agreed per project.</p>
     </header>
     <ol>
      {service.capabilities.map((item,i)=><li key={item.name} {...reveal(i%2)}>
       <span>{String(i+1).padStart(2,"0")}</span>
       <h3>{item.name}</h3>
       <p>{item.copy}</p>
      </li>)}
     </ol>
    </section>

    <section className="spec-detail__related spec-pad" aria-labelledby="service-related-heading">
     <header>
      <span className="spec-kicker">04 / RELATED WORK</span>
      <h2 id="service-related-heading" {...reveal()}>SEE IT<br/><em>IN PRACTICE.</em></h2>
      <p>{service.evidenceNote}</p>
      {service.slug==="creatives"&&<Link href="/portfolio/creatives">SEE THE CREATIVES STORY <ArrowUpRight size={20} aria-hidden="true"/></Link>}
      {service.slug==="marketing"&&<Link href="/portfolio/campaigns">SEE THE CAMPAIGN REEL <ArrowUpRight size={20} aria-hidden="true"/></Link>}
      {service.slug==="marketing"&&<Link href="/services/digital-advertising">SEE DIGITAL ADVERTISING <ArrowUpRight size={20} aria-hidden="true"/></Link>}
     </header>
     {related.length>0?
       <div className="spec-detail__work-list">
        {related.map((project,i)=><Link href={"/work/"+project.slug} key={project.slug} className="spec-detail__work-card" data-related-work={project.slug} {...reveal(i)}>
         <div className="spec-detail__work-art">
          <Image src={project.artwork} alt={project.alt} width={960} height={740}
           unoptimized loading="lazy" sizes="(max-width:767px) 100vw, 50vw"/>
          <span>ORIGINAL CONCEPTUAL ART</span>
          <span className="spec-detail__work-arrow" aria-hidden="true"><ArrowUpRight size={24}/></span>
         </div>
         <div className="spec-detail__work-info"><span>0{i+1} / 0{related.length}</span><strong>{project.client}</strong><p>{project.title}</p><span>{project.discipline}</span></div>
        </Link>)}
       </div>:
       <div className="spec-detail__no-proof" data-no-verified-case-study>
        <span>NO VERIFIED SPORTS-SPECIFIC PROJECT ON THIS SITE</span>
        <p>We are not passing off an unrelated brand campaign as sports work. Explore the broader portfolio for documented identity, media and technology experience.</p>
        <Link href="/work">EXPLORE ALL WORK <ArrowUpRight size={20} aria-hidden="true"/></Link>
       </div>}
    </section>

    </>}

    {!isBespoke&&<aside className="spec-detail__sources spec-pad" aria-labelledby="service-sales-heading">
      <div><span className="spec-kicker">{serviceSales[routeSlug as ServiceSlug]?.kicker??"WHY AIWA"}</span><h2 id="service-sales-heading">{serviceSales[routeSlug as ServiceSlug]?.headline??service.title}</h2><p>{serviceSales[routeSlug as ServiceSlug]?.copy??service.lead}</p></div>
      <div>{service.sources.map(source=><a key={source.href} href={legacyEvidenceHref(source.href)} target="_blank" rel="noopener noreferrer">{source.label}<ArrowUpRight size={18} aria-hidden="true"/></a>)}</div>
    </aside>}

    {isDevelopment&&<section className="dev-hub spec-pad" aria-labelledby="development-services-heading" data-development-services>
     <header>
      <span className="spec-kicker">THE DEVELOPMENT SERVICES</span>
      <h2 id="development-services-heading">FOUR WAYS <em>TO BUILD.</em></h2>
      <p>Choose the part of the technology your business needs most. Each service has its own page.</p>
     </header>
     <ul>
      {([["web-development","Web Development","Websites, online stores and web platforms."],["app-development","App Development","Mobile, web and cross-platform applications."],["management-systems","Management Systems","ERP, CRM, point-of-sale and inventory systems."],["it-support","IT Support & Cloud Operations","Cloud operations, hosting, email and technical support."]] as const).map(([target,name,copy],i)=><li key={target}>
       <Link href={servicePath(target)}><span>{String(i+1).padStart(2,"0")} / 04</span><h3>{name}</h3><p>{copy}</p><ArrowUpRight size={22} aria-hidden="true"/></Link>
      </li>)}
     </ul>
    </section>}

    <ServiceShopStrip service={slug}/>

    {forSpecialism(slug)&&<PullQuote item={forSpecialism(slug)!}/>}

    <nav className="spec-detail__pager spec-pad" aria-label="Browse specialisms">
     <Link href={servicePathForContent(before.slug)}><ArrowLeft size={21} aria-hidden="true"/> PREVIOUS SPECIALISM <strong>{before.name}</strong></Link>
     <Link href={servicePathForContent(after.slug)}>NEXT SPECIALISM <ArrowRight size={21} aria-hidden="true"/><strong>{after.name}</strong></Link>
    </nav>

    {!isBespoke&&<section className="spec-detail__contact spec-pad" aria-labelledby="specialism-contact-heading">
     <span className="spec-kicker">LET’S TALK ABOUT YOUR IDEA.</span>
     <h2 id="specialism-contact-heading">READY FOR<br/><em>THE NEXT MOVE?</em></h2>
     <Link href="/contact">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true"/></Link>
    </section>}
    <ContextNavigation trail={[{href:"/",label:"Home"},{href:"/services",label:"Services"},{href:servicePathForContent(slug),label:service.name}]} links={serviceContext(routeSlug as ServiceSlug)}/>
   </main></Runtime>
  </div>;
}
