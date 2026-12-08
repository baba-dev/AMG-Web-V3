/* Branding "Identity Forge" QA. Run one section with BRANDING_QA_ONLY=<n>. Sections: 1 static tree, 2 hero shell, 3 hero engine, 4 editorial motion, 5 fallbacks, 6 theme, place and lifecycle. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/branding",only=process.env.BRANDING_QA_ONLY;
const skip=n=>only&&only!==String(n);
const path="/specialisms/branding";
const bannedText=/ticket|award|guarantee|\brevenue\b|\brebrand/i;
const deliverables={casabella:["Logo design","Brand identity","Theme design","Business cards"],mymo:["Brand guidelines","Digital marketing","Advertising management","Signage and print"]};

(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const helpers=createStageQaHelpers({origin,rootId:"branding",defaultPath:path});
 const {open,overflow}=helpers;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: static tree
  s1:{
   if(skip(1))break s1;
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme,reduced:true});
    const root=page.locator("#branding");
    assert.equal(await root.count(),1,tag+": section present");
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": mode");
    assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"Branding",tag+": h1");
    assert.equal((await page.locator("h1").count()),1,tag+": a single h1");
    assert.match(await root.locator(".br-hero__headline").innerText(),/IDENTITY\s*WITH INTENT\./i,tag+": hero headline");
    assert.ok((await root.locator(".br-poster").getAttribute("aria-label")||"").length>10,tag+": poster has an accessible name");
    for(const id of ["idea","casabella","mymo","process"]){
     const section=root.locator("#"+id);
     assert.equal(await section.count(),1,tag+": #"+id);
     assert.ok(await section.locator("h2").count()>=1,tag+": #"+id+" has a heading");
    }
    for(const id of ["casabella","mymo"]){
     const section=root.locator("#"+id);
     assert.deepEqual(await section.locator("li[data-deliverable] strong").allTextContents(),deliverables[id],tag+": "+id+" deliverables");
     const img=section.locator("img");
     await img.scrollIntoViewIfNeeded();
     await page.waitForFunction(i=>i.complete&&i.naturalWidth>0,await img.elementHandle());
     assert.ok((await img.getAttribute("alt")||"").length>10,tag+": "+id+" alt");
     assert.equal(await img.getAttribute("width"),"1080");assert.equal(await img.getAttribute("height"),"1080");
     assert.match(await section.locator("figcaption").innerText(),/former website/i,tag+": "+id+" provenance caption");
    }
    assert.equal(await root.locator("#process li").count(),3,tag+": three steps");
    assert.equal(await root.locator("[data-system] li").count(),5,tag+": five identity parts");
    const finale=root.locator(".br-finale");
    assert.match(await finale.textContent(),/Scope agreed for each identity\./);
    assert.match(await finale.textContent(),/Conceptual illustration and archive artwork, not new client deliverables\./);
    assert.equal(await finale.locator('a[href="/contact#enquiries"]').count(),1,tag+": contact link");
    assert.ok(!bannedText.test(await page.locator("main").innerText()),tag+": banned term");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png",fullPage:true});
    await context.close();
   }
   const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
   assert.equal(await page.locator("#branding").getAttribute("data-widget-mode"),"static","reduced motion forces static");
   const pager=await page.locator(".spec-detail__pager a").evaluateAll(a=>a.map(x=>x.getAttribute("href")));
   assert.deepEqual(pager,["/specialisms/events","/specialisms/global"],"pager neighbours");
   await context.close();
  }
  console.log("BRANDING_QA_PASS"+(only?" (section "+only+")":""));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
