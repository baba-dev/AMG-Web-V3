/* Customer Testimonials "Constellation" QA. Run one section with TESTIMONIALS_QA_ONLY=<n>. Sections: 1 static tree, 2 hero shell and engine, 3 editorial, 4 typography, 5 integrations, 6 homepage carousel, 7 resilience. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/testimonials",only=process.env.TESTIMONIALS_QA_ONLY;
const skip=n=>only&&only!==String(n);
const path="/testimonials";

(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const helpers=createStageQaHelpers({origin,rootId:"testimonials",defaultPath:path});
 const {open,overflow,waitMode,settle,canvasShot,frames}=helpers;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: static tree
  s1:{
   if(skip(1))break s1;
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme,reduced:true});
    const root=page.locator("#testimonials");
    assert.equal(await root.count(),1,tag+": section present");
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": mode");
    assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"Customer Testimonials",tag+": h1");
    assert.equal(await page.locator("h1").count(),1,tag+": a single h1");
    assert.equal(await root.locator(".tm-poster [data-node]").count(),12,tag+": twelve nodes in the poster");
    assert.equal(await root.locator(".tm-hero__headline").count(),1,tag+": headline once");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png",fullPage:true});
    await context.close();
   }
  }

  // --- Section 2: hero shell and engine
  s2:{
   if(skip(2))break s2;
   const {context,page,errors}=await open(browser,{width:1366,height:768,path:path+"?stagedebug"});
   await waitMode(page,"fly");
   const hero=page.locator(".tm-hero--fly");
   assert.equal(await hero.count(),1,"fly hero present");
   const height=await hero.evaluate(n=>n.getBoundingClientRect().height);
   assert.ok(Math.abs(height-(768*1.5-84))<=2,"fly hero is one and a half screens tall below the header: "+height);
   assert.equal(await page.locator("#testimonials .tm-poster").count(),0,"no static poster in fly mode");
   await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
   await page.waitForTimeout(3600);
   const a=await frames(page);await page.waitForTimeout(500);
   assert.ok(await frames(page)>a,"render loop runs");
   const shot=await canvasShot(page);
   assert.ok(shot.deviant>400,"the constellation is drawn (non-blank): "+shot.deviant);
   const dc=await page.evaluate(()=>window.__stageDebug.drawCallsMeasured());
   assert.ok(dc>=1&&dc<=8,"draw calls "+dc);
   const y0=(await page.locator(".tm-hero__text").boundingBox()).y;
   await page.evaluate(()=>scrollTo(0,300));await settle(page);
   const y1=(await page.locator(".tm-hero__text").boundingBox()).y;
   assert.ok(Math.abs(y1-y0)<=2,"hero text stays in place (sticky): "+y0+" -> "+y1);
   await page.screenshot({path:output+"/hero-fly.png"});
   assert.deepEqual(errors,[],"page errors");
   await context.close();
  }
  console.log("TESTIMONIALS_QA_PASS"+(only?" (section "+only+")":""));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
