/** One static export, then deterministic search assets. Never submit URLs during builds. */
import { register } from "node:module";
import { existsSync,writeFileSync,mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { loadPage,imageLocations,section,urlset,sitemapIndex } from "./lib/search-export.mjs";
register("./ts-extless-loader.mjs",import.meta.url);
const { publishedRoutes }=await import("../src/lib/public-routes.ts");
const { siteUrl,siteOrigin }=await import("../src/lib/seo.ts");
const { searchPolicy,renderRobots,renderSearchHeaders }=await import("../src/lib/search-policy.ts");
const root=resolve(process.env.AIWA_EXPORT_DIR??"out"), policy=searchPolicy();
const entries=publishedRoutes.filter(r=>r.index).map(r=>({...r,url:siteUrl(r.path),group:section(r.path),page:loadPage(root,r.path)}));
const files=[];
const write=(name,content)=>{
  // Sitemap protocol limits apply to uncompressed bytes and entries.
  if(name.endsWith(".xml")&&(Buffer.byteLength(content,"utf8")>52_428_800||[...content.matchAll(/<(?:url|sitemap)>/g)].length>50_000)){
    throw new Error(name+" exceeds sitemap limits; split this group before release");
  }
  writeFileSync(resolve(root,name),content,"utf8");
};
for(const group of ["pages","services","portfolio","products","shop","resources"]){
  const list=entries.filter(e=>e.group===group);
  if(!list.length)continue;
  const name="sitemap-"+group+".xml";
  write(name,urlset(list));files.push(name);
}
const imageEntries=entries.map(e=>({url:e.url,images:imageLocations(e.page,root,siteOrigin)})).filter(e=>e.images.length);
if(imageEntries.length){write("sitemap-images.xml",urlset(imageEntries));files.push("sitemap-images.xml");}
write("sitemap.xml",sitemapIndex(siteOrigin,files));
write("robots.txt",renderRobots(policy));
if(existsSync(resolve("public/_headers")))throw new Error("Merge existing public/_headers policy before generating search headers");
write("_headers",renderSearchHeaders(policy));
// llms.txt is a voluntary discovery aid, not a standard ranking or training control.
// Shop products are listed in sitemap-shop.xml; llms.txt carries the shop entry page only, to stay a short directory.
const publicGroups=["pages","services","portfolio","products","shop","resources"];
const oneLine=s=>s.replace(/\s+/g," ").trim().replace(/[\[\]]/g,"");
const { officeIdentity,organizationServices }=await import("../src/lib/organization-schema.ts");
const { salesEmail }=await import("../src/lib/aiwa-presence.ts");
const about="Aiwa Media Group is a creative, digital and technology agency based in Muscat, Oman. Its public services are creative production, photography, film and motion, audio, branding, marketing, digital advertising, events, web and app development, management systems, and IT support and cloud operations. The site shows documented client work and does not publish prices or guaranteed results.";
const facts="## Key facts\n\n- Name: Aiwa Media Group\n- Location: "+officeIdentity.streetAddress+", "+officeIdentity.addressLocality+", Oman\n- Phone: "+officeIdentity.displayPhone+"\n- Email: "+salesEmail+"\n- Services: "+organizationServices.map(([n])=>n).join("; ")+"\n- Language: English\n- Canonical site: "+siteUrl("/");
write("llms.txt","# Aiwa Media Group\n\n> Creative, digital and technology agency in Muscat, Oman.\n\n"+about+"\n\n"+facts+"\n\n"+publicGroups.map(group=>"## "+group[0].toUpperCase()+group.slice(1)+"\n\n"+entries.filter(e=>e.group===group&&(group!=="shop"||e.path==="/shop")).map(e=>"- ["+oneLine(e.page.title)+"]("+e.url+"): "+oneLine(e.page.description)).join("\n")).join("\n\n")+"\n\n## Policy\n\n- Search and answer-engine crawlers may read this site; declared AI-training crawlers are disallowed in robots.txt unless the owner changes that build setting.\n- Cite pages by their canonical URL. Facts on this site are limited to documented Aiwa services and published client work.\n");
// Public IndexNow ownership file, opt-in, never a secret or automatic submission.
const key=process.env.AIWA_INDEXNOW_KEY;
if(key){
  if(!/^[a-zA-Z0-9-]{8,128}$/.test(key))throw new Error("Invalid AIWA_INDEXNOW_KEY");
  if(policy.enabled)write(key+".txt",key+"\n");
}
mkdirSync(resolve("test-artifacts/seo"),{recursive:true});
writeFileSync("test-artifacts/seo/search-inventory.json",JSON.stringify({policy,files,entries:entries.map(e=>({path:e.path,url:e.url,group:e.group,title:e.page.title,description:e.page.description})),imagePages:imageEntries.length,images:imageEntries.reduce((n,e)=>n+e.images.length,0)},null,2)+"\n");
console.log("SEO_DISCOVERY_GENERATED",JSON.stringify({indexing:policy.enabled,pages:entries.length,imagePages:imageEntries.length,sitemaps:files.length+1}));
