/* IT Support Control Room: static tree (1). Run one section with IT_QA_ONLY=<n>. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/it-support";
const only=process.env.IT_QA_ONLY;
const skip=n=>only&&only!==String(n);
const labels=["CLOUD & HOSTING","BUSINESS EMAIL","APPLICATION CARE","SYSTEMS REVIEW","CONNECTED MONITORING"];
const hooks=["Built on solid ground.","Your name. Your inbox.","Always up to date.","Look before we leap.","One screen. Every site."];
const lines=["Hosting, deployment and ongoing operations.","Business mailboxes and dedicated environments, set up and migrated.","Updates, troubleshooting and improvements, scope agreed up front.","We assess what you have before recommending changes.","Central monitoring of sensors, power and video."];
fs.mkdirSync(output,{recursive:true});

async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){
  await page.locator(".aiwa-theme-toggle").click();
  await page.waitForFunction(light=>document.documentElement.classList.contains("light")===light,scheme==="light");
 }
}
async function open(browser,{width,height,scheme="dark",reduced=false,path="/specialisms/it-support"}){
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
const waitMode=(page,mode)=>page.waitForFunction(m=>document.querySelector("#it-support")?.dataset.widgetMode===m,mode,{timeout:15000});
const debug=(page,expr)=>page.evaluate(`window.__widgetDebug && window.__widgetDebug.${expr}`);
/** Wait until smooth scrolling has come to rest. */
async function settle(page){
 let last=-1;
 for(let i=0;i<40;i++){const y=await page.evaluate(()=>scrollY);if(y===last)return;last=y;await page.waitForTimeout(150);}
}
/** Scroll so the pinned stage reports progress p (0..1) using the trigger range the page exposes under ?widgetdebug. */
async function goProgress(page,p){
 const {start,end}=await page.evaluate(()=>window.__widgetDebug.stage());
 await page.evaluate(y=>window.scrollTo(0,y),start+(end-start)*p);
 await page.waitForTimeout(250);
}

(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: static tree
  s1:{
   if(skip(1))break s1;
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    const root=page.locator("#it-support");
    assert.equal(await root.count(),1,tag+": section present");
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": mode");
    assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"IT Support",tag+": h1");
    const poster=root.locator(".it-poster");
    assert.equal(await poster.count(),1,tag+": poster");
    assert.ok((await poster.getAttribute("aria-label")||"").length>5,tag+": poster has an accessible name");
    assert.deepEqual(await root.locator(".it-pillar-row [data-pillar-label]").allTextContents(),labels,tag+": five pillars in order");
    assert.deepEqual(await root.locator(".it-pillar-row__hook").allTextContents(),hooks,tag+": hooks");
    assert.deepEqual(await root.locator(".it-pillar-row__line").allTextContents(),lines,tag+": lines");
    assert.equal(await root.locator(".it-pillar-row svg").count(),5,tag+": one motif per pillar");
    const finale=root.locator(".it-finale");
    assert.match(await finale.textContent(),/Terms agreed for each engagement\./);
    assert.match(await finale.textContent(),/Conceptual illustration, not client deployment media\./);
    assert.equal(await finale.locator('a[href="/contact#enquiries"]').count(),1,tag+": contact link");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await root.scrollIntoViewIfNeeded();
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png"});
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
    assert.equal(await page.locator("#it-support").getAttribute("data-widget-mode"),"static","reduced motion forces static");
    await context.close();
   }
  }
  console.log("IT_SUPPORT_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
