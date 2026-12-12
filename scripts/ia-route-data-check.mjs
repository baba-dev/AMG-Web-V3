import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs",import.meta.url);
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {retiredRoutes,reservedRoutes,serviceSlugs}=await import("../src/lib/routes.ts");
const {siteUrl,siteOrigin}=await import("../src/lib/seo.ts");
const {megaMenuGroups,currentNavigationGroup,isCurrentNavigationItem,navigationPath}=await import("../src/lib/site-navigation.ts");
const {footerGroups,footerStart,footerLegal}=await import("../src/lib/footer-navigation.ts");
const routes=new Set(publishedRoutes.map(r=>r.path));
assert.equal(routes.size,publishedRoutes.length,"unique canonical routes");
assert.equal(serviceSlugs.length,12);
assert.equal(publishedRoutes.filter(r=>r.path.startsWith("/services/")).length,13,"twelve core services plus the Photography page");
assert.ok(routes.has("/services/photography")&&!serviceSlugs.includes("photography"),"photography is a dedicated route, not a core service slug");
assert.ok(routes.has("/services/development"));
assert.equal(publishedRoutes.find(r=>r.path==="/portfolio/creatives")?.index,true,"creatives portfolio is published and indexed");
assert.equal(publishedRoutes.find(r=>r.path==="/portfolio/campaigns")?.index,true,"campaigns portfolio is published and indexed");
assert.ok(reservedRoutes.includes("/products/website"));
assert.ok(!routes.has("/products/de"));
assert.equal(publishedRoutes.find(r=>r.path==="/work/best-genetco")?.index,false);
const aliases=new Set(redirectEntries.map(([from])=>from));
assert.equal(aliases.size,redirectEntries.length,"unique alias paths");
const rules=new Map();
for(const [from,to] of redirectEntries){
 assert.ok(!routes.has(from)&&routes.has(to)&&!aliases.has(to),from+" must redirect directly to a published route");
 for(const variant of [from,from+"/",from+".html"])rules.set(variant,to+" 301");
}
const actual=new Map(readFileSync("public/_redirects","utf8").split(/\r?\n/).filter(s=>s.trim()&&!s.startsWith("#")).map(s=>{const [from,to,status]=s.trim().split(/\s+/);return [from,to+" "+status]}));
assert.deepEqual(actual,rules,"Cloudflare aliases must match registry");
for(const path of [...retiredRoutes,...reservedRoutes]){
 assert.ok(!routes.has(path)&&!aliases.has(path),path+" must not be published or redirected");
}
for(const path of routes){
 assert.ok(path==="/"||/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path),path);
 assert.equal(siteUrl(path),siteOrigin+path);
}
const navGroup = id => megaMenuGroups.find(g => g.id === id);
assert.deepEqual(navGroup("work").items.map(item => [item.label, item.href]), [
 ["Our Work","/work"],["Division Portfolios","/portfolio"],
 ["Service Offerings","/services"],["Case Studies","/work/case-studies"],
],"owner-approved Work menu and order");
assert.equal(navGroup("about").items.at(-1).label,"Our Team");
assert.equal(navGroup("about").items.at(-1).href,"#");
assert.deepEqual(navGroup("development").items.map(item => item.label),[
 "Development","Web Development","App Development","Management Systems","IT Support & Cloud","SaaS Products",
]);
assert.equal(navGroup("development").items.at(-1).href,"/products/saas");
assert.deepEqual(navGroup("start").items.map(item => item.label),[
 "Contact Us","Book a Meeting","Visit Our Office",
]);
const footerPlaceholders = footerGroups.flatMap(g => g.links).filter(item => item.href === "#");
assert.deepEqual(footerPlaceholders,[{label:"Legal",href:"#"}],"only owner-approved footer placeholder");
assert.deepEqual(footerGroups.find(g=>g.title==="Learn about Aiwa").links.slice(0,2).map(item=>item.label),["Portfolio","Our Office"],"owner-approved footer priority");
const placeholders = megaMenuGroups.flatMap(g => g.items).filter(item => item.href === "#");
assert.deepEqual(placeholders.map(item => item.label),["Our Team"],"only owner-approved team placeholder");
for(const link of [...megaMenuGroups.flatMap(g=>g.items),...footerGroups.flatMap(g=>g.links),footerStart,...footerLegal]){
 if(link.href === "#") continue;
 assert.ok(routes.has(link.href.split("#")[0]),link.label+": "+link.href);
}
const {divisionLinks,serviceContext,divisionContext,offeringEvidence,projectOffering}=await import("../src/lib/context-navigation.ts");
const {saasProducts}=await import("../src/lib/saas-products.ts");
const {featuredFor}=await import("../src/lib/shop/featured.ts");
const {serviceContentSlugs}=await import("../src/lib/routes.ts");
for(const [path,group] of [["/services","work"],["/services/branding","campaigns"],["/services/creative-production","creatives"],["/services/development.html","development"],["/work/mymo-express","work"],["/about/clients/","about"],["/products","development"],["/contact/book","start"]]){
 assert.equal(currentNavigationGroup(path),group,path+" active navigation");
}
assert.equal(currentNavigationGroup("/"),undefined);
assert.equal(currentNavigationGroup("/services/digital-advertising"),"campaigns","Digital Advertising belongs to Campaigns");
assert.ok(serviceSlugs.includes("digital-advertising")&&serviceSlugs.at(-3)==="digital-advertising","Digital Advertising is the seventh service");
for(const s of ["web-development","app-development","management-systems"])assert.ok(routes.has("/services/"+s)&&currentNavigationGroup("/services/"+s)==="development",s+" belongs to Development");
assert.equal(currentNavigationGroup("/services/audio"),"creatives","Audio belongs to Creatives");
assert.ok(serviceSlugs.at(-2)==="audio"&&serviceSlugs.at(-1)==="film-motion","Audio then Film & Motion close the list");
assert.equal(navigationPath("/products/saas?offering=menu-minute#saas-products"),"/products/saas");
assert.equal(currentNavigationGroup("/services/film-motion"),"creatives");
const creative=navGroup("creatives");
assert.equal(creative.items.filter((_,i)=>isCurrentNavigationItem(creative,i,"/services/creative-production")).length,1,"duplicate links must not claim multiple current items");
for(const slug of serviceSlugs){
 const context=serviceContext(slug);
 assert.equal(new Set(context.map(x=>x.href)).size,context.length);
 assert.ok(context.every(x=>routes.has(x.href)));
 const feature=featuredFor(serviceContentSlugs[slug]);
 assert.ok(feature&&feature.items.length===3,slug+" has catalogue connections");
}
for(const key of Object.keys(divisionLinks)){
 const links=divisionContext(key);
 assert.ok(links.every(x=>routes.has(x.href)&&x.href!==divisionLinks[key].href),key+" contextual destinations");
 assert.equal(links.filter(x=>x.href.startsWith("/portfolio/")).length,2);
}
for(const [id,path] of Object.entries(offeringEvidence)){
 assert.ok(saasProducts.some(x=>x.id===id)&&routes.has(path),id+" approved evidence");
 assert.match(projectOffering(path.split("/").at(-1)),new RegExp("offering="+id));
}
console.log("IA route data verified:",routes.size,"routes;",aliases.size,"aliases");
