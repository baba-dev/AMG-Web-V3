/** Read-only production reconciliation. Run from the repository root on pinned Node. */
import { register } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
register("./ts-extless-loader.mjs", import.meta.url);
const { publishedRoutes } = await import("../src/lib/public-routes.ts");
const { retiredRoutes, reservedRoutes } = await import("../src/lib/routes.ts");

const production = "https://aiwamediagroup.com";
const immutable = process.env.AIWA_IMMUTABLE_ORIGIN || "https://b7666d1e.amg-web-v3.pages.dev";
if (!/^https:\/\/[a-f0-9]{8}\.amg-web-v3\.pages\.dev$/.test(immutable)) throw new Error("Expected immutable Aiwa Pages deployment origin");
const output = resolve("test-artifacts/production-reconciliation");
mkdirSync(output, {recursive:true});
const issues = [];
const digest = s => createHash("sha256").update(s).digest("hex");
const headers = ["cache-control","cf-cache-status","age","etag","last-modified","vary","content-type","x-robots-tag","cf-ray"];
const files = html => [...new Set([...html.matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)].map(m => m[1]))].sort();
const canon = html => html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] ?? html.match(/<link\b[^>]*href="([^"]+)"[^>]*rel="canonical"/i)?.[1] ?? null;
// Cloudflare email obfuscation uses a randomized XOR key. Decode only the
// recognized public email markup, retaining the actual address in the semantic
// comparison. Never persist the decoded HTML; store hashes and counts only.
function decodeEmail(hex) {
  if (!/^(?:[a-f0-9]{2}){2,}$/i.test(hex)) return null;
  const bytes=Buffer.from(hex,"hex"),key=bytes[0];
  return Buffer.from(bytes.subarray(1).map(byte=>byte^key)).toString("utf8");
}
const semantic = html => html
  .replace(/href="\/cdn-cgi\/l\/email-protection#([a-f0-9]+)"/gi,(whole,hex)=>{
    const address=decodeEmail(hex);return address ? 'href="mailto:'+address+'"' : whole;
  })
  .replace(/<span\b(?=[^>]*\bclass="__cf_email__")(?=[^>]*\bdata-cfemail="([a-f0-9]+)")[^>]*>[\s\S]*?<\/span>/gi,(whole,hex)=>decodeEmail(hex)??whole)
  .replace(/<a\b[^>]*href="\/cdn-cgi\/l\/email-protection"[^>]*data-cfemail="([a-f0-9]+)"[^>]*>[\s\S]*?<\/a>/gi,(whole,hex)=>decodeEmail(hex)??whole)
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"")
  .replace(/\snonce=(?:"[^"]*"|'[^']*')/gi,"")
  .replace(/\sdata-cf-beacon=(?:"[^"]*"|'[^']*')/gi,"")
  .replace(/>\s+</g,"><").trim();
const noindex = html => /<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html) || /<meta\b[^>]*content="[^"]*noindex[^"]*"[^>]*name="robots"/i.test(html);
async function probe(origin, path, options = {}) {
  try {
    const response = await fetch(origin + path, {redirect:"manual", signal:AbortSignal.timeout(15000), headers:options.headers});
    const type = response.headers.get("content-type") ?? "";
    const html = type.includes("text/html") && response.status === 200 ? await response.text() : "";
    if (!html) await response.body?.cancel();
    // Never retain raw HTML, cookies, auth URLs or personal data.
    const location = response.headers.get("location");
    let destination = null;
    if (location) {
      const url = new URL(location, origin);
      destination = url.origin + url.pathname;
    }
    return {origin,path,status:response.status,location:destination,headers:Object.fromEntries(headers.map(k=>[k,response.headers.get(k)])),
      emailObfuscationMarkers:(html.match(/data-cfemail=/g)||[]).length, htmlHash:html?digest(html):null, semanticHash:html?digest(semantic(html)):null, assetHash:html?digest(JSON.stringify(files(html))):null,assetCount:files(html).length,
      canonical:canon(html),noindex:noindex(html),hasFooter:html.includes("aiwa-footer"),hasHeader:html.includes("aiwa-inner-header")||html.includes("aiwa-header")};
  } catch(error) { return {origin,path,error:String(error.message)}; }
}
async function pool(items, fn, width=4) {
  const rows = new Array(items.length); let next=0;
  await Promise.all(Array.from({length:width},async()=>{while(next<items.length){const i=next++;rows[i]=await fn(items[i]);}}));
  return rows;
}
const redirects=readFileSync("public/_redirects","utf8").split(/\r?\n/).map(s=>s.trim()).filter(s=>s && !s.startsWith("#")).map(s=>{
  const [path,target,code]=s.split(/\s+/);return {path,target,code:Number(code)};
});
const expected = [
  ...publishedRoutes.map(r=>({...r,kind:r.path==="/ops/email"?"protected":"page"})),
  ...redirects.map(r=>({...r,kind:"redirect"})),
  ...retiredRoutes.map(path=>({path,kind:"retired"})),
  ...reservedRoutes.map(path=>({path,kind:"reserved"})),
  {path:"/f0-nonexistent-route-acceptance",kind:"not-found"},
  ...["/robots.txt","/sitemap.xml","/llms.txt"].map(path=>({path,kind:"discovery"}))
];
if (new Set(expected.map(r=>r.path)).size !== expected.length) throw new Error("Duplicate route inventory entries");
const routes=await pool(expected,async expected=>{
  const row=await probe(production,expected.path);
  let pass=false;
  if(expected.kind==="page") pass=row.status===200 && row.assetCount>0 && (expected.index? !row.noindex && !/noindex/i.test(row.headers?.["x-robots-tag"]??""):row.noindex||/noindex/i.test(row.headers?.["x-robots-tag"]??""));
  else if(expected.kind==="protected") pass=[401,403].includes(row.status)||([302,303,307,308].includes(row.status)&&!!row.location&&new URL(row.location).origin!==production);
  else if(expected.kind==="redirect") pass=row.status===expected.code && row.location===new URL(expected.target,production).href;
  else if(expected.kind==="discovery") pass=row.status===200 && !row.headers?.["content-type"]?.includes("text/html");
  else pass=row.status===404;
  if(!pass) issues.push({kind:"route",path:expected.path,status:row.status,error:row.error,expected:expected.kind});
  return {expected,...row,pass};
});
writeFileSync(resolve(output,"route-inventory.json"),JSON.stringify(routes,null,2)+"\n");

const sample=["/","/about","/work","/portfolio","/portfolio/campaigns","/services","/services/development","/shop","/contact","/legal/privacy"];
const comparisons=await pool(sample,async path=>{
  const [normal, revalidated, deployed, alternate]=await Promise.all([
    probe(production,path),probe(production,path,{headers:{"Cache-Control":"no-cache"}}),probe(immutable,path),probe("https://next.aiwamediagroup.com",path)
  ]);
  const sameAssets=normal.status===200&&deployed.status===200&&normal.assetCount>0&&normal.assetHash===deployed.assetHash;
  const sameHtml=normal.htmlHash!==null&&normal.htmlHash===deployed.htmlHash;
  const stable=normal.htmlHash!==null&&normal.htmlHash===revalidated.htmlHash;
  const semanticStable=normal.status===200&&revalidated.status===200&&normal.semanticHash!==null&&normal.semanticHash===revalidated.semanticHash&&normal.assetHash===revalidated.assetHash&&normal.canonical===revalidated.canonical;
  const semanticDeployment=normal.semanticHash!==null&&normal.semanticHash===deployed.semanticHash&&normal.canonical===deployed.canonical;
  const alternateRedirect=alternate.status===301&&alternate.location===production+path;
  if(!sameAssets||!semanticStable||!semanticDeployment||!alternateRedirect) issues.push({kind:"version-or-response-drift",path,sameAssets,stable,semanticStable,semanticDeployment,alternateRedirect});
  return {path,normal,revalidated,deployed,alternate,sameAssets,sameHtml,stable,semanticStable,semanticDeployment,alternateRedirect};
},2);
writeFileSync(resolve(output,"cache-and-html.json"),JSON.stringify(comparisons,null,2)+"\n");

const { chromium } = await import("playwright");
const browser=await chromium.launch();
const visual=[];
try {
  // No submissions, orders, logins or other mutations. Block all non-read requests.
  for(const theme of ["light","dark"]) for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
    const context=await browser.newContext({viewport,colorScheme:theme,reducedMotion:"reduce",serviceWorkers:"block"});
    await context.addInitScript(t=>localStorage.setItem("theme",t),theme);
    await context.route("**/*",route=>["GET","HEAD"].includes(route.request().method())?route.continue():route.abort());
    let reference=null;
    for(const path of sample){
      const page=await context.newPage();
      const errors=[];page.on("pageerror",e=>errors.push(e.message.slice(0,300)));
      try {
        const response=await page.goto(production+path,{waitUntil:"domcontentloaded",timeout:25000});
        if(response?.status()!==200) throw new Error("Unexpected navigation status "+response?.status());
        await page.locator(".aiwa-footer").waitFor({state:"attached",timeout:12000});
        await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme,{timeout:12000});
        await page.evaluate(()=>document.fonts.ready);
        const shell=await page.evaluate(()=>{
          const h=document.querySelector(".aiwa-header,.aiwa-inner-header");
          const footer=document.querySelector(".aiwa-footer");
          const links=el=>el?[...el.querySelectorAll("a")].map(a=>[a.textContent.trim().replace(/\s+/g," "),a.getAttribute("href")]):[];
          return {header:links(h),footer:links(footer),shop:!!h?.querySelector('a[href="/shop"]'),
            overflow:document.documentElement.scrollWidth>innerWidth+2};
        });
        const name=(path==="/"?"home":path.slice(1).replaceAll("/","-"))+"-"+theme+"-"+viewport.width;
        await page.screenshot({path:resolve(output,name+"-top.png"),animations:"disabled",timeout:15000});
        await page.locator(".aiwa-footer").scrollIntoViewIfNeeded();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        if(path==="/") await page.waitForFunction(()=>{const hero=document.querySelector(".aiwa-hero__center");return !!hero&&Number(getComputedStyle(hero).opacity)<0.02;},{},{timeout:8000});
        await page.screenshot({path:resolve(output,name+"-footer.png"),animations:"disabled",timeout:15000});
        if(reference===null) reference=shell;
        const footerMatch=JSON.stringify(reference.footer)===JSON.stringify(shell.footer);
        const pass=footerMatch&&shell.shop&&!shell.overflow&&!errors.length;
        if(!pass) issues.push({kind:"visual-shell",path,theme,width:viewport.width,footerMatch,shop:shell.shop,overflow:shell.overflow,errors});
        visual.push({path,theme,viewport,shell,footerMatch,pass,errors,images:[name+"-top.png",name+"-footer.png"]});
      } catch(error) {
        issues.push({kind:"browser",path,theme,width:viewport.width,error:String(error.message)});
        visual.push({path,theme,viewport,pass:false,error:String(error.message)});
      } finally {await page.close();}
    }
    await context.close();
  }
} finally {await browser.close();}
writeFileSync(resolve(output,"visual-baseline.json"),JSON.stringify(visual,null,2)+"\n");
const summary={observedAt:new Date().toISOString(),registryCommit:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),production,immutable,routeCount:routes.length,routePassed:routes.filter(r=>r.pass).length,visualCount:visual.length,visualPassed:visual.filter(r=>r.pass).length,issues};
writeFileSync(resolve(output,"summary.json"),JSON.stringify(summary,null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
if(issues.length)process.exitCode=1;
