/** Explicitly submit changed, canonical, live public URLs. Dry run by default. */
import { register } from "node:module";
register("./ts-extless-loader.mjs",import.meta.url);
const {publishedRoutes}=await import("../src/lib/public-routes.ts");
const {searchPolicy}=await import("../src/lib/search-policy.ts");
const {siteUrl}=await import("../src/lib/seo.ts");
const args=process.argv.slice(2),send=args.includes("--submit"),paths=[...new Set(args.filter(a=>a!=="--submit"))];
if(!paths.length)throw new Error("Pass changed canonical paths; use --submit only after production verification");
const allowed=new Set(publishedRoutes.filter(r=>r.index).map(r=>r.path));
for(const path of paths)if(!allowed.has(path))throw new Error("Not an indexable canonical route: "+path);
const policy=searchPolicy(),urls=paths.map(siteUrl);
if(!send){console.log("DRY RUN:",JSON.stringify({host:new URL(policy.origin).host,urlList:urls},null,2));process.exit(0);}
if(!policy.enabled)throw new Error("Production indexing must be explicitly enabled");
const key=process.env.AIWA_INDEXNOW_KEY;
if(!key||!/^[a-zA-Z0-9-]{8,128}$/.test(key))throw new Error("Set the deployed IndexNow public key");
const keyLocation=siteUrl("/"+key+".txt");
async function get(url){const res=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(20000)});if(!res.ok)throw new Error("Live check failed "+url+": "+res.status);return res;}
const keyResponse=await get(keyLocation);
if((await keyResponse.text()).trim()!==key)throw new Error("Live key verification failed");
const robots=await (await get(siteUrl("/robots.txt"))).text();
if(!robots.split(/\r?\n/).includes("Sitemap: "+siteUrl("/sitemap.xml")))throw new Error("Live robots does not advertise canonical sitemap");
for(const url of urls){
 const response=await get(url),body=await response.text();
 if(/\bnoindex\b/i.test(response.headers.get("x-robots-tag")??"")||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(body))throw new Error("Live noindex: "+url);
 const canonical=[...body.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/gi)].map(m=>m[1]);
 if(canonical.length!==1||new URL(canonical[0]).href!==url)throw new Error("Live canonical mismatch: "+url);
}
const response=await fetch("https://api.indexnow.org/indexnow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:new URL(policy.origin).host,key,keyLocation,urlList:urls}),signal:AbortSignal.timeout(20000)});
if(![200,202].includes(response.status))throw new Error("IndexNow returned "+response.status+"; inspect key/host and retry deliberately");
console.log("IndexNow accepted request:",response.status,urls.length,"URLs; indexing is not guaranteed");
