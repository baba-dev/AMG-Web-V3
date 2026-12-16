/* Film & Motion hero ("Reel"): fly stage per theme, static tree, fallbacks. Run: node scripts/film-hero-qa.cjs */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/film-hero";
const rootId="film-hero";
const path="/services/film-motion";
const labels=["STORYBOARD","PRODUCTION","MOTION GRAPHICS","FINAL CUT"];
const hooks=["Plan every shot.","Light the scene.","Time every movement.","Cut for every screen."];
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
   assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"Film & Motion",tag+": h1");
   assert.equal(await page.locator(".fm-intro h1").count(),0,tag+": old intro heading demoted");
   for(const shot of ["Medium","Close","Wide"]){await page.getByRole("radio",{name:shot,exact:true}).check();assert.equal(await page.locator(".fm-notes p:visible").count(),1,tag+": framing study "+shot);}
   assert.equal(await page.locator("#"+rootId+" .spec-kicker").first().textContent(),"FILM & MOTION / MUSCAT",tag+": slate kicker");
   const stage=page.locator("#"+rootId+"-stage");
   const go=async p=>{await page.evaluate(q=>{const r=window.__widgetDebug.stage();scrollTo(0,r.start+(r.end-r.start)*q);},p);await page.waitForTimeout(500);};
   for(const [i,hook] of hooks.entries()){
    await go(0.12+(i+0.5)*0.195);
    assert.equal(await stage.getAttribute("data-active-layer"),String(i),tag+": stage "+i);
    assert.equal((await page.locator(".ps-overlay[data-active] .ps-overlay__hook").textContent()).trim(),hook,tag+": overlay copy "+i);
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
  console.log("FILM_HERO_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
