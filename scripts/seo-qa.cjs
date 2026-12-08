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
   const links=await page.locator(".search-directory__groups a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
   assert.deepEqual([...links].sort(),inventory.entries.filter(e=>e.path!=="/resources/sitemap").map(e=>e.path).sort());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"directory overflow at "+width);
   await page.screenshot({path:"test-artifacts/seo/directory-"+scheme+"-"+width+".png",fullPage:true});await ctx.close();
  }}
 }finally{await api.dispose();await browser.close();}
 console.log("SEO_HTTP_BROWSER_PASS");
})().catch(e=>{console.error(e);process.exitCode=1});
