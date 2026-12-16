import assert from "node:assert/strict";
import { readFileSync,existsSync,writeFileSync } from "node:fs";
import { register } from "node:module";
import { loadPage,localAsset,section,decode,imageLocations } from "./lib/search-export.mjs";
register("./ts-extless-loader.mjs",import.meta.url);
const {publishedRoutes}=await import("../src/lib/public-routes.ts");
const {siteUrl,siteOrigin}=await import("../src/lib/seo.ts");
const {searchPolicy,renderRobots,renderSearchHeaders}=await import("../src/lib/search-policy.ts");
const root="out",policy=searchPolicy();
const read=name=>readFileSync(root+"/"+name,"utf8");
const locs=xml=>[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1]));
const all=publishedRoutes.map(r=>({...r,page:loadPage(root,r.path)})),indexable=all.filter(r=>r.index);
const errors=[],warnings=[],check=(ok,msg)=>{if(!ok)errors.push(msg);};
const titleMap=new Map(),descriptionMap=new Map();
function unique(map,value,path,field){const v=value.trim().toLowerCase().replace(/\s+/g," ");check(v.length>0,path+" missing "+field);if(map.has(v))errors.push(path+" duplicate "+field+" with "+map.get(v));map.set(v,path);}
for(const {path,page,index} of all){
 unique(titleMap,page.title,path,"title");unique(descriptionMap,page.description,path,"description");
 if(page.title.length>80||page.description.length>180)warnings.push({path,titleLength:page.title.length,descriptionLength:page.description.length});
 check(page.ogTitle.trim()&&page.ogDescription.trim(),path+" missing social metadata");
 check(page.ogImages.length>0,path+" missing social image");
 for(const image of page.ogImages){const u=new URL(image,siteOrigin);check(u.origin===siteOrigin&&localAsset(root,u.pathname),path+" social image missing "+image);}
 check(page.schemas.some(s=>s["@type"]==="Organization"&&s["@id"]===siteUrl("/")+"#organization"),path+" missing stable organization");
 if(path!=="/"){
  const crumbs=page.schemas.filter(s=>s["@type"]==="BreadcrumbList");
  check(crumbs.length===1,path+" expected one breadcrumb schema");
  if(crumbs.length===1){const items=crumbs[0].itemListElement??[];check(items.length>=2&&items.at(-1)?.item===siteUrl(path)&&items.every((item,i)=>item.position===i+1&&publishedRoutes.some(r=>siteUrl(r.path)===item.item)),path+" invalid breadcrumb destinations");}
 }
 check(index!==/\bnoindex\b/i.test(page.robots),path+" unexpected indexability");
}
const expectedFiles=["pages","services","portfolio","products","shop","resources"].map(g=>"sitemap-"+g+".xml");
const indexXml=read("sitemap.xml"),children=locs(indexXml);
const imageFile="sitemap-images.xml";
check(children.every(u=>u.startsWith(siteOrigin+"/sitemap-")), "foreign sitemap location");
check(new Set(children).size===children.length,"duplicate sitemap children");
check(JSON.stringify([...children].sort())===JSON.stringify([...expectedFiles,imageFile].map(f=>siteOrigin+"/"+f).sort()),"unexpected sitemap children");
const submitted=[];
for(const name of expectedFiles){
 const group=name.slice(8,-4),actual=locs(read(name));
 const expected=indexable.filter(r=>section(r.path)===group).map(r=>siteUrl(r.path));
 check(JSON.stringify(actual.sort())===JSON.stringify(expected.sort()),name+" mismatch");
 submitted.push(...actual);
}
check(new Set(submitted).size===submitted.length,"page duplicated in primary sitemap");
check(submitted.length===indexable.length,"incomplete primary sitemap");
const imageXml=read(imageFile),expectedImages=indexable.flatMap(r=>{
 const images=imageLocations(r.page,root,siteOrigin);
 return images.length?[{url:siteUrl(r.path),images}]:[];
});
check(expectedImages.length>0,"no published media discovered");
check(JSON.stringify(locs(imageXml))===JSON.stringify(expectedImages.map(r=>r.url)),"image sitemap page mismatch");
const images=[...imageXml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>decode(m[1]));
check(JSON.stringify(images)===JSON.stringify(expectedImages.flatMap(r=>r.images)),"image sitemap asset mismatch");
check(!/<(?:lastmod|priority|changefreq)>/.test(indexXml+expectedFiles.map(read).join("")),"unsupported fabricated sitemap fields");
check(read("robots.txt")===renderRobots(policy),"robots mismatch");
check(read("_headers")===renderSearchHeaders(policy),"headers mismatch");
check(read("llms.txt").includes("# Aiwa Media Group"),"missing llms summary");
for(const {path} of indexable.filter(r=>r.path==="/shop"||!r.path.startsWith("/shop/")))check(read("llms.txt").includes("("+siteUrl(path)+")"),"llms missing "+path);
const key=process.env.AIWA_INDEXNOW_KEY;
if(key)check(existsSync(root+"/"+key+".txt")===policy.enabled,"IndexNow key exposure mismatch");
const byPath=new Map(all.map(r=>[r.path,r.page]));
const visited=new Set(["/"]),queue=["/"];
while(queue.length){for(const href of byPath.get(queue.shift()).links){
 let u;try{u=new URL(href,siteOrigin);}catch{continue;}
 const p=u.pathname.replace(/\/+$/,"")||"/";
 if(u.origin===siteOrigin&&byPath.has(p)&&!visited.has(p)){visited.add(p);queue.push(p);}
}}
for(const {path} of indexable)check(visited.has(path),path+" orphaned from homepage");
const directory=byPath.get("/resources/sitemap");
for(const {path} of indexable.filter(r=>r.path!=="/resources/sitemap"))check(directory.links.includes(path),"directory missing "+path);
// Shop: every catalogue service has its own indexable page, a matching schema.org entity and a Merchant feed entry when priced.
const {shopItems,productPath}=await import("../src/lib/shop/catalog.ts");
const {productSchema}=await import("../src/lib/shop/product-seo.ts");
const {hasProductMedia,productMediaPath}=await import("../src/lib/shop/product-media.ts");
const feed=read("merchant/google-products.xml");
for(const item of shopItems){
 const page=byPath.get(productPath(item));
 check(!!page,"missing product page "+item.slug);if(!page)continue;
 const entity=page.schemas.find(x=>x["@type"]==="Product"||x["@type"]==="Service");
 check(entity&&entity["@type"]===(item.unitBaisa===null?"Service":"Product"),item.slug+" wrong or missing product schema");
 if(item.unitBaisa!==null)check(entity?.offers?.price===(item.unitBaisa/1000).toFixed(3)&&entity.offers.priceCurrency==="OMR",item.slug+" offer price mismatch");
 check(page.canonical.length===1&&page.canonical[0]===siteUrl(productPath(item)),item.slug+" canonical");
 const expectedSocialPath=hasProductMedia(item.slug)?productMediaPath(item.slug):`/media/shop/${item.categorySlug}.jpg`;
 check(page.ogImages.every(i=>new URL(i,siteOrigin).pathname===expectedSocialPath),item.slug+" social image should use the canonical available artwork");
 check((feed.includes("<g:id>"+item.id+"</g:id>"))===(item.unitBaisa!==null),item.id+" Merchant feed membership");
}
check(!/<g:id>/.test(feed.replace(/<g:id>AMG-[A-Z]{2}-\d{3}<\/g:id>/g,"")),"Merchant feed has an unexpected id");
check([...feed.matchAll(/<g:price>(\d+\.\d{3}) OMR<\/g:price>/g)].length===shopItems.filter(i=>i.unitBaisa!==null).length,"Merchant feed price format");
// AEO/GEO: entity graph, direct-answer and offer-catalogue markup must match visible content and stay valid.
{
 const org=byPath.get("/").schemas.find(s=>s["@type"]==="Organization");
 check(org?.knowsAbout?.length>0&&org.hasOfferCatalog?.itemListElement?.length>0&&org.areaServed?.name==="Oman","organization entity missing knowsAbout/offer catalog/areaServed");
 for(const offer of org?.hasOfferCatalog?.itemListElement??[]){const u=new URL(offer.itemOffered.url).pathname;check(byPath.has(u)&&indexable.some(r=>r.path===u),"organization service not an indexable page: "+u);}
 for(const {path} of indexable.filter(r=>r.path.startsWith("/services/")&&r.path!=="/services"&&r.path!=="/services/photography")){
  const page=byPath.get(path),faq=page.schemas.find(s=>s["@type"]==="FAQPage"),service=page.schemas.find(s=>s["@type"]==="Service");
  // FAQ markup is only valid where the question and answer are visible on the page.
  if(faq){const body=readFileSync(root+"/"+path.slice(1)+".html","utf8").replace(/<script[\s\S]*?<\/script>/g,"").replace(/<[^>]+>/g,"").replace(/&#x27;/g,"'").replace(/&amp;/g,"&").replace(/&quot;/g,'"'),q=faq.mainEntity[0];
   check(body.includes(q.name.slice(0,30))&&body.includes(q.acceptedAnswer.text.slice(0,40)),path+" FAQPage not visible on page");}
  check(service?.hasOfferCatalog?.itemListElement?.length>0,path+" service missing offer catalogue");
 }
 for(const path of ["/","/about","/contact","/services"])check(byPath.get(path).schemas.some(s=>["WebPage","AboutPage","ContactPage","CollectionPage"].includes(s["@type"])&&s["@id"]===siteUrl(path)+"#webpage"&&s.isPartOf?.["@id"]===siteUrl("/")+"#website"),path+" missing linked WebPage node");
 check(byPath.get("/").ogImages.some(i=>i.endsWith("/branding/aiwa-social-card.webp"))&&localAsset(root,"/branding/aiwa-social-card.webp"),"default social card");
 check(/## Key facts/.test(read("llms.txt"))&&/## Policy/.test(read("llms.txt")),"llms.txt facts/policy");
}
const report={pages:all.length,indexable:indexable.length,reachable:visited.size,sitemapPages:submitted.length,imagePages:expectedImages.length,images:images.length,metadataLengthWarnings:warnings,errors};
writeFileSync("test-artifacts/seo/export-audit.json",JSON.stringify(report,null,2)+"\n");
assert.equal(errors.length,0,errors.join("\n"));
console.log("SEO_EXPORT_PASS",JSON.stringify(report));
