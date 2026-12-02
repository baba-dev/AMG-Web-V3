/* Marketing Campaign Anatomy: static fallback (1), fly mode (2). Run one section with MARKETING_QA_ONLY=<n>. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/marketing-widget";
const only=process.env.MARKETING_QA_ONLY;
const skip=n=>only&&only!==String(n);
const labels=["DIGITAL MARKETING","ADVERTISING CAMPAIGNS","CLIENT SERVICING","BRAND IDENTITY","PRINT DESIGN"];
fs.mkdirSync(output,{recursive:true});

async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){
  await page.locator(".aiwa-theme-toggle").click();
  await page.waitForFunction(light=>document.documentElement.classList.contains("light")===light,scheme==="light");
 }
}
async function open(browser,{width,height,scheme="dark",reduced=false,path="/specialisms/marketing"}){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:reduced?"reduce":"no-preference",colorScheme:scheme});
 const page=await context.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const response=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:45000});
 assert.equal(response?.status(),200,path+": failed to load");
 await page.evaluate(()=>document.fonts.ready);
 await setTheme(page,scheme);
 return {context,page,errors};
}
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const waitMode=(page,mode)=>page.waitForFunction(m=>document.querySelector("#campaign-anatomy")?.dataset.widgetMode===m,mode,{timeout:15000});
const debug=(page,expr)=>page.evaluate(`window.__widgetDebug && window.__widgetDebug.${expr}`);
/** Scroll so the pinned stage reports progress p (0..1) using the trigger range the page exposes under ?widgetdebug. */
async function goProgress(page,p){
 const {start,end}=await page.evaluate(()=>window.__widgetDebug.stage());
 await page.evaluate(y=>window.scrollTo(0,y),start+(end-start)*p);
 await page.waitForTimeout(250);
}

(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: static fallback content and layout
  s1:{
   if(skip(1))break s1;
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    const section=page.locator("#campaign-anatomy");
    assert.equal(await section.count(),1,tag+": section present");
    assert.equal(await section.getAttribute("data-widget-mode"),"static",tag+": mode");
    await section.scrollIntoViewIfNeeded();
    const decoded=await section.locator(".campaign-anatomy__art img").evaluate(async img=>{try{await img.decode();return img.naturalWidth>0;}catch{return false;}});
    assert.ok(decoded,tag+": Casabella artwork decodes");
    assert.deepEqual(await section.locator("details summary [data-layer-label]").allTextContents(),labels,tag+": five layers");
    const figures=await section.locator(".campaign-anatomy__figure").allInnerTexts();
    assert.equal(figures.length,2,tag+": two figures");
    figures.forEach(f=>assert.match(f,/published case study/i,tag+": figure carries provenance"));
    assert.deepEqual(await section.locator(".campaign-anatomy__figure dd").allTextContents(),["105K","35K"],tag+": reported figures");
    assert.ok(await section.locator('a[href="/work/casabella-oman"]').count()>=1,tag+": case study link");
    // native exclusive accordion: opening one closes the other
    const items=section.locator("details");
    await items.nth(0).locator("summary").click();
    await items.nth(1).locator("summary").click();
    assert.equal(await items.nth(1).evaluate(d=>d.open),true,tag+": second opens");
    assert.equal(await items.nth(0).evaluate(d=>d.open),false,tag+": first closes");
    const heights=await section.locator("summary").evaluateAll(list=>list.map(x=>x.getBoundingClientRect().height));
    assert.ok(heights.every(h=>h>=44),tag+": touch targets "+heights);
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png"});
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
    assert.equal(await page.locator("#campaign-anatomy").getAttribute("data-widget-mode"),"static","reduced motion forces static");
    await context.close();
   }
  }
  // --- Section 2: fly mode pins, dissects and expands
  s2:{
   if(skip(2))break s2;
   for(const scheme of ["light","dark"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:"/specialisms/marketing?widgetdebug"});
    await waitMode(page,"fly");
    const section=page.locator("#campaign-anatomy");
    assert.equal(await section.locator("[data-widget-stage]").count(),1,tag+": one stage");
    assert.equal(await section.locator("details").count(),0,tag+": no static accordion in fly mode");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);
    const stage=section.locator("[data-widget-stage]");
    const expectAt=async(p,phase,layer)=>{
     await goProgress(page,p);
     assert.equal(await stage.getAttribute("data-phase"),phase,tag+": phase at "+p);
     if(layer!==undefined)assert.equal(await stage.getAttribute("data-active-layer"),String(layer),tag+": active layer at "+p);
    };
    await expectAt(0,"whole",-1);
    await expectAt(0.2,"dissect",-1);
    await expectAt(0.6,"expand",2);
    await expectAt(0.95,"reassemble",-1);
    await goProgress(page,0.6);
    assert.equal(await section.locator("[data-layer-index][data-active]").count(),2,tag+": active plane and panel");
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-expand.png"});
    await goProgress(page,0.2);
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-dissect.png"});
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:"/specialisms/marketing?widgetdebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.triggers()===1);
    await page.setViewportSize({width:600,height:900});
    await waitMode(page,"static");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===0);
    assert.equal(await debug(page,"lenis()"),false,"static mode keeps no Lenis");
    assert.equal(await page.locator("#campaign-anatomy details").count(),5,"static tree back after resize");
    await page.setViewportSize({width:1440,height:900});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===1);
    assert.equal(await page.locator("#campaign-anatomy details").count(),0);
    // exact gate: >=900 wide and >=700 tall
    await page.setViewportSize({width:1440,height:699});
    await waitMode(page,"static");
    await page.setViewportSize({width:900,height:700});
    await waitMode(page,"fly");
    await page.setViewportSize({width:899,height:700});
    await waitMode(page,"static");
    await context.close();
   }
  }
  console.log("MARKETING_WIDGET_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
