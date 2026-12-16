/* App Development hero ("Handset"): fly stage per theme, static tree, fallbacks. Run: node scripts/app-hero-qa.cjs */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/app-hero";
const rootId="app-hero";
const path="/services/app-development";
const labels=["MAP THE TASK","PROTOTYPE EARLY","BUILD AND CONNECT","EVERY DEVICE"];
const hooks=["Start with the task.","See it working early.","Joined to your business.","On every device."];
fs.mkdirSync(output,{recursive:true});
const {open,overflow,waitMode}=createStageQaHelpers({origin,rootId,defaultPath:path});

(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  for(const scheme of ["light","dark"]){
   const tag="1440 "+scheme;
   const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:path+"?widgetdebug&stagedebug"});
   await waitMode(page,"fly");
   await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1&&window.__stageDebug?.canvases()===1,null,{timeout:20000});
   assert.equal(await page.locator("#specialism-heading").count(),1,tag+": one h1");
   assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"App Development",tag+": h1");
   assert.equal(await page.locator(".creatives-hero-ink").count(),0,tag+": Arabic calligraphy backdrop removed");
   assert.equal(await page.locator(".spec-detail__art").count(),0,tag+": old hero art removed");
   const offerIds=['AMG-SW-026', 'AMG-SW-007', 'AMG-SW-023', 'AMG-SW-003'], offerSlugs=['software-architecture-consulting', 'mvp-development', 'third-party-api-integration', 'cross-platform-app-development'];
   const offers=page.locator("#"+rootId+" .ps-offer");
   assert.equal(await offers.count(),4,tag+": one shop link per stage");
   for(const [i,id] of offerIds.entries()){
    assert.equal(await offers.nth(i).getAttribute("data-shop-id"),id,tag+": shop item "+id);
    assert.equal(await offers.nth(i).getAttribute("href"),"/shop/"+offerSlugs[i],tag+": shop href "+id);
   }
   assert.equal(await page.locator("#app-hero").evaluate(n=>getComputedStyle(n).getPropertyValue("--spec-accent").trim().toLowerCase()),"#27c98b",tag+": hero uses its own accent");
   assert.equal(await page.locator("#"+rootId+" .spec-kicker").first().textContent(),"APP DEVELOPMENT / MUSCAT",tag+": slate kicker");
   const stage=page.locator("#"+rootId+"-stage");
   const go=async p=>{await page.evaluate(q=>{const r=window.__widgetDebug.stage();scrollTo(0,r.start+(r.end-r.start)*q);},p);await page.waitForTimeout(500);};
   for(const [i,hook] of hooks.entries()){
    await go(0.12+(i+0.5)*0.195);
    assert.equal(await stage.getAttribute("data-active-layer"),String(i),tag+": stage "+i);
    assert.equal((await page.locator(".ps-overlay[data-active] .ps-overlay__hook").textContent()).trim(),hook,tag+": overlay copy "+i);
    assert.equal(await offers.nth(i).isVisible(),true,tag+": active stage shows its shop link "+i);
    assert.equal(await offers.nth((i+1)%4).isVisible(),false,tag+": inactive stage hides its shop link");
   }
   assert.deepEqual(await page.locator(".ps-rail [data-pillar-label]").allTextContents(),labels,tag+": rail labels in order");
   assert.equal(await page.evaluate(()=>window.__stageDebug.glErrors()),0,tag+": no GL errors");
   assert.ok(await page.evaluate(()=>window.__stageDebug.frames())>10,tag+": renders frames");
   assert.equal(await page.evaluate(()=>window.__stageDebug.drawCalls()),1,tag+": one draw call");
   assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
   assert.deepEqual(errors,[],tag+": page errors");
   await go(0);
   await page.screenshot({path:output+"/hero-"+scheme+".png"});
   await context.close();
  }
  for(const [width,height] of [[390,844],[320,700]]){
   for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    const root=page.locator("#"+rootId);
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": static");
    assert.equal(await root.locator(".ps-poster").count(),1,tag+": poster");
    assert.deepEqual(await root.locator(".ps-pillar-row__hook").allTextContents(),hooks,tag+": all stages in the static tree");
    assert.equal(await root.locator(".ps-pillar-row .ps-offer").count(),4,tag+": shop link in every static row");
    assert.equal(await root.locator(".ps-pillar-row .ps-offer").first().isVisible(),true,tag+": static shop link visible");
    assert.equal(await root.locator(".ps-concept").count(),0,tag+": no concept declaration in the hero");
    assert.equal(await root.locator("canvas").count(),0,tag+": no canvas below the fly gate");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png"});
    await context.close();
   }
  }
  {
   const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
   assert.equal(await page.locator("#"+rootId).getAttribute("data-widget-mode"),"static","reduced motion settles to the static layout");
   assert.equal(await page.locator("#"+rootId+" canvas").count(),0,"reduced motion mounts no canvas");
   await context.close();
  }
  console.log("APP_HERO_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
