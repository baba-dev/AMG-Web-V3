import { publishedRoutes } from "./public-routes";
import { projectRegistry } from "./work/project-registry";
import { getSpecialismForRoute } from "./specialisms";
import { serviceSlugs, servicePath } from "./routes";
import { productPath, shopCategories } from "./shop/catalog";

const labels: Record<string,string> = {
  "/":"Home", "/services":"All services", "/services/photography":"Photography", "/work":"Selected work", "/work/case-studies":"Case studies",
  "/portfolio":"Portfolio", "/portfolio/development":"Development portfolio", "/portfolio/creatives":"Creatives portfolio", "/portfolio/campaigns":"Campaigns portfolio", "/products":"Products",
  "/products/saas":"Software and SaaS", "/about":"About Aiwa", "/about/team":"Our team", "/about/clients":"Our clients",
  "/about/testimonials":"Customer testimonials", "/contact":"Contact us", "/contact/book":"Book a meeting",
  "/contact/office":"Visit our office", "/resources":"Resources", "/resources/downloads":"Brochures and guides",
  "/resources/sitemap":"Site directory", "/legal":"Legal information", "/legal/privacy":"Privacy notes",
  "/legal/terms":"Site terms",
  "/ops/email":"Private email operations",
  "/shop":"Shop", "/shop/checkout":"Checkout", "/shop/thanks":"Your order", "/shop/intake":"Order brief",
};
for(const slug of serviceSlugs) {
  const service=getSpecialismForRoute(slug);
  if(!service)throw new Error("Missing service "+slug);
  labels[servicePath(slug)]=service.name==="Creatives"?"Creative production":service.name;
}
for(const category of shopCategories())for(const item of category.items)labels[productPath(item)]=item.title;
for(const record of projectRegistry)labels["/work/"+record.slug]=record.kind==="editorial"?record.project.client:record.project.name;
export function searchLabel(path:string) {
  const label=labels[path];if(!label)throw new Error("Missing search label "+path);return label;
}
export const directoryGroups = [
  {name:"Company",test:(p:string)=>p==="/"||p.startsWith("/about")},
  {name:"Services",test:(p:string)=>p.startsWith("/services")},
  {name:"Portfolio and project stories",test:(p:string)=>p.startsWith("/portfolio")||p.startsWith("/work")},
  {name:"Products",test:(p:string)=>p.startsWith("/products")},
  {name:"Contact",test:(p:string)=>p.startsWith("/contact")},
  {name:"Resources",test:(p:string)=>p.startsWith("/resources")&&p!=="/resources/sitemap"},
  {name:"Shop",test:(p:string)=>p==="/shop"},
  {name:"Legal",test:(p:string)=>p.startsWith("/legal")},
].map(group=>({name:group.name,items:publishedRoutes.filter(r=>r.index&&group.test(r.path)).map(r=>({path:r.path,label:searchLabel(r.path)}))}));
/** Shop services by category, for the crawlable HTML directory. */
export const shopDirectory = shopCategories().map(category=>({name:category.title,items:category.items.map(item=>({path:productPath(item),label:item.title}))}));
