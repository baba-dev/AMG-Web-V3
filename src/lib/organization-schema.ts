import { siteUrl, socialCard } from "./seo";
import { aiwaProfileIdentityUrls, salesEmail } from "./aiwa-presence";

export const officeIdentity = {
  streetAddress:"HGRW+VMV, 3711 Way", addressLocality:"Muscat", addressCountry:"OM",
  telephone:"+96896138461", displayPhone:"+968 9613 8461", infoEmail:"info@aiwamediagroup.com",
} as const;
/** Public services, matching the published service routes; no prices, ratings or invented scope. */
export const organizationServices = [
  ["Creative Production","/services/creative-production"], ["Photography","/services/photography"], ["Film & Motion","/services/film-motion"],
  ["Audio","/services/audio"], ["Branding","/services/branding"], ["Marketing","/services/marketing"], ["Digital Advertising","/services/digital-advertising"],
  ["Events","/services/events"], ["Technology Development","/services/development"], ["Web Development","/services/web-development"],
  ["App Development","/services/app-development"], ["Management Systems","/services/management-systems"], ["IT Support & Cloud Operations","/services/it-support"],
] as const;
export const organizationId=siteUrl("/")+"#organization";
export const officeId=siteUrl("/contact/office")+"#office";
export const organizationSchema = {
  "@context":"https://schema.org", "@type":"Organization", "@id":organizationId,
  name:"Aiwa Media Group", alternateName:"Aiwa", url:siteUrl("/"), slogan:"Beyond the Noise",
  logo:{"@type":"ImageObject",url:siteUrl("/branding/aiwa-logo.webp"),width:480,height:172},
  image:siteUrl(socialCard.path),
  description:"Aiwa Media Group is a creative, digital and technology agency in Muscat, Oman, offering creative production, branding, marketing, events, software development and IT support.",
  foundingLocation:{"@type":"Place",name:"Muscat, Oman"},
  areaServed:{"@type":"Country",name:"Oman"},
  knowsAbout:["Creative production","Branding","Digital marketing","Video and film production","Event production","Web development","App development","Business software","IT support and cloud operations"],
  hasOfferCatalog:{"@type":"OfferCatalog",name:"Aiwa Media Group services",itemListElement:organizationServices.map(([name,path])=>({"@type":"Offer",itemOffered:{"@type":"Service",name,url:siteUrl(path),provider:{"@id":organizationId}}}))},
  email:salesEmail, telephone:officeIdentity.telephone, sameAs:aiwaProfileIdentityUrls,
  address:{"@type":"PostalAddress",streetAddress:officeIdentity.streetAddress,addressLocality:officeIdentity.addressLocality,addressCountry:officeIdentity.addressCountry},
  contactPoint:{"@type":"ContactPoint",contactType:"sales",email:salesEmail,telephone:officeIdentity.telephone},
  location:{"@id":officeId},
};
export const officeSchema = {
  "@context":"https://schema.org","@type":"LocalBusiness","@id":officeId,
  name:"Aiwa Media Group",url:siteUrl("/contact/office"),parentOrganization:{"@id":organizationId},
  telephone:officeIdentity.telephone,email:officeIdentity.infoEmail,
  address:organizationSchema.address,
  hasMap:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(officeIdentity.streetAddress+", Muscat, Oman"),
  image:siteUrl("/branding/aiwa-logo.webp"),
};
/** Shared WebPage node linking a page to the site and organization entity (entity graph for search and answer engines). */
export function webPageSchema(path:string,type:"WebPage"|"AboutPage"|"ContactPage"|"CollectionPage"|"ProfilePage",name:string,description:string){
  return {"@context":"https://schema.org","@type":type,"@id":siteUrl(path)+"#webpage",url:siteUrl(path),name,description,inLanguage:"en",isPartOf:{"@id":siteUrl("/")+"#website"},about:{"@id":organizationId},publisher:{"@id":organizationId}};
}
export function breadcrumbSchema(items:readonly (readonly [string,string])[]) {
  return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:siteUrl(path)}))};
}
