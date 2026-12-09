/* Campaigns portfolio QA. Run one section with CAMPAIGNS_QA_ONLY=<n>.
 * Sections: 1 static tree, 2 hero scene, 3 reel, 4 panel art and themes, 5 layout and resilience. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const only=process.env.CAMPAIGNS_QA_ONLY;
const skip=n=>only&&only!==String(n);
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const route="/portfolio/campaigns";
const ids=["marketing","digital-advertising","brand-identity","events"];

(async()=>{
 // --- Section 1: static tree (no browser needed)
 if(!skip(1)){
  const html=fs.readFileSync(path.join(__dirname,"..","out","portfolio","campaigns.html"),"utf8");
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,"exactly one h1");
  const found=[...html.matchAll(/data-program="([a-z-]+)"/g)].map(m=>m[1]);
  assert.deepEqual(found,ids,"four programs in order");
  assert.equal((html.match(/data-lead="true"/g)||[]).length,1,"only Marketing leads");
  for(const id of ids)assert.ok(html.includes(`/media/campaigns-portfolio/placeholder-${id}.svg`),id+" placeholder image");
  const main=html.slice(html.indexOf("<main"),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact\/book"/g)||[]).length,3,"booking CTA in hero, Marketing panel and finale only");
  const marketing=main.slice(main.indexOf('data-program="marketing"'),main.indexOf('data-program="digital-advertising"'));
  assert.ok(marketing.includes('href="/contact/book"'),"Marketing panel carries a booking CTA");
  for(const href of ["/services/marketing","/services/branding","/services/events","/work","/work/case-studies"])assert.ok(main.includes(`href="${href}"`),href+" link");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
  const directory=fs.readFileSync(path.join(__dirname,"..","out","portfolio.html"),"utf8");
  assert.ok(directory.includes('href="/portfolio/campaigns"'),"/portfolio lists the campaigns portfolio");
  console.log("campaigns-portfolio-qa: section 1 ok");
 }
 if(only==="1")return;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
 try{
  const open=async(opts={},query="?crdebug",viewport={width:1440,height:900})=>{
   const context=await browser.newContext({viewport,...opts});
   const page=await context.newPage();
   const errors=[];
   page.on("pageerror",e=>errors.push(String(e)));
   page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
   await page.goto(origin+route+query,{waitUntil:"networkidle"});
   return {context,page,errors};
  };
  const frames=page=>page.evaluate(()=>window.__crDebug?window.__crDebug.frames():-1);
  // --- Section 2: hero scene
  if(!skip(2)){
   {
    const {context,page,errors}=await open();
    await page.waitForSelector("[data-cr-canvas-host] canvas",{timeout:8000});
    assert.equal(await page.evaluate(()=>window.__crDebug.canvases()),1,"one canvas");
    assert.equal(await page.locator("#campaigns-portfolio").getAttribute("data-scene"),"live");
    assert.equal(await page.locator("[data-cr-canvas-host] canvas").getAttribute("aria-hidden"),"true");
    await page.waitForTimeout(600);
    const a=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>a,"frames advance while the hero is visible");
    // non-blank: draw the canvas into a 2d canvas and look for painted pixels
    const painted=await page.evaluate(async()=>{
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const c=document.querySelector("[data-cr-canvas-host] canvas");const t=document.createElement("canvas");t.width=c.width;t.height=c.height;
     const x=t.getContext("2d");x.drawImage(c,0,0);const d=x.getImageData(0,0,t.width,t.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n;
    });
    assert.ok(painted>200,"hero canvas is not blank ("+painted+" painted pixels)");
    assert.equal(await page.evaluate(()=>window.__crDebug.glErrors()),0,"no GL errors");
    // offscreen: scroll past the cinema; the loop must stop
    await page.evaluate(()=>{document.querySelector(".cr-finale").style.minHeight="220vh";window.scrollTo(0,document.documentElement.scrollHeight);});await page.waitForTimeout(700);
    const stageBottom=await page.evaluate(()=>document.querySelector("[data-cr-canvas-host]").getBoundingClientRect().bottom);
    assert.ok(stageBottom<=0,"stage has left the viewport at the end of the page ("+stageBottom+")");
    const b=await frames(page);await page.waitForTimeout(600);
    assert.equal(await frames(page),b,"render loop is idle while the scene is offscreen");
    await page.evaluate(()=>{document.querySelector(".cr-finale").style.minHeight="";window.scrollTo(0,0);});await page.waitForTimeout(600);
    const c=await frames(page);await page.waitForTimeout(400);
    assert.ok(await frames(page)>c,"render loop resumes when the hero returns");
    // client-side navigation away and back leaves exactly one canvas
    await page.locator('.cr-hero__top a[href="/portfolio"]').click();await page.waitForURL("**/portfolio");
    await page.goBack();await page.waitForURL("**/portfolio/campaigns*");await page.waitForSelector("[data-cr-canvas-host] canvas");
    assert.equal(await page.evaluate(()=>document.querySelectorAll("[data-cr-canvas-host] canvas").length),1,"one canvas after navigating away and back");
    assert.deepEqual(errors,[],"no console errors");
    await context.close();
   }
   {
    // Fallbacks: forced poster, and reduced motion, never mount a canvas and keep the page whole.
    for(const [label,opts,query] of [["forced poster",{},"?crforce=poster"],["reduced motion",{reducedMotion:"reduce"},""]]){
     const {context,page,errors}=await open(opts,query);await page.waitForTimeout(500);
     assert.equal(await page.locator("[data-cr-canvas-host] canvas").count(),0,label+": no canvas");
     assert.equal(await page.locator("#campaigns-portfolio").getAttribute("data-scene"),"poster",label);
     assert.ok(await page.locator(".cr-poster-art").isVisible(),label+": poster visible");
     assert.equal(await page.locator('.cr-hero a[href="/contact/book"]').count(),1,label+": hero CTA still there");
     assert.deepEqual(errors,[],label+": no console errors");
     await context.close();
    }
    // No WebGL at all: poster, no errors.
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    await context.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...r){return /webgl/.test(t)?null:g.call(this,t,...r);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
    await page.goto(origin+route,{waitUntil:"networkidle"});await page.waitForTimeout(500);
    assert.equal(await page.locator("[data-cr-canvas-host] canvas").count(),0,"no WebGL: no canvas left behind");
    assert.equal(await page.locator("#campaigns-portfolio").getAttribute("data-scene"),"poster","no WebGL: poster state");
    assert.deepEqual(errors,[],"no WebGL: no page errors");
    await context.close();
   }
   console.log("campaigns-portfolio-qa: section 2 ok");
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
