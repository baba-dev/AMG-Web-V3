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
  assert.ok(html.includes("after-hours.svg"));
  assert.doesNotMatch(html,/placeholder images|placeholder-/i);
  for(const name of ["spread","billboard","packaging","popup"])assert.ok(html.includes(name+"-720.webp"));
  const main=html.slice(html.indexOf("<main"),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact\/book"/g)||[]).length,3,"booking CTA in hero, Marketing panel and finale only");
  const marketing=main.slice(main.indexOf('data-program="marketing"'),main.indexOf('data-program="digital-advertising"'));
  assert.ok(marketing.includes('href="/contact/book"'),"Marketing panel carries a booking CTA");
  for(const href of ["/services/marketing","/services/branding","/services/events","/work","/work/case-studies"])assert.ok(main.includes(`href="${href}"`),href+" link");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
  const directory=fs.readFileSync(path.join(__dirname,"..","out","portfolio.html"),"utf8");
  assert.ok(directory.includes('href="/portfolio/campaigns"'),"/portfolio lists the campaigns portfolio");
  const marketingPage=fs.readFileSync(path.join(__dirname,"..","out","services","marketing.html"),"utf8");
  assert.ok(marketingPage.includes('href="/portfolio/campaigns"'),"Marketing page links to the campaigns portfolio");
  for(const href of new Set([...main.matchAll(/href="(\/[^"#?]*)"/g)].map(m=>m[1]))){
   const base=path.join(__dirname,"..","out",href.replace(/^\/|\/$/g,""));
   if(href.startsWith("/media/campaigns-portfolio/")){assert.ok(fs.statSync(base).isFile(),href);continue;}
   assert.ok(href==="/"||fs.existsSync(base+".html")||fs.existsSync(path.join(base,"index.html")),"link target missing in the static export: "+href);
  }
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
    // Narrow screens are below WIDGET_WIDE_QUERY: poster, no canvas (spec).
    {
     const {context,page,errors}=await open({},"?crdebug",{width:390,height:844});await page.waitForTimeout(700);
     assert.equal(await page.locator("#campaigns-portfolio").getAttribute("data-scene"),"poster","phone: poster state");
     assert.equal(await page.locator("[data-cr-canvas-host] canvas").count(),0,"phone: no canvas");
     assert.deepEqual(errors,[],"phone: no console errors");
     await context.close();
    }
    // No WebGL at all: poster, no errors.
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    await context.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...r){return /webgl/.test(t)?null:g.call(this,t,...r);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
    await page.goto(origin+route,{waitUntil:"networkidle"});await page.waitForTimeout(500);
    assert.equal(await page.locator("[data-cr-canvas-host] canvas").count(),0,"no WebGL: no canvas left behind");
    assert.equal(await page.locator("#campaigns-portfolio").getAttribute("data-scene"),"poster","no WebGL: poster state");
    assert.deepEqual(errors,[],"no WebGL: no page errors");
    await context.close();
   }
   console.log("campaigns-portfolio-qa: section 2 ok");
  }
  // --- Section 3: the pinned reel, its navigation and its fallbacks
  if(!skip(3)){
   const reelP=page=>page.evaluate(()=>window.__crReel?window.__crReel.progress():-1);
   const mode=page=>page.locator("#campaigns-portfolio").getAttribute("data-reel-mode");
   {
    const {context,page,errors}=await open();
    await page.waitForFunction(()=>window.__crReel&&window.__crReel.mode()==="pinned",null,{timeout:8000});
    assert.equal(await mode(page),"pinned");
    assert.equal(await page.evaluate(()=>window.__crReel.triggers()),1,"exactly one ScrollTrigger");
    const w=await page.evaluate(()=>[...document.querySelectorAll(".cr-panel")].map(p=>p.getBoundingClientRect().width));
    assert.ok(w[0]>=1.6*Math.max(w[1],w[2],w[3]),"Marketing is at least 1.6x wider than the others: "+w.map(Math.round));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"no horizontal page overflow while pinned");
    const {start,end}=await page.evaluate(()=>{const r=document.querySelector(".cr-reel");const sp=r.parentElement;return {start:scrollY+sp.getBoundingClientRect().top,end:scrollY+sp.getBoundingClientRect().bottom};});
    // monotonic going down, and the page is never trapped
    let last=-1,y=Math.max(start-200,0);
    for(;y<end+400;y+=140){await page.evaluate(v=>window.scrollTo(0,v),y);await page.waitForTimeout(120);const p=await reelP(page);assert.ok(p>=last-0.001,"progress never goes backwards while scrolling down: "+last+" -> "+p);last=p;}
    await page.waitForTimeout(700);
    assert.ok(await reelP(page)>0.98,"reel reaches the end");
    assert.ok(await page.evaluate(()=>scrollY)>end,"scroll continued past the reel (not trapped)");
    assert.ok(await page.locator(".cr-finale").evaluate(el=>el.getBoundingClientRect().top<innerHeight),"finale is reachable");
    await page.evaluate(v=>window.scrollTo(0,v),Math.max(start-120,0));await page.waitForTimeout(900);
    assert.ok(await reelP(page)<0.1,"progress returns when scrolling back up");
    // jump buttons
    for(const [i,expected] of [[2,2/3],[0,0],[3,1]]){
     await page.locator(".cr-reelnav__btn").nth(i).click();await page.waitForTimeout(1100);
     assert.ok(Math.abs(await reelP(page)-expected)<0.06,"jump button "+i+" lands near "+expected.toFixed(2)+" (got "+(await reelP(page)).toFixed(2)+")");
     assert.equal(await page.locator('.cr-reelnav__btn[aria-current="true"]').count(),1);
     assert.equal(await page.locator(".cr-reelnav__btn").nth(i).getAttribute("aria-current"),"true","aria-current follows the jump");
     assert.equal(await page.locator(`.cr-panel[data-active]`).getAttribute("data-program"),ids[i]);
    }
    // keyboard: tabbing to a link in an off-screen panel brings the panel into view; no trap
    await page.evaluate(v=>window.scrollTo(0,v),Math.max(start-120,0));await page.waitForTimeout(900);
    await page.locator('[data-program="events"] a.cr-link').focus();await page.waitForTimeout(1100);
    const inView=await page.locator('[data-program="events"]').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;});
    assert.ok(inView,"focusing a link in the Events panel scrolls the Events panel into view");
    await page.keyboard.press("Tab");await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(()=>document.activeElement&&document.activeElement!==document.body),"Tab keeps moving focus past the reel");
    // resizing across the threshold kills and recreates exactly one trigger
    await page.setViewportSize({width:800,height:900});await page.waitForTimeout(900);
    assert.equal(await mode(page),"row","narrow viewport falls back to the row");
    assert.equal(await page.evaluate(()=>window.__crReel.triggers()),0,"no triggers left in row mode");
    assert.ok(await page.locator(".cr-track").evaluate(el=>{const t=getComputedStyle(el).transform;return t==="none"||new DOMMatrixReadOnly(t).m41===0;}),"track translation cleared");
    await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(1200);
    assert.equal(await mode(page),"pinned");
    assert.equal(await page.evaluate(()=>window.__crReel.triggers()),1,"exactly one trigger after resizing back");
    assert.deepEqual(errors,[],"no console errors");
    await context.close();
   }
   {
    const {context,page,errors}=await open();
    await page.waitForFunction(()=>window.__crReel&&window.__crReel.mode()==="pinned",null,{timeout:8000});
    const start=await page.evaluate(()=>{const sp=document.querySelector(".cr-reel").parentElement;return scrollY+sp.getBoundingClientRect().top-84;});
    await page.evaluate(v=>window.scrollTo(0,v),Math.max(start-120,0));await page.waitForTimeout(800);
    // Real Tab presses through every panel link and out the other side, then back to the start of the reel.
    for(let i=0;i<14;i++){await page.keyboard.press("Tab");await page.waitForTimeout(120);}
    await page.evaluate(v=>window.scrollTo(0,v),Math.max(start-120,0));await page.waitForTimeout(1000);
    const state=await page.evaluate(()=>({left:document.querySelector(".cr-viewport").scrollLeft,first:document.querySelector(".cr-panel").getBoundingClientRect().left,p:window.__crReel.progress()}));
    assert.equal(state.left,0,"tabbing through the reel never scrolls the viewport itself (scrollLeft "+state.left+")");
    assert.ok(state.first>=0&&state.first<=200,"first panel is back at the left edge after tabbing and scrolling up ("+Math.round(state.first)+")");
    assert.ok(state.p<0.1,"progress follows the scroll after tabbing ("+state.p+")");
    assert.deepEqual(errors,[],"no console errors");
    await context.close();
   }
   for(const [label,opts,viewport] of [["390x844 phone",{},{width:390,height:844}],["reduced motion desktop",{reducedMotion:"reduce"},{width:1440,height:900}]]){
    const {context,page,errors}=await open(opts,"?crdebug",viewport);await page.waitForTimeout(600);
    assert.equal(await mode(page),"row",label+": row mode");
    assert.equal(await page.locator(".cr-reel").evaluate(el=>getComputedStyle(el.parentElement).position),"relative",label+": nothing pinned");
    for(const id of ids){
     await page.locator(`[data-program="${id}"] a.cr-link`).focus();await page.waitForTimeout(250);
     const ok=await page.locator(`[data-program="${id}"] a.cr-link`).evaluate(el=>{const r=el.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;});
     assert.ok(ok,label+": "+id+" link reachable");
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+": no horizontal page overflow");
    assert.equal(await page.locator('.cr-reelnav__btn').count(),4,label+": jump buttons present");
    assert.deepEqual(errors,[],label+": no console errors");
    await context.close();
   }
   console.log("campaigns-portfolio-qa: section 3 ok");
  }
  // --- Section 4: panel motifs and themes
  if(!skip(4)){
   {
    const {context,page,errors}=await open();
    await page.waitForFunction(()=>window.__crReel&&window.__crReel.mode()==="pinned",null,{timeout:8000});
    await page.evaluate(()=>Promise.all([...document.querySelectorAll(".cr-panel img")].map(i=>{i.loading="eager";return i.decode().catch(()=>{});})));
    for(const id of ids){
     assert.equal(await page.locator(`[data-program="${id}"] svg[data-art="${id}"]`).count(),1,id+" has one motif");
     assert.equal(await page.locator(`[data-program="${id}"] img`).evaluate(img=>img.complete&&img.naturalWidth>0),true,id+" cover image loads");
    }
    const state=id=>page.locator(`[data-program="${id}"] .cr-loop`).first().evaluate(el=>getComputedStyle(el).animationPlayState);
    await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(500);
    assert.equal(await state("events"),"paused","Events loop is paused while it is offscreen");
    await page.locator(".cr-reelnav__btn").nth(3).scrollIntoViewIfNeeded();
    const start=await page.evaluate(()=>{const sp=document.querySelector(".cr-reel").parentElement;return scrollY+sp.getBoundingClientRect().top-84;});
    await page.evaluate(v=>window.scrollTo(0,v),start+5);await page.waitForTimeout(600);
    await page.locator(".cr-reelnav__btn").nth(3).click();await page.waitForTimeout(1300);
    assert.equal(await state("events"),"running","Events loop runs once it is on screen");
    assert.deepEqual(errors,[],"no console errors");
    await context.close();
   }
   {
    const {context,page}=await open({reducedMotion:"reduce"});await page.waitForTimeout(500);
    const names=await page.locator(".cr-loop").evaluateAll(els=>els.map(el=>getComputedStyle(el).animationName));
    assert.ok(names.length>0&&names.every(n=>n==="none"),"reduced motion: every loop shows its resting frame");
    await context.close();
   }
   {
    const {context,page,errors}=await open({reducedMotion:"reduce",viewport:{width:390,height:844}});
    for(const id of ids){
     const gallery=page.locator(`[data-program="${id}"] .cr-gallery`);
     const cover=gallery.locator(".cr-panel__media img");
     const first=await cover.getAttribute("alt");
     await gallery.getByRole("button",{name:"Next image"}).click();
     const second=await cover.getAttribute("alt");
     assert.notEqual(first,second);
     const expand=gallery.locator(".cr-expand");
     await expand.click();
     const viewer=gallery.getByRole("dialog");
     const image=viewer.locator("img");
     assert.equal(await image.getAttribute("alt"),second);
     const frames=new Set();
     for(let i=0;i<3;i++){
      await image.evaluate(img=>img.decode());
      frames.add(await image.getAttribute("src"));
      await page.keyboard.press("ArrowRight");
     }
     assert.equal(frames.size,3);
     await page.keyboard.press("ArrowLeft");
     assert.equal(await image.getAttribute("alt"),first);
     await page.keyboard.press("Escape");
     await viewer.waitFor({state:"hidden"});
     assert.ok(await expand.evaluate(el=>document.activeElement===el));
     assert.equal(await cover.getAttribute("alt"),first);
    }
    assert.deepEqual(errors,[]);
    await context.close();
   }
   console.log("campaigns-portfolio-qa: section 4 ok");
  }
  // --- Section 5: theme and layout
  if(!skip(5)){
   const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
   const parse=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(Number);return c.startsWith("color(")?v.map(x=>x*255):v;};
   const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05)};
   for(const theme of ["dark","light"])for(const width of [320,390,768,1024,1440]){
    const {context,page,errors}=await open({viewport:{width,height:900},colorScheme:theme});
    await page.evaluate(t=>{document.documentElement.classList.toggle("light",t==="light");try{localStorage.setItem("theme",t);}catch{}},theme);
    await page.waitForTimeout(200);
    const tag=theme+"@"+width;
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,tag+" no horizontal overflow");
    const h1=await page.locator("h1").boundingBox();
    assert.ok(h1.x>=0&&h1.x+h1.width<=width+1,tag+" headline inside viewport");
    for(const sel of [".cr-hero__aside p",".cr-panel__body p",".cr-finale__body",".cr-panel__label span",".cr-reelnav__btn .cr-meta"]){
     const c=await page.evaluate(s=>{const p=document.querySelector(s);let bg=p;let b="rgba(0, 0, 0, 0)";while(bg&&/rgba\(0, 0, 0, 0\)|transparent/.test(b)){b=getComputedStyle(bg).backgroundColor;bg=bg.parentElement;}return {fg:getComputedStyle(p).color,bg:b};},sel);
     assert.ok(ratio(parse(c.fg),parse(c.bg))>=4.5,tag+" "+sel+" contrast "+ratio(parse(c.fg),parse(c.bg)).toFixed(2));
    }
    for(const sel of [".cr-cta",".cr-finale .cr-link",".cr-reelnav__btn"]){
     for(const el of await page.locator(sel).all()){const b=await el.boundingBox();assert.ok(b.height>=44,tag+" "+sel+" 44px target");}
    }
    assert.equal(await page.locator('main a[href="/contact/book"]:visible').count(),3,tag+" three booking CTAs visible in the page body");
    assert.deepEqual(errors,[],tag+" no console errors");
    await context.close();
   }
   const {context,page}=await open();
   const focus=await page.locator(".cr-cta").first().evaluate(el=>{el.focus();return getComputedStyle(el).outlineStyle;});
   assert.notEqual(focus,"none","visible focus style");
   await context.close();
   console.log("campaigns-portfolio-qa: section 5 ok");
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
