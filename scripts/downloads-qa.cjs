/* Downloadables page QA: four documents, working PDF links, no overflow, both themes from 320px, keyboard focus. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  for(const [width,height] of [[320,700],[390,844],[820,1000],[1440,900]]) for(const scheme of ["light","dark"]){
   const tag=width+" "+scheme;
   const context=await browser.newContext({viewport:{width,height},colorScheme:scheme});
   const page=await context.newPage();const errors=[];
   page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(origin+"/resources/downloads",{waitUntil:"load"});
   if(scheme==="light")await page.evaluate(()=>{try{localStorage.setItem("aiwa-theme","light")}catch{}});
   assert.equal(await page.locator("h1").count(),1,tag+": one h1");
   assert.equal((await page.locator("h1").innerText()).replace(/\s+/g," ").trim(),"TAKE IT WITH YOU.",tag+": h1");
   assert.equal(await page.locator(".dl-item").count(),4,tag+": four documents");
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,tag+": no horizontal overflow");
   for(const item of await page.locator(".dl-item").all()){
    const dl=item.locator("a[download]");
    assert.equal(await dl.count(),1,tag+": one download link per document");
    const box=await dl.boundingBox();assert.ok(box.height>=44,tag+": touch-friendly download button");
    const name=await dl.innerText();assert.match(name,/DOWNLOAD PDF/,tag+": button label");
   }
   assert.deepEqual(errors,[],tag+": no page errors");
   if(width===1440&&scheme==="dark"){
    const hrefs=await page.locator(".dl-item a[download]").evaluateAll(a=>a.map(x=>x.getAttribute("href")));
    for(const href of hrefs){
     const r=await page.request.get(origin+href);
     assert.equal(r.status(),200,href+" serves");
     assert.equal((await r.body()).subarray(0,5).toString(),"%PDF-",href+" is a PDF");
    }
    await page.locator(".dl-item a[download]").first().focus();
    const outline=await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle);
    assert.notEqual(outline,"none","visible focus on the download button");
    for(const img of await page.locator(".dl-item__cover img").all()){await img.scrollIntoViewIfNeeded();}
    await page.waitForTimeout(300);
    assert.ok(await page.locator(".dl-item__cover img").evaluateAll(a=>a.every(i=>i.complete&&i.naturalWidth>0)),"covers load");
    // Owner removed the direct footer link; the Resources hub remains discoverable.
    assert.equal(await page.locator('.aiwa-footer a[href="/resources/downloads"]').count(),0,"no direct footer link to Downloadables");
    assert.equal(await page.locator('.aiwa-footer a[href="/resources"]').count(),1,"footer retains the Resources hub");
    await page.goto(origin+"/resources",{waitUntil:"load"});
    assert.ok(await page.locator('main a[href="/resources/downloads"]').count()>0,"Resources hub links to Downloadables");
   }
   await context.close();
  }
  console.log("DOWNLOADS_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
