/* Branding "Identity Forge" QA. Run one section with BRANDING_QA_ONLY=<n>. Sections: 1 static tree, 2 hero shell, 3 hero engine, 4 editorial motion, 5 fallbacks, 6 theme, place and lifecycle. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const {PNG}=require("pngjs");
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
 const {open,overflow,waitMode,settle,canvasShot,diffPixels,frames}=helpers;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: static tree
  s1:{
   if(skip(1))break s1;
   {const html=require("fs").readFileSync(require("path").join(__dirname,"..","out","index.html"),"utf8");
    assert.ok(/href="\/specialisms\/branding"[^>]*>[\s\S]{0,400}?Brand &amp; Identity|Brand &amp; Identity[\s\S]{0,600}?href="\/specialisms\/branding"|href="\/specialisms\/branding"[\s\S]{0,600}?Brand &amp; Identity/.test(html),"mega-menu Brand & Identity entry links to Branding");}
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

  // --- Section 2: hero shell
  s2:{
   if(skip(2))break s2;
   const {context,page,errors}=await open(browser,{width:1366,height:768,path:path+"?stagedebug"});
   await waitMode(page,"fly");
   const hero=page.locator(".br-hero--fly");
   assert.equal(await hero.count(),1,"fly hero present");
   const height=await hero.evaluate(n=>n.getBoundingClientRect().height);
   assert.ok(Math.abs(height-(768*1.5-84))<=2,"fly hero is one and a half screens tall below the header: "+height);
   assert.equal(await page.locator("h1").count(),1,"a single h1");
   assert.equal(await page.locator("#branding .br-hero__headline").count(),1,"headline appears once");
   assert.equal(await page.locator("#branding .br-poster").count(),0,"no static poster in fly mode");
   await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
   assert.equal(await page.locator('[data-control-room] canvas[aria-hidden="true"], [data-control-room][aria-hidden="true"] canvas').count(),1,"canvas hidden from assistive technology");
   const y0=(await page.locator(".br-hero__text").boundingBox()).y;
   await page.evaluate(()=>scrollTo(0,300));await settle(page);
   const y1=(await page.locator(".br-hero__text").boundingBox()).y;
   assert.ok(Math.abs(y1-y0)<=2,"hero text stays in place while the mark spreads into the grid (sticky): "+y0+" -> "+y1);
   await page.evaluate(h=>scrollTo(0,h+120),height);await settle(page);
   const idea=await page.locator("#idea h2").boundingBox();
   assert.ok(idea.y>=0&&idea.y<768,"the idea section follows the hero: "+idea.y);
   assert.deepEqual(errors,[],"page errors");
   await context.close();
  }

  // --- Section 3: hero engine
  s3:{
   if(skip(3))break s3;
   const hideText=page=>page.addStyleTag({content:".br-hero__text{visibility:hidden!important}"});
   const travel=page=>page.evaluate(()=>{const h=document.querySelector(".br-hero--fly");return h.offsetHeight-(innerHeight-84);});
   const contrast=async(page,selector)=>{
    const handle=page.locator(selector);
    const rect=await handle.boundingBox();
    const textRgb=await handle.evaluate(el=>getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number));
    const style=await page.addStyleTag({content:".br-hero__text{visibility:hidden!important}"});
    const png=PNG.sync.read(await page.screenshot({clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}}));
    await style.evaluate(n=>n.remove());
    const lum=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
    const L=(r,g,b)=>.2126*lum(r)+.7152*lum(g)+.0722*lum(b);
    const textL=L(...textRgb),pix=[];
    for(let k=0;k<png.data.length;k+=4)pix.push(L(png.data[k],png.data[k+1],png.data[k+2]));
    pix.sort((a,b)=>a-b);
    const worst=textL>.5?pix[Math.floor(pix.length*.97)]:pix[Math.floor(pix.length*.03)];
    return (Math.max(textL,worst)+.05)/(Math.min(textL,worst)+.05);
   };
   for(const scheme of ["dark","light"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:path+"?stagedebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    await page.waitForTimeout(3600); // the intro takes about three seconds
    const a=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>a,tag+": render loop runs");
    for(const p of [0,1]){
     await page.evaluate(y=>scrollTo(0,y),Math.round(p*await travel(page)));await settle(page);await page.waitForTimeout(1500);
     for(const selector of [".br-hero__headline em",".br-hero__lead"]){
      const ratio=await contrast(page,selector);
      assert.ok(ratio>=4.5,tag+": "+selector+" contrast "+ratio.toFixed(2)+" at p="+p);
     }
    }
    await page.evaluate(()=>scrollTo(0,0));await settle(page);await page.waitForTimeout(1500);
    await hideText(page);
    const mark=await canvasShot(page);
    assert.ok(mark.deviant>400,tag+": the mark is drawn (non-blank): "+mark.deviant);
    await page.screenshot({path:output+"/hero-"+scheme+"-mark.png"});
    await page.evaluate(async()=>{scrollTo(0,document.querySelector(".br-hero--fly").offsetHeight-(innerHeight-84));});await settle(page);await page.waitForTimeout(1500);
    const grid=await canvasShot(page);
    assert.ok(diffPixels(mark,grid)>800,tag+": the grid differs from the mark: "+diffPixels(mark,grid));
    await page.screenshot({path:output+"/hero-"+scheme+"-grid.png"});
    const dbg=await page.evaluate(()=>({dc:window.__stageDebug.drawCallsMeasured(),match:window.__stageDebug.declaredCountsMatch(),errs:window.__stageDebug.glErrors(),canvases:window.__stageDebug.canvases()}));
    assert.ok(dbg.dc>=1&&dbg.dc<=8,tag+": draw calls "+dbg.dc);
    assert.ok(dbg.match,tag+": declared counts match");
    assert.equal(dbg.errs,0,tag+": GL errors");
    assert.equal(dbg.canvases,1,tag+": one canvas");
    // offscreen: the loop stops once the hero has scrolled away, and resumes on return
    await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await settle(page);await page.waitForTimeout(600);
    const off=await frames(page);await page.waitForTimeout(600);
    assert.equal(await frames(page),off,tag+": offscreen render loop stops");
    await page.evaluate(()=>scrollTo(0,0));await settle(page);await page.waitForTimeout(500);
    const back=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>back,tag+": render loop resumes");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   {
    // hidden tab
    const {context,page}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    await page.evaluate(()=>{Object.defineProperty(document,"hidden",{get:()=>true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));});
    await page.waitForTimeout(500);
    const a=await frames(page);await page.waitForTimeout(600);
    assert.equal(await frames(page),a,"hidden tab: render loop stops");
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});
    await page.waitForTimeout(500);
    const b=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>b,"visible again: render loop resumes");
    await context.close();
   }
   {
    // crossing the 900x700 gate repeatedly leaks nothing and keeps the reader's place
    const {context,page}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);
    const before=(await page.locator("#casabella").boundingBox()).y;
    for(let i=0;i<4;i++){
     await page.setViewportSize({width:600,height:900});await waitMode(page,"static");
     await page.waitForFunction(()=>window.__stageDebug.canvases()===0,null,{timeout:8000});
     await page.setViewportSize({width:1440,height:900});await waitMode(page,"fly");
     await page.waitForFunction(()=>window.__stageDebug.canvases()===1,null,{timeout:15000});
    }
    await settle(page);
    const after=(await page.locator("#casabella").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=200,"reader's place kept across mode changes: "+before+" -> "+after);
    const live=await page.evaluate(()=>window.__stageDebug.created()-window.__stageDebug.disposed());
    assert.ok(live<=1,"no leaked GL contexts after repeated crossings: "+live);
    await context.close();
   }
  }

  // --- Section 4: editorial motion and media
  s4:{
   if(skip(4))break s4;
   const loops=page=>page.evaluate(()=>document.getAnimations().filter(a=>/^br-(pulse|draw|slide)$/.test(a.animationName||"")&&a.playState==="running").length);
   const opacity=(page,selector)=>page.locator(selector).evaluateAll(nodes=>nodes.map(n=>Number(getComputedStyle(n).opacity)));
   {
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?widgetdebug&stagedebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug&&window.__widgetDebug.triggers()>0,null,{timeout:15000});
    // reveals start hidden and end at rest
    const before=await opacity(page,"#process [data-reveal]");
    assert.ok(before.every(v=>v<1),"process steps wait below the fold: "+before.join(","));
    await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);await page.waitForTimeout(1800);
    assert.ok((await opacity(page,"#casabella [data-reveal]")).every(v=>v===1),"casabella has revealed");
    await page.evaluate(()=>document.querySelector("#process").scrollIntoView());await settle(page);await page.waitForTimeout(2200);
    assert.ok((await opacity(page,"#process [data-reveal]")).every(v=>v===1),"process has revealed");
    // looping motion graphics and the pause control
    assert.ok(await loops(page)>0,"loops run when motion is allowed");
    const toggle=page.locator(".br-motion");
    assert.equal(await toggle.getAttribute("aria-pressed"),"false");
    await toggle.focus();await page.keyboard.press("Enter");
    assert.equal(await toggle.getAttribute("aria-pressed"),"true","Enter pauses");
    assert.equal(await page.locator("#process-loops").getAttribute("data-motion"),"paused");
    assert.equal(await loops(page),0,"paused: no loops run");
    await page.keyboard.press("Space");
    assert.equal(await toggle.getAttribute("aria-pressed"),"false","Space resumes");
    assert.ok(await loops(page)>0,"resumed: loops run");
    // deliverables: keyboard and pointer highlight the matching row
    const first=page.locator("#casabella .br-case__item").first();
    await first.scrollIntoViewIfNeeded();await first.focus();
    await page.keyboard.press("Enter");
    assert.ok(await page.locator('#casabella [data-deliverable="logo"][data-active]').count()===1,"Enter highlights the row");
    assert.equal(await first.getAttribute("aria-pressed"),"true");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#casabella [data-deliverable][data-active]").count(),0,"pressing again clears it");
    assert.equal(await page.locator("#casabella [data-marker]").count(),0,"no markers are drawn on the archive artwork");
    await first.hover();await first.click();await page.mouse.move(5,5);
    assert.equal(await first.getAttribute("aria-pressed"),"true","a click stays pressed after the pointer leaves");
    await first.click();
    for(let i=0;i<4;i++)await page.keyboard.press("Tab");
    assert.match(await page.evaluate(()=>document.activeElement.textContent.trim()),/READ THE CASE STUDY/i,"Tab order: four deliverables, then the case-study link");
    const second=page.locator("#mymo .br-case__item").nth(1);
    await second.scrollIntoViewIfNeeded();await second.hover();
    assert.equal(await page.locator('#mymo [data-spoke="1"][data-active]').count(),1,"hover lights the matching channel spoke");
    assert.equal(await overflow(page)<=0,true,"no horizontal overflow in fly mode");
    // leaving fly mode removes every trigger and restores the resting state
    await page.setViewportSize({width:600,height:900});await waitMode(page,"static");await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>window.__widgetDebug.triggers()),0,"no ScrollTrigger left behind");
    assert.ok((await opacity(page,"[data-reveal]")).every(v=>v===1),"static: everything at rest");
    assert.deepEqual(errors,[],"page errors");
    await context.close();
   }
   {
    // reduced motion: nothing loops and every section is fully visible
    const {context,page}=await open(browser,{width:390,height:844,reduced:true});
    assert.equal(await loops(page),0,"reduced motion: no loops");
    assert.ok((await opacity(page,"[data-reveal]")).every(v=>v===1),"reduced motion: everything visible");
    assert.equal(await page.locator(".br-motion").isVisible(),false,"reduced motion: no pause control needed");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:900,height:700});
    await waitMode(page,"fly");
    assert.ok(await overflow(page)<=0,"900x700 overflow");
    await context.close();
   }
  }

  // --- Section 5: fallbacks (no WebGL, lost context, failed scene chunk)
  s5:{
   if(skip(5))break s5;
   const fallbackChecks=async(page,errors,tag)=>{
    await page.waitForFunction(()=>document.querySelector("#branding")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    assert.equal(await page.locator("#branding .br-poster").count(),1,tag+": poster shown");
    assert.equal(await page.locator("#branding canvas").count(),0,tag+": no canvas");
    assert.match(await page.locator("#branding .br-hero__headline").innerText(),/IDENTITY\s*WITH INTENT\./i,tag+": hero copy intact");
    for(const id of ["idea","casabella","mymo","process"])assert.equal(await page.locator("#"+id).count(),1,tag+": #"+id);
    assert.equal(await page.locator("#branding li[data-deliverable]").count(),8,tag+": all deliverables");
    assert.ok(await overflow(page)<=0,tag+": overflow");
    assert.deepEqual(errors,[],tag+": page errors");
   };
   {
    // WebGL unavailable: the page never enters fly mode
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /webgl/.test(type)?null:get.call(this,type,...rest);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#branding").getAttribute("data-widget-mode"),"static","no WebGL: static mode");
    await fallbackChecks(page,errors,"no WebGL");
    await context.close();
   }
   {
    // context lost in fly mode: static hero, same place on the page
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    await page.waitForTimeout(1500);
    await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);
    const before=(await page.locator("#casabella").boundingBox()).y;
    await page.evaluate(()=>{const c=document.querySelector("[data-control-room] canvas");const gl=c.getContext("webgl2")||c.getContext("webgl");gl.getExtension("WEBGL_lose_context").loseContext();});
    await fallbackChecks(page,errors,"context lost");
    await page.waitForTimeout(600);
    const after=(await page.locator("#casabella").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=40,"context lost: reader's place kept ("+before+" -> "+after+")");
    await context.close();
   }
   {
    // the scene chunk fails to load (stale deploy, offline)
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.route("**/_next/static/chunks/**",async route=>{
     const response=await route.fetch();const body=await response.text();
     if(body.includes("webglcontextlost"))return route.abort();
     return route.fulfill({response,body});
    });
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    await fallbackChecks(page,errors,"chunk failure");
    await context.close();
   }
  }

  // --- Section 6: theme, place and lifecycle
  s6:{
   if(skip(6))break s6;
   const ready=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});};
   {
    // theme toggle mid-scroll recolours the scene without recreating it
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme:"dark",path:path+"?stagedebug"});
    await ready(page);await page.waitForTimeout(3300);
    await page.addStyleTag({content:".br-hero__text{visibility:hidden!important}"});
    await page.evaluate(()=>scrollTo(0,120));await settle(page);await page.waitForTimeout(600);
    const created=await page.evaluate(()=>window.__stageDebug.created());
    const dark=await canvasShot(page);
    await helpers.setTheme(page,"light");await page.waitForTimeout(900);
    const light=await canvasShot(page);
    assert.equal(await page.evaluate(()=>window.__stageDebug.created()),created,"theme change keeps the same scene");
    assert.ok(light.deviant>300,"light theme: scene drawn ("+light.deviant+")");
    assert.ok(helpers.meanLum(light)>helpers.meanLum(dark)+60,"light theme paints on paper, not on black");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // hash link and reload keep the reader's place
    const {context,page}=await open(browser,{width:1440,height:900,path:path+"#casabella"});
    await waitMode(page,"fly");await page.waitForTimeout(2500);
    const hashTop=(await page.locator("#casabella").boundingBox()).y;
    assert.ok(hashTop>=-10&&hashTop<=130,"#casabella lands at the top: "+hashTop);
    await page.evaluate(()=>document.querySelector("#mymo").scrollIntoView());await settle(page);await page.waitForTimeout(600);
    const before=(await page.locator("#mymo").boundingBox()).y;
    await page.reload({waitUntil:"domcontentloaded"});await waitMode(page,"fly");await page.waitForTimeout(3000);await settle(page);
    const after=(await page.locator("#mymo").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=140,"reload keeps the place ("+before+" -> "+after+")");
    await context.close();
   }
   {
    // reduced motion toggled live, and rotation
    const {context,page}=await open(browser,{width:1366,height:768,path:path+"?stagedebug"});
    await ready(page);
    await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);
    const before=(await page.locator("#casabella").boundingBox()).y;
    await page.emulateMedia({reducedMotion:"reduce"});await waitMode(page,"static");
    assert.equal(await page.locator("#branding canvas").count(),0,"reduced motion switched on: scene removed");
    assert.equal(await page.locator("#branding .br-poster").count(),1);
    await page.emulateMedia({reducedMotion:"no-preference"});await ready(page);
    await page.setViewportSize({width:768,height:1366});await waitMode(page,"static");
    await page.setViewportSize({width:1366,height:768});await ready(page);await settle(page);
    const after=(await page.locator("#casabella").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=160,"rotation and live motion changes keep the place ("+before+" -> "+after+")");
    await context.close();
   }
   {
    // client navigation away and back leaks no GL contexts
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await ready(page);
    for(let i=0;i<3;i++){
     await page.locator('.spec-detail__pager a[href="/specialisms/events"]').scrollIntoViewIfNeeded();
     await page.locator('.spec-detail__pager a[href="/specialisms/events"]').click();
     await page.waitForURL(u=>u.pathname.replace(/\/$/,"")==="/specialisms/events",{timeout:15000});
     await page.waitForTimeout(800);
     await page.goBack();
     await ready(page);
    }
    const live=await page.evaluate(()=>window.__stageDebug.created()-window.__stageDebug.disposed());
    assert.ok(live<=1,"no leaked contexts after client navigation: "+live);
    assert.deepEqual(errors,[]);
    await context.close();
   }
  }
  console.log("BRANDING_QA_PASS"+(only?" (section "+only+")":""));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
