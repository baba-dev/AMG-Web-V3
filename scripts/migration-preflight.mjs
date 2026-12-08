/**
 * Read-only, explicit modes. Never modifies DNS, submits URLs, creates accounts
 * or performs commerce transactions. Failing or incomplete evidence is a blocker.
 */
import { register } from "node:module";
import { mkdirSync,writeFileSync } from "node:fs";
import { attributes, decode } from "./lib/search-export.mjs";
register("./ts-extless-loader.mjs",import.meta.url);
const {oldSiteRedirectRecords,migrationHoldPaths,launchReviewFamilies}=await import("../src/lib/legacy-site-migration.ts");
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {siteOrigin,siteUrl}=await import("../src/lib/seo.ts");
const mode=process.argv[2]??"--inventory";
if(!["--inventory","--archive","--preview","--live"].includes(mode))throw new Error("Use --inventory, --archive, --preview, or --live");
const output="test-artifacts/migration";mkdirSync(output,{recursive:true});
const report={mode,observedAt:new Date().toISOString(),canonicalOrigin:siteOrigin,marketing:oldSiteRedirectRecords,holds:migrationHoldPaths,reviewFamilies:launchReviewFamilies,checks:[],errors:[]};
const persist=()=>writeFileSync(output+"/preflight.json",JSON.stringify(report,null,2)+"\n");
const csv=["old_path,canonical_target,status,reason",...oldSiteRedirectRecords.map(r=>[r.from,r.to,"301",r.reason].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")),...migrationHoldPaths.map(r=>[r.path,"","HOLD",r.reason].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(","))].join("\n")+"\n";
writeFileSync(output+"/legacy-url-map.csv",csv);
if(mode==="--inventory"){persist();console.log("Migration inventory generated. "+migrationHoldPaths.length+" known unresolved paths; not launch approval.");process.exit(0);}
const apex="https://aiwamediagroup.com",preview="https://next.aiwamediagroup.com";
const host=mode==="--preview"?preview:apex;
if(mode==="--live"&&siteOrigin!==apex)throw new Error("Live check requires AIWA_SITE_ORIGIN="+apex);
const expectedCanonical=mode==="--preview"?siteOrigin:apex;
const archive=process.env.AIWA_LEGACY_ARCHIVE_ORIGIN;
async function check(name,fn){try{const detail=await fn();report.checks.push({name,status:"pass",detail});}catch(e){report.errors.push({name,error:String(e.message??e)});report.checks.push({name,status:"fail"});}}
async function request(url){return fetch(url,{redirect:"manual",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"AiwaMigrationAudit/1.0"}});}
function requireThat(v,message){if(!v)throw new Error(message);}
async function batch(items,fn){for(let i=0;i<items.length;i+=4)await Promise.all(items.slice(i,i+4).map(fn));}
const robotsTag=(response,body)=>{
 const tags=[...body.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0]));
 return [response.headers.get("x-robots-tag")??"",...tags.filter(t=>t.name==="robots"||t.name==="googlebot").map(t=>t.content??"")].join(",");
};
// The preserved origin is verified separately before any apex DNS change.
// Auth pages may require login; their real authenticated workflows remain manual gates.
async function verifyArchive(){
 const archivePaths=[...new Set(["/","/about-us/","/branding/","/case-study/","/video-production/","/event-planning/","/product/photography-services/",...migrationHoldPaths.map(r=>r.path)])];
 if(archive!=="https://legacy.aiwamediagroup.com"){report.errors.push({name:"archive configuration",error:"Set AIWA_LEGACY_ARCHIVE_ORIGIN to approved archive after server configuration"});return;}
 await batch(archivePaths,path=>check("archive "+path,async()=>{
  const pdf=path.endsWith(".pdf"),target=archive+path+(path!=="/"&&!pdf&&!path.endsWith("/")?"/":"");
  let url=target,response;
  for(let hop=0;hop<4;hop++){
   response=await request(url);
   if(![301,302,303,307,308].includes(response.status))break;
   const location=response.headers.get("location");
   requireThat(location,"redirect missing Location");
   const next=new URL(location,url);requireThat(next.origin===archive,"archive escaped to "+next.origin);
   requireThat(next.href!==url,"archive self-redirect");url=next.href;
  }
  requireThat(response.status===200,"archive HTTP "+response.status);
  if(pdf){
   requireThat((response.headers.get("content-type")??"").includes("application/pdf"),"expected original PDF, not an HTML placeholder");
   const bytes=new Uint8Array(await response.arrayBuffer());
   requireThat(bytes.length>5&&String.fromCharCode(...bytes.slice(0,5))==="%PDF-","invalid PDF signature");
   return {status:200,bytes:bytes.length};
  }
  const body=await response.text();
  requireThat(/\\bnoindex\\b/i.test(robotsTag(response,body)),"archive must not compete in index");
  const canon=[...body.matchAll(/<link\\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.rel==="canonical");
  for(const entry of canon)requireThat(new URL(entry.href,url).origin===archive,"stale canonical host on archive");
  requireThat(!/just a moment\\.\\.\\.|attention required!|web server is down/i.test(body.slice(0,5000)),"archive appears to be a challenge/error page");
  return {status:200,finalUrl:url};
 }));
 report.manualGate="Verify backup/restore, authenticated order/account/staff flows and payment callbacks separately; HTTP checks do not prove transactional continuity.";
}
if(mode==="--archive"){
 await verifyArchive();persist();
 console.log(JSON.stringify({mode,checks:report.checks.length,errors:report.errors,manualGate:report.manualGate},null,2));
 if(report.errors.length)process.exitCode=1;
 process.exit();
}
await batch(publishedRoutes,r=>check("page "+r.path,async()=>{
 const response=await request(host+r.path);
 requireThat(response.status===200,"expected 200, got "+response.status);
 const body=await response.text(),canon=[...body.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.rel==="canonical");
 requireThat(canon.length===1&&new URL(canon[0].href).href===new URL(r.path,expectedCanonical).href,"wrong canonical");
 const noindex=/\bnoindex\b/i.test(robotsTag(response,body));
 if(mode==="--live")requireThat(noindex===!r.index,"unexpected indexability");
 else requireThat(noindex,"preview must remain noindex");
 return {status:response.status,noindex};
}));
await batch(redirectEntries.flatMap(([from,to])=>[from,from+"/",from+".html"].map(variant=>[variant,to])),([from,to])=>check("redirect "+from,async()=>{
 const response=await request(host+from+"?utm_source=migration-check");
 requireThat(response.status===301,"expected 301, got "+response.status);
 const location=new URL(response.headers.get("location")??"/",host);
 requireThat(location.origin===host&&location.pathname===to&&location.searchParams.get("utm_source")==="migration-check","wrong direct target or lost query: "+location.href);
 return {status:response.status,location:location.href};
}));
await check("robots and sitemap",async()=>{
 const r=await request(host+"/robots.txt"),s=await request(host+"/sitemap.xml");
 requireThat(r.status===200&&s.status===200,"robots/sitemap HTTP failure");
 const robots=await r.text(),xml=await s.text();
 requireThat(xml.includes("<sitemapindex")&&xml.includes(expectedCanonical+"/sitemap-"),"sitemap origin mismatch");
 requireThat(!xml.includes("<loc>https://next.aiwamediagroup.com/")||expectedCanonical===preview,"preview sitemap leak");
 requireThat(mode==="--live"?robots.includes("Sitemap: "+apex+"/sitemap.xml"):!robots.includes("Sitemap:"),"unexpected robots sitemap publication");
 const locs=body=>[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1]));
 const children=locs(xml),submitted=[];
 requireThat(children.length>=5&&new Set(children).size===children.length,"incomplete/duplicate sitemap index");
 for(const child of children){
  const u=new URL(child);requireThat(u.origin===expectedCanonical&&/^\/sitemap-[a-z]+\.xml$/.test(u.pathname),"unexpected child "+child);
  const response=await request(host+u.pathname);requireThat(response.status===200,"missing child "+u.pathname);
  const body=await response.text();requireThat(body.includes("<urlset"),"invalid child "+u.pathname);
  if(u.pathname!=="/sitemap-images.xml")submitted.push(...locs(body));
 }
 const expected=publishedRoutes.filter(r=>r.index).map(r=>new URL(r.path,expectedCanonical).href).sort();
 requireThat(JSON.stringify(submitted.sort())===JSON.stringify(expected),"live sitemap membership mismatch");
 return {status:200,children:children.length,pages:submitted.length};
});
if(mode==="--live"){
 await batch(["https://www.aiwamediagroup.com","https://next.aiwamediagroup.com"],alt=>check("alternate "+alt,async()=>{
  const r=await request(alt+"/services/development?utm_source=migration-check");
  requireThat(r.status===301||r.status===308,"expected permanent alternate-host redirect");
  requireThat(new URL(r.headers.get("location")??"/",alt).href===apex+"/services/development?utm_source=migration-check","wrong host normalization");
  return {status:r.status};
 }));
 await verifyArchive();
 // These paths need a separately verified continuity/retirement decision.
 // The CLI deliberately cannot authorize checkout, staff or payment migrations.
 report.manualGate="Owner-approved full legacy inventory, hold dispositions and operational smoke required; HTTP checks alone do not clear launch.";
}
persist();
console.log(JSON.stringify({mode,checks:report.checks.length,failures:report.errors.length,unresolvedPaths:migrationHoldPaths.length,manualGate:report.manualGate,report:output+"/preflight.json"},null,2));
if(report.errors.length)process.exitCode=1;
