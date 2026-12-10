const assert=require("node:assert/strict");
const {chromium,request}=require("playwright");
const fs=require("node:fs");
(async()=>{
 const base=process.env.AIWA_ORIGIN||"http://127.0.0.1:4173";
 const inventory=JSON.parse(fs.readFileSync("test-artifacts/seo/search-inventory.json","utf8"));
 const api=await request.newContext({baseURL:base});
 const browser=await chromium.launch({headless:true});
 try{
  const parser=await browser.newPage();
  for(const file of ["sitemap.xml",...inventory.files]){
   const r=await api.get("/"+file);assert.equal(r.status(),200,file);
   assert.match(r.headers()["content-type"],/xml/);
   const result=await parser.evaluate(xml=>{const doc=new DOMParser().parseFromString(xml,"application/xml");return {error:!!doc.querySelector("parsererror"),root:doc.documentElement.localName,ns:doc.documentElement.namespaceURI}},await r.text());
   assert.equal(result.error,false,file);assert.equal(result.ns,"http://www.sitemaps.org/schemas/sitemap/0.9");
   assert.equal(result.root,file==="sitemap.xml"?"sitemapindex":"urlset");
  }
  await parser.close();
  for(const path of ["/robots.txt","/llms.txt"]){const r=await api.get(path);assert.equal(r.status(),200);assert.match(r.headers()["content-type"],/text\/plain/);}
  const pdf=await api.get("/downloads/brochures/menuminute-user-guide.pdf");assert.equal(pdf.status(),200);assert.match(pdf.headers()["x-robots-tag"],/noindex/i);
  if(!inventory.policy.enabled)assert.match((await api.get("/")).headers()["x-robots-tag"],/noindex/i);
  for(const scheme of ["dark","light"]){for(const width of [320,390,768,1440]){
   const ctx=await browser.newContext({javaScriptEnabled:false,colorScheme:scheme,viewport:{width,height:900}});
   const page=await ctx.newPage();await page.goto(base+"/resources/sitemap");
   assert.equal(await page.locator("main").count(),1);
   assert.equal(await page.locator("main h1").count(),1);
   const links=await page.locator(".search-directory__groups a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
   assert.deepEqual([...links].sort(),inventory.entries.filter(e=>e.path!=="/resources/sitemap").map(e=>e.path).sort());
   const overflow=await page.evaluate(()=>({distance:document.documentElement.scrollWidth-innerWidth,offenders:[...document.querySelectorAll("body *")].filter(el=>{const rect=el.getBoundingClientRect(),style=getComputedStyle(el);return rect.right>innerWidth+2&&rect.width>0&&style.display!=="none"&&style.visibility!=="hidden"&&style.position!=="fixed";}).slice(0,12).map(el=>({tag:el.tagName,class:typeof el.className==="string"?el.className:"",right:Math.round(el.getBoundingClientRect().right)}))}));
    assert.ok(overflow.distance<=2,"directory overflow at "+width+": "+JSON.stringify(overflow));
   await page.screenshot({path:"test-artifacts/seo/directory-"+scheme+"-"+width+".png",fullPage:true});await ctx.close();
  }}
  // Legal pages: keyboard focus, semantic heading, readable content and reflow.
  for (const theme of ["dark","light"]) for (const width of [320,390,1440]) {
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce",colorScheme:theme});
   try {
    await ctx.addInitScript(t=>localStorage.setItem("theme",t),theme);
    const page=await ctx.newPage();
    for(const path of ["/legal/privacy","/legal/terms"]){
     await page.goto(base+path,{waitUntil:"domcontentloaded"});
     await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme);
     assert.equal(await page.locator("main h1").count(),1,path);
     const main=page.locator("main");
     assert.ok(await main.locator("h2").count()>=4,path);
     const link=main.locator(".aiwa-legal__back");
     await link.focus();
     assert.ok(await link.evaluate(el=>el.matches(":focus-visible") && getComputedStyle(el).outlineStyle!=="none"),path+" focus visible");
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+" overflow "+width);
     await page.screenshot({path:"test-artifacts/seo/legal-"+path.split("/").pop()+"-"+theme+"-"+width+".png",fullPage:true});
    }
   } finally {await ctx.close();}
  }
  // Bounded local lab sample; not field CWV, not a ranking claim.
  const samples=[];
  for(const path of ["/","/services/development","/portfolio/development","/work/mymo-express","/resources/sitemap"]){
   const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce",colorScheme:"light"});
   const page=await ctx.newPage();
   await page.addInitScript(()=>{
    window.__seoLab={lcp:null,cls:0,sessionValue:0,sessionStart:0,lastShift:0};
    const sample=window.__seoLab;
    try{new PerformanceObserver(list=>{for(const e of list.getEntries())sample.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});}catch{}
    try{new PerformanceObserver(list=>{for(const e of list.getEntries()){
     if(e.hadRecentInput)continue;
     if(e.startTime-sample.lastShift<1000&&e.startTime-sample.sessionStart<5000){sample.sessionValue+=e.value;}
     else{sample.sessionStart=e.startTime;sample.sessionValue=e.value;}
     sample.lastShift=e.startTime;sample.cls=Math.max(sample.cls,sample.sessionValue);
    }}).observe({type:"layout-shift",buffered:true});}catch{}
   });
   const r=await page.goto(base+path,{waitUntil:"load",timeout:45000});assert.equal(r.status(),200,path);
   await page.waitForTimeout(1800);
   const metrics=await page.evaluate(()=>{const nav=performance.getEntriesByType("navigation")[0];return {lcpMs:window.__seoLab?.lcp,cls:window.__seoLab?.cls,ttfbMs:nav?.responseStart,domContentLoadedMs:nav?.domContentLoadedEventEnd,transferBytes:performance.getEntriesByType("resource").filter(e=>new URL(e.name).origin===location.origin).reduce((n,e)=>n+e.transferSize,0)};});
   samples.push({path,...metrics});
   await ctx.close();
  }
  fs.writeFileSync("test-artifacts/seo/lab-performance.json",JSON.stringify({method:"Local Chromium, 390x844, reduced motion, bounded load observation; advisory, no INP/field CWV claim",samples},null,2)+"\n");
 }finally{await api.dispose();await browser.close();}
 console.log("SEO_HTTP_BROWSER_PASS");
})().catch(e=>{console.error(e);process.exitCode=1});
