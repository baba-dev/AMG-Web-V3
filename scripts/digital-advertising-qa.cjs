/* Digital Advertising "Reach, aimed." pinned-stage QA. Run one section with DIGITAL_ADVERTISING_QA_ONLY=<n>. Sections: 1 static tree, 2 hero shell, 3 hero engine, 4 editorial motion, 5 fallbacks, 6 theme and lifecycle. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const {PNG}=require("pngjs");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/digital-advertising",only=process.env.DIGITAL_ADVERTISING_QA_ONLY;
const skip=n=>only&&only!==String(n);
const path="/services/digital-advertising";
const bannedText=/meta\b|google|facebook|instagram|tiktok|snapchat|linkedin|youtube|whatsapp|award|guarantee|\broas\b|\brevenue\b/i;
const deliverables=["Digital marketing","Advertising management","Brand guidelines","Digital marketing","Advertising campaigns","Client servicing"];

(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const helpers=createStageQaHelpers({origin,rootId:"digital-advertising",defaultPath:path});
 const {open,overflow,waitMode,settle,canvasShot,diffPixels,frames,goProgress,backdropContrast,meanLum}=helpers;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 const flyReady=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1&&window.__widgetDebug?.stage,null,{timeout:15000});await page.waitForTimeout(1500);};
 const toProgress=async(page,p)=>{await goProgress(page,p);await page.waitForTimeout(1400);};
 const centre=i=>0.12+(i+0.5)*0.78/4;
 try{
  // --- Section 1: static tree
  s1:{
   if(skip(1))break s1;
   const html=fs.readFileSync(require("path").join(__dirname,"..","out","services","digital-advertising.html"),"utf8");
   assert.ok(html.includes('rel="canonical" href="https://next.aiwamediagroup.com/services/digital-advertising"')||/rel="canonical" href="[^"]+\/services\/digital-advertising"/.test(html),"canonical");
   assert.ok(html.includes("Digital advertising")&&html.includes("Advertising campaign management"),"JSON-LD serviceType");
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme,reduced:true});
    const root=page.locator("#digital-advertising");
    assert.equal(await root.count(),1,tag+": section present");
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": static mode");
    assert.equal(await page.locator("h1").count(),1,tag+": one h1");
    assert.match(await page.locator(".ps-hero__headline").first().innerText(),/REACH,\s*AIMED\./i,tag+": hero copy");
    assert.deepEqual(await root.locator(".ps-pillar-row [data-pillar-label]").allTextContents(),["AIM FIRST","MADE TO FIT","RIGHT PLACE","KEEP LEARNING"],tag+": four stages in order");
    assert.equal(await root.locator(".ps-pillar-row svg").count(),4,tag+": one motif per stage");
    for(const id of ["idea","scope","process","mymo","casabella"])assert.equal(await page.locator("#"+id).count(),1,tag+": #"+id);
    assert.equal(await page.locator(".da-aim__node").count(),4,tag+": aim nodes");
    assert.equal(await page.locator("details.da-scope__item").count(),3,tag+": scope items");
    assert.equal(await page.locator(".da-process__step").count(),3,tag+": process steps");
    const names=await page.locator("li[data-deliverable] strong").allInnerTexts();
    assert.deepEqual(names,deliverables,tag+": documented deliverables only");
    assert.equal(await page.locator("#digital-advertising canvas").count(),0,tag+": no canvas");
    assert.equal(await page.locator(".ps-poster").count(),1,tag+": poster");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    const text=await root.innerText();
    assert.ok(!bannedText.test(text),tag+": banned wording: "+(text.match(bannedText)||[])[0]);
    assert.match(await page.locator(".ps-finale a").getAttribute("href"),/^\/contact#enquiries$/,tag+": single CTA");
    for(const href of ["/work/mymo-express","/work/casabella-oman"])assert.equal(await page.locator('#digital-advertising a[href="'+href+'"]').count(),1,tag+": "+href);
    assert.equal(await page.locator('.spec-detail__pager a[href="/services/events"]').count(),1,tag+": pager back to Events");
    assert.equal(await page.locator('.spec-detail__pager a[href="/services/creative-production"]').count(),1,tag+": pager on to Creatives");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png"});
    await context.close();
   }
   // Links in: Marketing page and the Campaigns menu both reach the new page.
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:"/services/marketing"});
    assert.ok(await page.locator('a[href="/services/digital-advertising"]').count()>=1,"Marketing links to Digital Advertising");
    await context.close();
    const home=await open(browser,{width:1440,height:900,path:"/"});
    assert.ok(await home.page.locator('a[href="/services/digital-advertising"]').count()>=1,"menu links to Digital Advertising from the homepage");
    await home.context.close();
    const reel=await open(browser,{width:1440,height:900,path:"/portfolio/campaigns"});
    assert.ok(await reel.page.locator('main a[href="/services/digital-advertising"]').count()>=1,"campaigns reel links to Digital Advertising");
    await reel.context.close();
    const dir=await open(browser,{width:1440,height:900,path:"/services"});
    assert.equal(await dir.page.locator("[data-specialism-card]").count(),7,"directory lists seven");
    await dir.context.close();
   }
  }

  // --- Section 2: pinned stage shell
  s2:{
   if(skip(2))break s2;
   const url=path+"?widgetdebug&stagedebug";
   const hooks=["Start with who it's for.","One message, many formats.","Where they pay attention.","Every response sharpens the next."];
   for(const scheme of ["dark","light"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:url});
    await flyReady(page);
    const root=page.locator("#digital-advertising"),stage=root.locator("[data-widget-stage]");
    assert.equal(await stage.count(),1,tag+": one pinned stage");
    assert.equal(await root.locator(".ps-pillar-row").count(),0,tag+": no static rows in fly mode");
    assert.equal(await page.locator("h1").count(),1,tag+": one h1");
    await goProgress(page,0);
    assert.equal(await stage.getAttribute("data-phase"),"whole",tag+": starts whole");
    for(let i=0;i<4;i++){
     await goProgress(page,centre(i));
     assert.equal(await stage.getAttribute("data-active-layer"),String(i),tag+": layer at stage "+i);
     await page.waitForFunction(n=>{const v=[...document.querySelectorAll(".ps-overlay")].filter(el=>Number(getComputedStyle(el).opacity)>0.9);return v.length===1&&v[0].dataset.layerIndex===String(n);},i,{timeout:6000});
     assert.equal((await root.locator(".ps-overlay[data-active] .ps-overlay__hook").textContent()).trim(),hooks[i],tag+": hook "+i);
     const ratio=await backdropContrast(page,".ps-overlay[data-active] .ps-overlay__hook");
     assert.ok(ratio>=3,tag+": hook "+i+" contrast "+ratio.toFixed(2));
    }
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-stage4.png"});
    await goProgress(page,0.97);
    assert.equal(await stage.getAttribute("data-phase"),"reassemble",tag+": reassembles into the finale");
    const chips=root.locator("button[data-layer-jump]");
    assert.equal(await chips.count(),4,tag+": four rail buttons");
    await chips.nth(2).focus();await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.querySelector("[data-widget-stage]").dataset.activeLayer==="2",null,{timeout:8000});
    assert.ok(await overflow(page)<=0,tag+": overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   for(const [w,h] of [[1366,768],[1024,768],[900,700]]){
    const {context,page}=await open(browser,{width:w,height:h,path:url});
    await flyReady(page);
    const r=await page.locator(".ps-hero--stage .ps-hero__headline").boundingBox();
    assert.ok(r.x>=0&&r.x+r.width<=w,w+": headline inside the viewport");
    assert.ok(await overflow(page)<=0,w+": overflow");
    await context.close();
   }
  }

  // --- Section 3: hero engine
  s3:{
   if(skip(3))break s3;
   for(const scheme of ["dark","light"]){
    const tag=scheme;
    const {context,page}=await open(browser,{width:1440,height:900,scheme,path:path+"?widgetdebug&stagedebug"});
    await flyReady(page);
    await page.addStyleTag({content:".ps-overlay,.ps-hero--stage,.ps-rail,.ps-closing{visibility:hidden!important}"});
    const dbg=await page.evaluate(()=>({draw:window.__stageDebug.drawCalls(),canvases:window.__stageDebug.canvases(),errs:window.__stageDebug.glErrors(),declared:window.__stageDebug.declaredCountsMatch()}));
    assert.ok(dbg.draw>0&&dbg.draw<=4,tag+": draw calls within budget ("+dbg.draw+")");
    assert.equal(dbg.canvases,1,tag+": one canvas");
    assert.equal(dbg.errs,0,tag+": no GL errors");
    const start=await canvasShot(page);
    assert.ok(start.deviant>150,tag+": scene is not blank ("+start.deviant+")");
    await toProgress(page,1);
    const end=await canvasShot(page);
    assert.ok(end.deviant>150,tag+": resting frames are drawn ("+end.deviant+")");
    assert.ok(diffPixels(start,end)>1500,tag+": scrolling changes the scene");
    fs.writeFileSync(output+"/engine-"+scheme+".png",await page.screenshot());
    // Paused offscreen: scroll the hero away and the frame counter stops.
    await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);await page.waitForTimeout(400);
    const a=await frames(page);await page.waitForTimeout(700);
    assert.equal(await frames(page),a,tag+": paused offscreen");
    // Paused in a hidden tab, resumes when visible again.
    await page.evaluate(()=>window.scrollTo(0,0));await settle(page);await page.waitForTimeout(500);
    await page.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"));});
    await page.waitForTimeout(300);const h1=await frames(page);await page.waitForTimeout(600);
    assert.equal(await frames(page),h1,tag+": paused in a hidden tab");
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});
    await page.waitForTimeout(600);
    assert.ok(await frames(page)>h1,tag+": resumes when visible");
    await context.close();
   }
  }

  // --- Section 4: editorial motion
  s4:{
   if(skip(4))break s4;
   const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?widgetdebug&stagedebug"});
   await flyReady(page);
   // Reveals reach their resting state.
   await page.evaluate(()=>document.querySelector("#process").scrollIntoView());await settle(page);await page.waitForTimeout(1600);
   for(const sel of [".da-process__step",".da-scope__list"]){
    const o=await page.locator(sel).first().evaluate(el=>Number(getComputedStyle(el).opacity));
    assert.ok(o>=0.99,sel+" revealed (opacity "+o+")");
   }
   // Pause control stops the loops and says so.
   const btn=page.locator(".da-motion");
   assert.equal(await btn.getAttribute("aria-pressed"),"false");
   const running=await page.locator(".da-loop--3 .da-loop__bar--1").evaluate(el=>getComputedStyle(el).animationPlayState);
   assert.equal(running,"running","loops run by default");
   await btn.click();
   assert.equal(await btn.getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#process-loops").getAttribute("data-motion"),"paused");
   assert.equal(await page.locator(".da-loop--3 .da-loop__bar--1").evaluate(el=>getComputedStyle(el).animationPlayState),"paused","loops pause");
   await btn.click();
   // Native disclosures work from the keyboard.
   await page.evaluate(()=>document.querySelector("#scope").scrollIntoView());await settle(page);
   const second=page.locator("details.da-scope__item").nth(1);
   await second.locator("summary").focus();await page.keyboard.press("Enter");
   assert.equal(await second.evaluate(el=>el.open),true,"Enter opens a scope item");
   // Deliverables toggle with the keyboard and highlight their row.
   await page.evaluate(()=>document.querySelector("#mymo").scrollIntoView());await settle(page);
   const item=page.locator('#mymo li[data-deliverable="advertising"] button');
   await item.focus();await page.keyboard.press("Enter");
   assert.equal(await item.getAttribute("aria-pressed"),"true");
   assert.ok(await page.locator('#mymo li[data-deliverable="advertising"]').evaluate(el=>el.hasAttribute("data-active")),"row highlighted");
   assert.equal(await page.locator("#mymo .da-case__meter span[data-active]").count(),1,"meter bar highlighted");
   // A reload mid-page returns to the same section.
   await page.evaluate(()=>document.querySelector("#casabella").scrollIntoView());await settle(page);
   await page.reload({waitUntil:"domcontentloaded"});await flyReady(page);await settle(page);await page.waitForTimeout(800);
   const y=(await page.locator("#casabella").boundingBox()).y;
   assert.ok(y>-400&&y<900,"reload restores the reader's place ("+y+")");
   assert.deepEqual(errors,[],"page errors");
   await context.close();
  }

  // --- Section 5: fallbacks
  s5:{
   if(skip(5))break s5;
   const fallbackChecks=async(page,errors,tag)=>{
    await page.waitForFunction(()=>document.querySelector("#digital-advertising")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    assert.equal(await page.locator("#digital-advertising .ps-poster").count(),1,tag+": poster shown");
    assert.equal(await page.locator("#digital-advertising canvas").count(),0,tag+": no canvas");
    assert.match(await page.locator("#digital-advertising .ps-hero__headline").innerText(),/REACH,\s*AIMED\./i,tag+": hero copy intact");
    for(const id of ["idea","scope","process","mymo","casabella"])assert.equal(await page.locator("#"+id).count(),1,tag+": #"+id);
    assert.equal(await page.locator("#digital-advertising li[data-deliverable]").count(),6,tag+": all deliverables");
    assert.ok(await overflow(page)<=0,tag+": overflow");
    assert.deepEqual(errors,[],tag+": page errors");
   };
   {
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /webgl/.test(type)?null:get.call(this,type,...rest);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#digital-advertising").getAttribute("data-widget-mode"),"static","no WebGL: static mode");
    await fallbackChecks(page,errors,"no WebGL");
    await context.close();
   }
   {
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?widgetdebug&stagedebug"});
    await flyReady(page);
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
   {
    // Reduced motion: the whole page at rest, nothing animating.
    const {context,page,errors}=await open(browser,{width:1440,height:900,reduced:true});
    assert.equal(await page.locator("#digital-advertising").getAttribute("data-widget-mode"),"static","reduced motion: static mode");
    assert.equal(await page.locator("#digital-advertising canvas").count(),0,"reduced motion: no canvas");
    assert.equal(await page.locator(".da-loop--3 .da-loop__bar--1").evaluate(el=>getComputedStyle(el).animationName),"none","reduced motion: loops off");
    assert.equal(await page.locator(".da-motion").evaluate(el=>getComputedStyle(el).display),"none","reduced motion: pause control not needed");
    assert.equal(await page.locator(".ps-hero__headline").first().evaluate(el=>Number(getComputedStyle(el).opacity)),1);
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // No JavaScript: server-rendered content and poster.
    const context=await browser.newContext({viewport:{width:1440,height:900},javaScriptEnabled:false});
    const page=await context.newPage();
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.match(await page.locator(".ps-hero__headline").first().innerText(),/REACH,\s*AIMED\./i,"no JS: hero copy");
    assert.equal(await page.locator(".ps-poster").count(),1,"no JS: poster");
    assert.equal(await page.locator("details.da-scope__item").count(),3,"no JS: scope items");
    assert.equal(await page.locator("li[data-deliverable]").count(),6,"no JS: deliverables");
    assert.equal(await page.locator(".da-aim__node").first().evaluate(el=>Number(getComputedStyle(el).opacity)),1,"no JS: content visible");
    await context.close();
   }
  }

  // --- Section 6: theme and lifecycle
  s6:{
   if(skip(6))break s6;
   const {context,page,errors}=await open(browser,{width:1440,height:900,scheme:"dark",path:path+"?widgetdebug&stagedebug"});
   await flyReady(page);
   await page.addStyleTag({content:".ps-overlay,.ps-hero--stage,.ps-rail,.ps-closing{visibility:hidden!important}"});
   const dark=await canvasShot(page);
   await page.locator(".aiwa-theme-toggle").click();
   await page.waitForFunction(()=>document.documentElement.classList.contains("light"));await page.waitForTimeout(900);
   const light=await canvasShot(page);
   const mean=s=>s.lum.reduce((a,b)=>a+b,0)/s.lum.length;
   assert.ok(mean(light)>mean(dark)+60,"theme toggle recolours the live scene ("+mean(dark).toFixed(0)+" -> "+mean(light).toFixed(0)+")");
   assert.ok(light.deviant>150,"light scene is not blank");
   // Leaving the page disposes the scene.
   await page.evaluate(()=>{const a=document.querySelector('a[href="/services/events"]');if(a)a.scrollIntoView();});
   const created=await page.evaluate(()=>window.__stageDebug.created());
   await page.locator('.spec-detail__pager a[href="/services/events"]').click();
   await page.waitForURL(u=>u.pathname.replace(/\/$/,"")==="/services/events",{timeout:20000});
   await page.waitForFunction(c=>window.__stageDebug&&window.__stageDebug.disposed()>=c,created,{timeout:15000});
   assert.deepEqual(errors,[],"page errors");
   await context.close();
  }
  console.log("DIGITAL_ADVERTISING_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
