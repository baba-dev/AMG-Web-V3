import assert from "node:assert/strict";
import { existsSync,readFileSync,readdirSync,mkdirSync,writeFileSync } from "node:fs";
import { join } from "node:path";
import { register } from "node:module";
register("./ts-extless-loader.mjs",import.meta.url);
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {retiredRoutes,reservedRoutes}=await import("../src/lib/routes.ts");
const {siteUrl,siteOrigin}=await import("../src/lib/seo.ts");
const filesFor=p=>p==="/"?["out/index.html"]:["out"+p+".html","out"+p+"/index.html"];
const routes=new Set(publishedRoutes.map(r=>r.path));
const aliases=new Set(redirectEntries.map(([from])=>from));
const errors=[];
const graph=new Map();
const fragmentReferences=[];
const check=(v,msg)=>{if(!v)errors.push(msg)};
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]]));
for(const {path,index} of publishedRoutes){
 const files=filesFor(path).filter(existsSync);
 check(files.length===1,path+": expected exactly one HTML output");
 if(!files.length)continue;
 const html=readFileSync(files[0],"utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
 const edges=new Set();graph.set(path,edges);
 const tags=[...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>attrs(m[0]));
 const canon=tags.filter(a=>a.rel==="canonical");
 check(canon.length===1&&(canon[0].href===siteUrl(path)||(path==="/"&&canon[0].href===siteOrigin)),path+": canonical mismatch "+JSON.stringify(canon));
 const og=tags.filter(a=>a.property==="og:url");
 check(og.length===1&&(og[0].content===siteUrl(path)||(path==="/"&&og[0].content===siteOrigin)),path+": og:url mismatch");
 check(/<title>[^<]+<\/title>/.test(html),path+": missing title");
 check(tags.some(a=>a.name==="description"&&a.content?.trim()),path+": missing description");
 check(tags.some(a=>a.name==="robots"&&/\bnoindex\b/i.test(a.content||""))===!index,path+": indexing policy mismatch");
 for(const m of html.matchAll(/<a\b[^>]*>/gi)){
  const href=attrs(m[0]).href;
  if(!href||href==="#"||href.startsWith("mailto:")||href.startsWith("tel:"))continue;
  let u;try{u=new URL(href.replaceAll("&amp;","&"),siteUrl(path))}catch{errors.push(path+": malformed href "+href);continue;}
  if(u.origin!==siteOrigin)continue;
  const p=u.pathname.replace(/\/+$/,"")||"/";
  if(routes.has(p)){edges.add(p);if(u.hash)fragmentReferences.push({from:path,to:p,hash:u.hash});}
  check(!aliases.has(p)&&!retiredRoutes.includes(p)&&!reservedRoutes.includes(p),path+": obsolete href "+href);
  check(routes.has(p)||existsSync("out"+p)||filesFor(p).some(existsSync),path+": missing href "+href);
 }
}
for(const p of [...aliases,...retiredRoutes,...reservedRoutes])check(!filesFor(p).some(existsSync),p+": unexpected exported page");
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(join(dir,d.name)):[join(dir,d.name)])}
for(const file of walk("out").filter(f=>f.endsWith(".html")&&!f.startsWith("out/_next/"))){
 const p="/"+file.slice(4).replace(/(?:\/index)?\.html$/,"");
 if(["/index","/404","/_not-found","/_not-found/index"].includes(p))continue;
 check(routes.has(p),file+": unregistered exported page");
}
check(readFileSync("out/_redirects","utf8")===readFileSync("public/_redirects","utf8"),"redirect output differs from source");
const reachable=new Set(["/"]),queue=["/"];
while(queue.length){for(const p of graph.get(queue.shift())??[]){if(!reachable.has(p)){reachable.add(p);queue.push(p);}}}
const unreachable=publishedRoutes.filter(r=>!reachable.has(r.path)).map(r=>({path:r.path,index:r.index}));
for(const r of unreachable.filter(r=>r.index))check(false,r.path+": orphaned indexable page");
const requiredFragments=fragmentReferences.filter(r=>r.hash==="#saas-products");
for(const r of requiredFragments){
 const file=filesFor(r.to).find(existsSync);
 check(!!file&&/\bid="saas-products"/.test(readFileSync(file,"utf8")),r.from+": offering destination missing its target");
}
mkdirSync("test-artifacts/seo",{recursive:true});
writeFileSync("test-artifacts/seo/navigation-graph.json",JSON.stringify({routes:publishedRoutes.length,reachable:reachable.size,unreachable,fragmentReferences,edges:[...graph].map(([from,to])=>({from,to:[...to].sort()})),errors},null,2)+"\n");
assert.equal(errors.length,0,errors.join("\n"));
console.log("IA static export verified:",publishedRoutes.length,"pages");
