/* Marketing Campaign Anatomy: static fallback (section 1). Run one section with MARKETING_QA_ONLY=<n>. */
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
  console.log("MARKETING_WIDGET_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
