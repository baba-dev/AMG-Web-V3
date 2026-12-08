import { siteUrl } from "./seo";
import { aiwaProfileIdentityUrls, salesEmail } from "./aiwa-presence";

export const officeIdentity = {
  streetAddress:"HGRW+VMV, 3711 Way", addressLocality:"Muscat", addressCountry:"OM",
  telephone:"+96896138461", displayPhone:"+968 9613 8461", infoEmail:"info@aiwamediagroup.com",
} as const;
export const organizationId=siteUrl("/")+"#organization";
export const officeId=siteUrl("/contact/office")+"#office";
export const organizationSchema = {
  "@context":"https://schema.org", "@type":"Organization", "@id":organizationId,
  name:"Aiwa Media Group", url:siteUrl("/"), logo:siteUrl("/branding/aiwa-logo.webp"),
  description:"Creative, digital and technology agency in Muscat, Oman.",
  email:salesEmail, telephone:officeIdentity.telephone, sameAs:aiwaProfileIdentityUrls,
  address:{"@type":"PostalAddress",streetAddress:officeIdentity.streetAddress,addressLocality:officeIdentity.addressLocality,addressCountry:officeIdentity.addressCountry},
  contactPoint:{"@type":"ContactPoint",contactType:"sales",email:salesEmail,telephone:officeIdentity.telephone},
  location:{"@id":officeId},
};
export const officeSchema = {
  "@context":"https://schema.org","@type":"ProfessionalService","@id":officeId,
  name:"Aiwa Media Group",url:siteUrl("/contact/office"),parentOrganization:{"@id":organizationId},
  telephone:officeIdentity.telephone,email:officeIdentity.infoEmail,
  address:organizationSchema.address,
  hasMap:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(officeIdentity.streetAddress+", Muscat, Oman"),
  image:siteUrl("/branding/aiwa-logo.webp"),
};
export function breadcrumbSchema(items:readonly (readonly [string,string])[]) {
  return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:siteUrl(path)}))};
}
