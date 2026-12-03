/* IT Support Control Room: static tree (1), fly shell (2), engine (3), clusters (4), fallback + resilience (5), review fixes (6). Run one section with IT_QA_ONLY=<n>. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const {PNG}=require("pngjs");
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
/** Pixel statistics of the WebGL canvas only (DOM overlays hidden by the caller). */
async function canvasShot(page){
 const box=await page.locator("[data-control-room] canvas").boundingBox();
 const png=PNG.sync.read(await page.screenshot({clip:{x:box.x,y:box.y,width:box.width,height:box.height}}));
 const lum=[];for(let i=0;i<png.data.length;i+=4)lum.push(.2126*png.data[i]+.7152*png.data[i+1]+.0722*png.data[i+2]);
 const sorted=[...lum].sort((a,b)=>a-b),median=sorted[sorted.length>>1];
 return {lum,median,deviant:lum.filter(v=>Math.abs(v-median)>40).length,width:png.width,height:png.height};
}
const diffPixels=(a,b)=>{let n=0;for(let i=0;i<a.lum.length;i++)if(Math.abs(a.lum[i]-b.lum[i])>30)n++;return n;};
const frames=page=>page.evaluate(()=>window.__stageDebug.frames());
/** Worst-case contrast of text colour against the canvas pixels behind a DOM element (its own text hidden while sampling). */
async function backdropContrast(page,selector){
 const handle=page.locator(selector);
 const rect=await handle.boundingBox();
 const textRgb=await handle.evaluate(el=>getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number));
 await page.addStyleTag({content:".it-overlay,.it-hero--stage,.it-rail,.it-closing{visibility:hidden!important}"});
 const png=PNG.sync.read(await page.screenshot({clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}}));
 await page.evaluate(()=>{for(const st of document.querySelectorAll("style"))if(st.textContent.startsWith(".it-overlay,.it-hero--stage"))st.remove();});
 const lum=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
 const L=(r,g,b)=>.2126*lum(r)+.7152*lum(g)+.0722*lum(b);
 const textL=L(...textRgb),pix=[];
 for(let k=0;k<png.data.length;k+=4)pix.push(L(png.data[k],png.data[k+1],png.data[k+2]));
 pix.sort((a,b)=>a-b);
 const worst=textL>.5?pix[Math.floor(pix.length*.97)]:pix[Math.floor(pix.length*.03)];
 return (Math.max(textL,worst)+.05)/(Math.min(textL,worst)+.05);
}
const meanLum=shot=>shot.lum.reduce((a,b)=>a+b,0)/shot.lum.length;
const expectedLayer=p=>p>=.1&&p<.9?Math.floor((p-.1)/.8*5):-1;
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
  // --- Section 2: fly shell (stage, overlays, pillar buttons)
  s2:{
   if(skip(2))break s2;
   const url="/specialisms/it-support?widgetdebug";
   const centre=i=>0.1+(i+0.5)*0.16;
   for(const scheme of ["light","dark"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);
    const root=page.locator("#it-support"),stage=root.locator("[data-widget-stage]");
    assert.equal(await stage.count(),1,tag+": one stage");
    assert.equal(await root.locator(".it-pillar-row").count(),0,tag+": no static rows in fly mode");
    const visible=sel=>page.waitForFunction(q=>[...document.querySelectorAll(q)].some(el=>Number(getComputedStyle(el).opacity)>0.9),sel,{timeout:6000});
    await goProgress(page,0);
    assert.equal(await stage.getAttribute("data-phase"),"whole");
    await visible(".it-hero");
    for(let i=0;i<5;i++){
     await goProgress(page,centre(i));
     assert.equal(await stage.getAttribute("data-active-layer"),String(i),tag+": layer at pillar "+i);
     assert.equal(await stage.getAttribute("data-phase"),"expand");
     await page.waitForFunction(n=>{const v=[...document.querySelectorAll(".it-overlay")].filter(el=>Number(getComputedStyle(el).opacity)>0.9);return v.length===1&&v[0].dataset.layerIndex===String(n);},i,{timeout:6000});
     assert.equal((await root.locator(".it-overlay[data-active] .it-overlay__hook").textContent()).trim(),hooks[i],tag+": hook "+i);
    }
    assert.equal(await root.locator("[data-layer-index][data-active]").count(),2,tag+": overlay and rail item active");
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-pillar5.png"});
    await goProgress(page,0.95);
    assert.equal(await stage.getAttribute("data-phase"),"reassemble");
    await visible(".it-closing");
    assert.match(await root.locator(".it-closing").textContent(),/Terms agreed for each engagement\./);
    // pillar buttons: five real buttons, one accessible name each, keyboard operable
    const chips=root.locator("button[data-layer-jump]");
    assert.equal(await chips.count(),5);
    for(const label of labels)assert.equal(await root.getByRole("button",{name:new RegExp(label.replace("&","&"),"i")}).count(),1,label+" once");
    await chips.nth(3).focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.querySelector("[data-widget-stage]").dataset.activeLayer==="3",null,{timeout:8000});
    await settle(page);
    assert.equal(await chips.nth(3).getAttribute("aria-current"),"true");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.triggers()===1);
    await page.setViewportSize({width:600,height:900});
    await waitMode(page,"static");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===0);
    assert.equal(await debug(page,"lenis()"),false);
    assert.equal(await page.locator("#it-support .it-pillar-row").count(),5,"static tree back after resize");
    await page.setViewportSize({width:1440,height:900});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===1);
    await page.setViewportSize({width:1440,height:699});
    await waitMode(page,"static");
    await page.setViewportSize({width:900,height:700});
    await waitMode(page,"fly");
    await page.setViewportSize({width:899,height:700});
    await waitMode(page,"static");
    await context.close();
   }
  }
  // --- Section 3: engine (canvas, camera, pause, disposal)
  s3:{
   if(skip(3))break s3;
   const url="/specialisms/it-support?widgetdebug&stagedebug";
   const hideDom=page=>page.addStyleTag({content:".it-overlay,.it-hero--stage,.it-rail,.it-closing{visibility:hidden!important}"});
   for(const scheme of ["light","dark"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    await hideDom(page);
    const canvas=page.locator("[data-control-room] canvas");
    assert.equal(await canvas.count(),1,tag+": one canvas");
    assert.equal(await canvas.getAttribute("aria-hidden"),"true");
    await goProgress(page,0.5);
    const f1=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>f1,tag+": frames advance while visible");
    const mid=await canvasShot(page);
    assert.ok(mid.deviant>150,tag+": canvas is not blank at 0.5 ("+mid.deviant+")");
    await goProgress(page,0);await page.waitForTimeout(800);
    const hero=await canvasShot(page);
    assert.ok(hero.deviant>150,tag+": canvas is not blank at 0 ("+hero.deviant+")");
    await goProgress(page,0.2);await page.waitForTimeout(1200);
    const moved=await canvasShot(page);
    assert.ok(diffPixels(hero,moved)>500,tag+": camera moved between 0 and 0.2 ("+diffPixels(hero,moved)+")");
    assert.equal(await page.evaluate(()=>window.__stageDebug.glErrors()),0,tag+": no GL errors");
    assert.ok(await page.evaluate(()=>window.__stageDebug.drawCalls())<=12,tag+": draw call budget");
    await page.screenshot({path:output+"/engine-1440-"+scheme+".png"});
    // pauses offscreen, resumes on return
    const {end}=await page.evaluate(()=>window.__widgetDebug.stage());
    await page.evaluate(y=>window.scrollTo(0,y),end+1500);await page.waitForTimeout(700);
    const a=await frames(page);await page.waitForTimeout(600);
    assert.equal(await frames(page),a,tag+": render loop stops offscreen");
    await goProgress(page,0.5);await page.waitForTimeout(500);
    const b=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>b,tag+": render loop resumes");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    for(let i=0;i<5;i++){
     await page.setViewportSize({width:600,height:900});await waitMode(page,"static");
     await page.waitForFunction(()=>window.__stageDebug.canvases()===0,null,{timeout:8000});
     await page.setViewportSize({width:1440,height:900});await waitMode(page,"fly");
     await page.waitForFunction(()=>window.__stageDebug.canvases()===1,null,{timeout:15000});
    }
    const live=await page.evaluate(()=>window.__stageDebug.created()-window.__stageDebug.disposed());
    assert.ok(live<=1,"no leaked GL contexts after repeated crossings: "+live);
    await context.close();
   }
  }
  // --- Section 4: five clusters
  s4:{
   if(skip(4))break s4;
   const url="/specialisms/it-support?widgetdebug&stagedebug";
   const centre=i=>0.1+(i+0.5)*0.16;
   for(const scheme of ["light","dark"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});
    const counts=await page.evaluate(()=>window.__stageDebug.instanceCounts());
    assert.equal(counts.length,5,tag+": five clusters");
    counts.forEach((n,i)=>assert.ok(n>0&&n<=400,tag+": cluster "+i+" within the per-cluster budget ("+n+")"));
    assert.ok(counts.reduce((a,b)=>a+b,0)<=1800,tag+": total instance budget");
    assert.equal(await page.evaluate(()=>window.__stageDebug.declaredCountsMatch()),true,tag+": declared instance counts match the built geometry");
    const shots=[];
    for(let i=0;i<5;i++){
     await goProgress(page,centre(i));
     await page.waitForTimeout(1600);
     assert.equal(await page.evaluate(()=>window.__stageDebug.drawCalls())<=12,true,tag+": draw calls at pillar "+i);
     assert.equal(await page.evaluate(()=>window.__stageDebug.glErrors()),0,tag+": GL errors at pillar "+i);
     // overlay legibility: the scene behind the active overlay text must leave contrast for the text colour
     const rect=await page.locator(".it-overlay[data-active]").boundingBox();
     const textRgb=await page.locator(".it-overlay[data-active] .it-overlay__hook").evaluate(el=>getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number));
     await page.addStyleTag({content:".it-overlay,.it-hero--stage,.it-rail,.it-closing{visibility:hidden!important}"}).catch(()=>{});
     const png=PNG.sync.read(await page.screenshot({clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}}));
     const lum=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
     const L=(r,g,b)=>.2126*lum(r)+.7152*lum(g)+.0722*lum(b);
     const textL=L(...textRgb),pix=[];
     for(let k=0;k<png.data.length;k+=4)pix.push(L(png.data[k],png.data[k+1],png.data[k+2]));
     pix.sort((a,b)=>a-b);
     const worst=textL>.5?pix[Math.floor(pix.length*.97)]:pix[Math.floor(pix.length*.03)];
     const contrast=(Math.max(textL,worst)+.05)/(Math.min(textL,worst)+.05);
     assert.ok(contrast>=4.5,tag+": overlay text contrast at pillar "+i+" is "+contrast.toFixed(2));
     const shot=await canvasShot(page);
     assert.ok(shot.deviant>150,tag+": pillar "+i+" is not blank ("+shot.deviant+")");
     shots.push(shot);
     await page.screenshot({path:output+"/cluster-"+i+"-"+scheme+".png"});
     await page.evaluate(()=>{for(const s of document.querySelectorAll("style")) if(s.textContent.startsWith(".it-overlay,.it-hero--stage"))s.remove();});
    }
    // rail legibility: the rail carries its own token-colour backing, so its labels clear 4.5:1 even over the brightest/darkest scene pixel
    const rail=await page.evaluate(()=>{
     const nums=c=>c.match(/-?[\d.]+/g).map(Number),rgb=c=>c.startsWith("color(")?nums(c).slice(0,3).map(v=>v*255):nums(c).slice(0,3);
     const alpha=c=>{const n=nums(c);return c.startsWith("color(")?(n[3]??1):(n[3]??1);};
     const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(r)+.7152*f(g)+.0722*f(b);};
     const railEl=document.querySelector(".it-rail"),bg=getComputedStyle(railEl).backgroundColor,a=alpha(bg),paper=rgb(bg);
     const worst=[0,1,2].map(()=>0);
     const texts=[...document.querySelectorAll(".it-rail__btn")].map(el=>rgb(getComputedStyle(el).color));
     const light=lum(texts[0])>.5;const scene=light?[255,255,255]:[0,0,0];
     const blended=paper.map((v,i)=>v*a+scene[i]*(1-a));
     return texts.map(t=>{const [hi,lo]=[lum(t),lum(blended)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05);}).reduce((x,y)=>Math.min(x,y));
    });
    assert.ok(rail>=4.5,tag+": rail labels keep contrast over a worst-case scene ("+rail.toFixed(2)+")");
    for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)assert.ok(diffPixels(shots[i],shots[j])>1500,tag+": pillars "+i+" and "+j+" look different ("+diffPixels(shots[i],shots[j])+")");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
  }
  // --- Section 5: fallback and resilience
  s5:{
   if(skip(5))break s5;
   const url="/specialisms/it-support?widgetdebug&stagedebug";
   const ready=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:20000});};
   const hideDom=page=>page.addStyleTag({content:".it-overlay,.it-hero--stage,.it-rail,.it-closing{visibility:hidden!important}"});
   const staticTree=async(page,tag)=>{
    const root=page.locator("#it-support");
    assert.equal(await root.getAttribute("data-widget-mode"),"static",tag+": static tree");
    assert.equal(await root.getAttribute("data-render-fallback"),"webgl",tag+": fallback flagged");
    assert.deepEqual(await root.locator(".it-pillar-row [data-pillar-label]").allTextContents(),labels,tag+": same five pillars");
    assert.equal(await root.locator(".it-poster").count(),1);
    assert.equal(await root.locator("canvas").count(),0,tag+": no canvas left");
    assert.equal(await page.evaluate(()=>window.__widgetDebug.triggers()),0,tag+": no pin left");
   };
   {
    // (a) WebGL unavailable
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){if(/webgl/i.test(String(type)))return null;return orig.call(this,type,...rest);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+url,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("#it-support")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    await staticTree(page,"no WebGL");
    assert.deepEqual(errors,[],"no WebGL: page errors");
    await context.close();
   }
   {
    // (b) context lost mid-session
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await goProgress(page,0.5);
    await page.evaluate(()=>{document.querySelector("[data-control-room] canvas").getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();});
    await page.waitForFunction(()=>document.querySelector("#it-support")?.dataset.renderFallback==="webgl",null,{timeout:5000});
    await staticTree(page,"context lost");
    assert.ok(await page.locator("#it-support").evaluate(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;}),"context lost: the reader is not thrown past the section");
    assert.deepEqual(errors,[],"context lost: page errors");
    await context.close();
   }
   for(const [from,to] of [["light","dark"],["dark","light"]]){
    // (c) theme toggled mid-sequence
    const {context,page}=await open(browser,{width:1440,height:900,scheme:from,path:url});
    await ready(page);
    await hideDom(page);
    await goProgress(page,0.5);await page.waitForTimeout(1500);
    const before=await canvasShot(page);
    await setTheme(page,to);await page.waitForTimeout(1500);
    const after=await canvasShot(page);
    assert.ok(before.deviant>150&&after.deviant>150,from+"→"+to+": canvas non-blank both sides ("+before.deviant+"/"+after.deviant+")");
    const delta=meanLum(after)-meanLum(before);
    assert.ok(to==="light"?delta>20:delta<-20,from+"→"+to+": scene recoloured (mean luminance change "+delta.toFixed(1)+")");
    await page.evaluate(()=>{for(const st of document.querySelectorAll("style"))if(st.textContent.startsWith(".it-overlay,.it-hero--stage"))st.remove();});
    for(const sel of [".it-overlay[data-active] .it-overlay__hook",".it-overlay[data-active] .it-overlay__line"]){
     const c=await backdropContrast(page,sel);
     assert.ok(c>=4.5,from+"→"+to+": "+sel+" contrast "+c.toFixed(2));
    }
    await context.close();
   }
   {
    // (d) reload, hash, rotation keep the reader's place
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await goProgress(page,0.5);
    await page.reload({waitUntil:"domcontentloaded"});
    await ready(page);await page.waitForTimeout(800);
    const state=await page.evaluate(()=>{const {start,end}=window.__widgetDebug.stage();return {p:(scrollY-start)/(end-start),layer:document.querySelector("[data-widget-stage]").dataset.activeLayer};});
    assert.ok(Math.abs(state.p-0.5)<0.03,"reload restores the reader to the same progress "+JSON.stringify(state));
    assert.equal(state.layer,"2","reload restores the same pillar "+JSON.stringify(state));
    await page.locator(".spec-detail__pager").scrollIntoViewIfNeeded();await settle(page);
    await page.reload({waitUntil:"domcontentloaded"});
    await ready(page);await page.waitForTimeout(800);
    const pagerTop=await page.locator(".spec-detail__pager").evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(pagerTop>=0&&pagerTop<900,"reload below the stage returns to the pager, top="+pagerTop);
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:"/specialisms/it-support?widgetdebug&stagedebug#it-support"});
    await ready(page);await page.waitForTimeout(800);
    const top=await page.locator("[data-widget-stage]").evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=0&&top<200,"hash lands on the stage, top="+top);
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1024,height:768,path:url});
    await ready(page);
    await goProgress(page,0.5);
    await page.setViewportSize({width:768,height:1024});await waitMode(page,"static");await page.waitForTimeout(600);
    const inView=()=>page.locator("#it-support").evaluate(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;});
    assert.ok(await inView(),"rotating to portrait keeps the section in view");
    await page.setViewportSize({width:1024,height:768});await ready(page);await page.waitForTimeout(800);
    assert.ok(await inView(),"rotating back keeps the section in view");
    await context.close();
   }
   {
    // (e) hidden tab pauses the loop
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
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
    // (f) client-side navigation away and back leaves no leaked GL
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    for(let i=0;i<5;i++){
     await page.locator('.spec-detail__pager a[href="/specialisms/marketing"]').click();
     await page.waitForURL(/\/specialisms\/marketing/,{timeout:15000});
     await page.waitForFunction(()=>window.__stageDebug.canvases()===0,null,{timeout:10000});
     await page.goBack();
     await ready(page);
    }
    const live=await page.evaluate(()=>window.__stageDebug.created()-window.__stageDebug.disposed());
    assert.ok(live<=1,"no leaked contexts after client navigation: "+live);
    assert.deepEqual(errors,[]);
    await context.close();
   }
  }
  // --- Section 6: review fixes
  s6:{
   if(skip(6))break s6;
   const url="/specialisms/it-support?widgetdebug&stagedebug";
   {
    // no WebGL on a capable desktop: reload keeps the reader's place (native restoration, no pin)
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){if(/webgl/i.test(String(type)))return null;return orig.call(this,type,...rest);};});
    const page=await context.newPage();
    await page.goto(origin+url,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("#it-support")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    await page.locator('.it-pillar-row[data-pillar-id="review"]').evaluate(el=>el.scrollIntoView({block:"start"}));
    await page.waitForTimeout(600);
    const before=await page.evaluate(()=>scrollY);
    assert.ok(before>800,"scrolled into the pillar rows ("+before+")");
    for(let i=0;i<3;i++){
     await page.reload({waitUntil:"domcontentloaded"});
     await page.waitForFunction(()=>document.querySelector("#it-support")?.dataset.renderFallback==="webgl",null,{timeout:20000});
     await page.waitForTimeout(900);
     const after=await page.evaluate(()=>scrollY);
     assert.ok(Math.abs(after-before)<200,"reload "+i+" keeps the place without WebGL ("+before+" → "+after+")");
    }
    await context.close();
   }
   {
    // hero shows a scroll cue that is gone once the pillars start
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===1);
    await goProgress(page,0);
    // the cue is a child of the hero block, which carries the fade
    await page.waitForFunction(()=>{const el=document.querySelector(".it-hero--stage .it-hero__cue");return el&&Number(getComputedStyle(el.parentElement).opacity)>0.9;},null,{timeout:6000});
    await goProgress(page,0.18);
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector(".it-hero--stage .it-hero__cue").parentElement).opacity)<0.1,null,{timeout:6000});
    await context.close();
   }
   {
    // draw calls are measured, not assumed
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:20000});
    for(const p of [0,0.5]){
     await goProgress(page,p);await page.waitForTimeout(800);
     assert.equal(await page.evaluate(()=>window.__stageDebug.drawCallsMeasured()),9,"measured draw calls per frame at "+p);
    }
    await context.close();
   }
   {
    // the scene chunk fails to load (stale deploy, offline): fall back instead of crashing the page
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.route("**/_next/static/chunks/**",async route=>{
     const response=await route.fetch();const body=await response.text();
     if(body.includes("webglcontextlost"))return route.abort();
     return route.fulfill({response,body});
    });
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+url,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("#it-support")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    assert.equal(await page.locator("#it-support .it-pillar-row").count(),5,"chunk failure: the five pillars still render");
    assert.deepEqual(errors,[],"chunk failure: no uncaught page errors");
    await context.close();
   }
  }
  console.log("IT_SUPPORT_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
