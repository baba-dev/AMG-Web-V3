/* Office hero ("Arrival") and office details: fly stage per theme, static tree, fallbacks. Run: node scripts/office-hero-qa.cjs */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/office-hero";
const rootId="office-hero";
const path="/contact/office";
const labels=["THE COAST","THE STREET","A TIME","SAY HELLO"];
const hooks=["Start at the sea.","Follow the grid.","Pick a time.","Or reach us first."];
fs.mkdirSync(output,{recursive:true});
const {open,overflow,waitMode}=createStageQaHelpers({origin,rootId,defaultPath:path});
const details=async(page,tag)=>{
 assert.equal(await page.locator("h1").count(),1,tag+": exactly one h1");
 assert.equal((await page.locator("h1").textContent()).trim(),"Visit our office",tag+": h1 text");
 assert.equal(await page.locator("#contact-office-title").evaluate(n=>n.tagName),"H2",tag+": details heading is h2");
 assert.equal(await page.locator(".contact-office address").count(),1,tag+": address present");
 assert.match(await page.locator(".contact-office address").textContent(),/3711 Way/,tag+": address text");
 assert.ok(await page.locator('.contact-office a[href="/contact/book"]').count()>=1,tag+": booking link");
 assert.ok(await page.locator('.contact-office a[href^="tel:"]').count()>=1,tag+": phone link");
 assert.equal(await page.locator(".contact-office iframe").count(),1,tag+": map embed");
};

(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  for(const scheme of ["light","dark"]){
   const tag="1440 "+scheme;
   const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:path+"?widgetdebug&stagedebug"});
   await waitMode(page,"fly");
   await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1&&window.__stageDebug?.canvases()===1,null,{timeout:20000});
   await details(page,tag);
   assert.equal(await page.locator("#"+rootId+" .spec-kicker").first().textContent(),"AIWA / MUSCAT, OMAN",tag+": slate kicker");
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
    assert.equal(await root.locator("canvas").count(),0,tag+": no canvas below the fly gate");
    await details(page,tag);
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png",fullPage:true});
    await context.close();
   }
  }
  {
   const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
   assert.equal(await page.locator("#"+rootId).getAttribute("data-widget-mode"),"static","reduced motion settles to the static layout");
   assert.equal(await page.locator("#"+rootId+" canvas").count(),0,"reduced motion mounts no canvas");
   await context.close();
  }
  {
   const {context,page}=await open(browser,{width:1440,height:900});
   const text=(await page.locator("main").textContent()).toLowerCase();
   for(const banned of ["opening hours","open daily","parking","landmark","we will meet you"])assert.ok(!text.includes(banned),"no unconfirmed facts: "+banned);
   await context.close();
  }
  console.log("OFFICE_HERO_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
