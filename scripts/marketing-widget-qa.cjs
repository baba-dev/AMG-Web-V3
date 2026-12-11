/* Marketing Campaign Anatomy: static fallback (1), fly mode (2), keyboard + resilience (3), review fixes (4). Run one section with MARKETING_QA_ONLY=<n>. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/marketing-widget";
const only=process.env.MARKETING_QA_ONLY;
const skip=n=>only&&only!==String(n);
const labels=["DIGITAL MARKETING","ADVERTISING CAMPAIGNS","CLIENT SERVICING","BRAND IDENTITY","PRINT DESIGN"];
fs.mkdirSync(output,{recursive:true});

async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){
  await page.locator(".aiwa-theme-toggle").click();
  await page.waitForFunction(light=>document.documentElement.classList.contains("light")===light,scheme==="light");
 }
}
async function open(browser,{width,height,scheme="dark",reduced=false,path="/services/marketing"}){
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
const waitMode=(page,mode)=>page.waitForFunction(m=>document.querySelector("#campaign-anatomy")?.dataset.widgetMode===m,mode,{timeout:15000});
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
  // --- Section 1: static fallback content and layout
  s1:{
   if(skip(1))break s1;
   for(const [width,height] of [[390,844],[320,700]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    const section=page.locator("#campaign-anatomy");
    assert.equal(await section.count(),1,tag+": section present");
    assert.equal(await section.getAttribute("data-widget-mode"),"static",tag+": mode");
    await section.scrollIntoViewIfNeeded();
    const decoded=await section.locator(".campaign-anatomy__art img").evaluate(async img=>{try{await img.decode();return img.naturalWidth>0;}catch{return false;}});
    assert.ok(decoded,tag+": Casabella artwork decodes");
    assert.deepEqual(await section.locator("details summary [data-layer-label]").allTextContents(),labels,tag+": five layers");
    const figures=await section.locator(".campaign-anatomy__figure").allInnerTexts();
    assert.equal(figures.length,2,tag+": two figures");
    figures.forEach(f=>assert.match(f,/published case study/i,tag+": figure carries provenance"));
    assert.deepEqual(await section.locator(".campaign-anatomy__figure dd").allTextContents(),["105K","35K"],tag+": reported figures");
    assert.ok(await section.locator('a[href="/work/casabella-oman"]').count()>=1,tag+": case study link");
    // native exclusive accordion: opening one closes the other
    const items=section.locator("details");
    await items.nth(0).locator("summary").click();
    await items.nth(1).locator("summary").click();
    assert.equal(await items.nth(1).evaluate(d=>d.open),true,tag+": second opens");
    assert.equal(await items.nth(0).evaluate(d=>d.open),false,tag+": first closes");
    const heights=await section.locator("summary").evaluateAll(list=>list.map(x=>x.getBoundingClientRect().height));
    assert.ok(heights.every(h=>h>=44),tag+": touch targets "+heights);
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/static-"+width+"-"+scheme+".png"});
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,reduced:true});
    assert.equal(await page.locator("#campaign-anatomy").getAttribute("data-widget-mode"),"static","reduced motion forces static");
    await context.close();
   }
  }
  // --- Section 2: fly mode pins, dissects and expands
  s2:{
   if(skip(2))break s2;
   for(const scheme of ["light","dark"]){
    const tag="1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:"/services/marketing?widgetdebug"});
    await waitMode(page,"fly");
    const section=page.locator("#campaign-anatomy");
    assert.equal(await section.locator("[data-widget-stage]").count(),1,tag+": one stage");
    assert.equal(await section.locator("details").count(),0,tag+": no static accordion in fly mode");
    await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===2);
    const stage=section.locator("[data-widget-stage]");
    const expectAt=async(p,phase,layer)=>{
     await goProgress(page,p);
     assert.equal(await stage.getAttribute("data-phase"),phase,tag+": phase at "+p);
     if(layer!==undefined)assert.equal(await stage.getAttribute("data-active-layer"),String(layer),tag+": active layer at "+p);
    };
    await expectAt(0,"whole",-1);
    await expectAt(0.2,"dissect",-1);
    await expectAt(0.6,"expand",2);
    await expectAt(0.95,"reassemble",-1);
    await goProgress(page,0.6);
    assert.equal(await section.locator("[data-layer-index][data-active]").count(),2,tag+": active plane and panel");
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-expand.png"});
    await goProgress(page,0.2);
    await page.screenshot({path:output+"/fly-1440-"+scheme+"-dissect.png"});
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:"/services/marketing?widgetdebug"});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug?.triggers()===2);
    await page.setViewportSize({width:600,height:900});
    await waitMode(page,"static");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===0);
    assert.equal(await debug(page,"lenis()"),false,"static mode keeps no Lenis");
    assert.equal(await page.locator("#campaign-anatomy details").count(),5,"static tree back after resize");
    await page.setViewportSize({width:1440,height:900});
    await waitMode(page,"fly");
    await page.waitForFunction(()=>window.__widgetDebug.triggers()===2);
    assert.equal(await page.locator("#campaign-anatomy details").count(),0);
    // exact gate: >=900 wide and >=700 tall
    await page.setViewportSize({width:1440,height:699});
    await waitMode(page,"static");
    await page.setViewportSize({width:900,height:700});
    await waitMode(page,"fly");
    await page.setViewportSize({width:899,height:700});
    await waitMode(page,"static");
    await context.close();
   }
  }
  // --- Section 3: keyboard, release, duplicates, theme, stuck scroll, reload, hash
  s3:{
   if(skip(3))break s3;
   const url="/services/marketing?widgetdebug";
   const ready=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===2);};
   {
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    const section=page.locator("#campaign-anatomy"),stage=section.locator("[data-widget-stage]");
    // keyboard: five real buttons, each reachable and operable
    const chips=section.locator("[data-layer-jump]");
    assert.equal(await chips.count(),5,"five layer chips");
    assert.deepEqual(await chips.evaluateAll(l=>l.map(x=>x.tagName)),["BUTTON","BUTTON","BUTTON","BUTTON","BUTTON"]);
    await chips.nth(3).focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.querySelector("#campaign-anatomy [data-widget-stage]").dataset.activeLayer==="3",null,{timeout:8000});
    assert.equal(await stage.getAttribute("data-phase"),"expand");
    await settle(page);
    assert.equal(await chips.nth(3).getAttribute("aria-current"),"true","current chip is announced");
    assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute("data-layer-jump")),"3","focus stays on the chip");
    // duplicate content: each layer once in the accessibility tree, no accordion alongside the stage
    for(const label of labels)assert.equal(await section.getByRole("button",{name:new RegExp(label,"i")}).count(),1,label+" once");
    assert.equal(await section.locator("details").count(),0);
    assert.equal(await section.locator(".kit-layer__label:not([aria-hidden=true])").count(),0,"plane labels are decorative");
    assert.equal(await section.locator('[role=img]').count(),1,"scene is one image for assistive technology");
    // after the pin releases the reported figures and case link are reachable
    const {end}=await page.evaluate(()=>window.__widgetDebug.stage());
    await page.evaluate(y=>window.scrollTo(0,y),end+500);
    await page.waitForTimeout(300);
    for(const figure of await section.locator(".campaign-anatomy__figure").all()){
     assert.ok(await figure.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}),"figure in view after release");
     assert.match(await figure.innerText(),/published case study/i);
    }
    await section.locator('a[href="/work/casabella-oman"]').focus();
    assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute("href")),"/work/casabella-oman");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   for(const [from,to] of [["light","dark"],["dark","light"]]){
    // theme toggle mid-sequence keeps every plane visible and legible
    const {context,page}=await open(browser,{width:1440,height:900,scheme:from,path:url});
    await ready(page);
    await goProgress(page,0.6);
    await setTheme(page,to);
    const read=()=>page.evaluate(()=>{
     const stage=document.querySelector("#campaign-anatomy [data-widget-stage]"),bg=getComputedStyle(stage).backgroundColor;
     return {bg,planes:[...stage.querySelectorAll(".kit-layer[data-layer-index]")].map(p=>({opacity:Number(getComputedStyle(p.querySelector(".kit-layer__inner")).opacity),stroke:getComputedStyle(p.querySelector(".la-ink")).stroke}))};
    });
    const after=await read();
    assert.equal(after.planes.length,5);
    after.planes.forEach((plane,i)=>{assert.ok(plane.opacity>0,from+"→"+to+": plane "+i+" visible");assert.notEqual(plane.stroke,after.bg,from+"→"+to+": plane "+i+" contrasts the stage");});
    await page.screenshot({path:output+"/fly-theme-"+from+"-to-"+to+".png"});
    await context.close();
   }
   {
    // stuck scroll: a paused Lenis must recover on the next wheel
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await debug(page,"stopLenis()");
    const y0=await page.evaluate(()=>scrollY);
    await page.mouse.move(700,500);
    await page.mouse.wheel(0,400);
    await page.waitForTimeout(800);
    assert.ok(await page.evaluate(()=>scrollY)>y0,"wheel scrolls after Lenis was paused");
    assert.equal(await debug(page,"lenis()"),true);
    await context.close();
   }
   {
    // reload while inside the pinned zone keeps phase, layer and stage consistent with the scroll position
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await goProgress(page,0.6);
    await page.reload({waitUntil:"domcontentloaded"});
    await ready(page);
    await page.waitForTimeout(500);
    const state=await page.evaluate(()=>{
     const stage=document.querySelector("#campaign-anatomy [data-widget-stage]"),{start,end}=window.__widgetDebug.stage();
     return {p:(scrollY-start)/(end-start),phase:stage.dataset.phase,layer:stage.dataset.activeLayer,panels:stage.querySelectorAll(".kit-panels li").length,planes:stage.querySelectorAll(".kit-layer").length};
    });
    const expected=state.p<0.04?"whole":state.p<0.3?"dissect":state.p<0.9?"expand":"reassemble";
    assert.equal(state.phase,expected,"phase matches restored scroll "+JSON.stringify(state));
    assert.equal(state.panels,5);assert.equal(state.planes,6);
    await context.close();
   }
   {
    // deep link: the stage pins at the header, resting state visible
    const {context,page}=await open(browser,{width:1440,height:900,path:"/services/marketing?widgetdebug#campaign-anatomy"});
    await ready(page);
    await page.waitForTimeout(500);
    const top=await page.locator("#campaign-anatomy [data-widget-stage]").evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=0&&top<200,"deep link lands on the stage, top="+top);
    assert.equal(await page.locator("#campaign-anatomy [data-widget-stage]").getAttribute("data-phase"),"whole");
    await context.close();
   }
  }
  // --- Section 4: review fixes (legibility, contrast, type roles, scroll anchoring)
  s4:{
   if(skip(4))break s4;
   const url="/services/marketing?widgetdebug";
   const ready=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__widgetDebug?.stage&&window.__widgetDebug.triggers()===2);};
   // 4a: the projected planes never reach the heading on laptop-sized screens
   for(const [width,height] of [[1366,768],[1280,720],[1024,768],[900,700],[1440,900]]){
    const {context,page}=await open(browser,{width,height,scheme:"dark",path:url});
    await ready(page);
    for(const p of [0.3,0.5,0.72,0.84,0.88]){
     await goProgress(page,p);
     const hit=await page.evaluate(()=>{
      const h=document.querySelector(".campaign-anatomy__stage-head h2").getBoundingClientRect();
      const wrap=document.querySelector(".campaign-anatomy__stage-scene"),w=wrap.getBoundingClientRect();
      const clipped=/clip|hidden/.test(getComputedStyle(wrap).overflowY);
      return [...document.querySelectorAll("#campaign-anatomy .kit-layer .kit-layer__inner")].map(el=>{
       const r=el.getBoundingClientRect();
       const left=Math.max(r.left,clipped?w.left:-1e9),right=Math.min(r.right,clipped?w.right:1e9),top=Math.max(r.top,clipped?w.top:-1e9),bottom=Math.min(r.bottom,clipped?w.bottom:1e9);
       const ox=Math.min(right,h.right)-Math.max(left,h.left),oy=Math.min(bottom,h.bottom)-Math.max(top,h.top);
       return ox>2&&oy>2;
      }).some(Boolean);
     });
     assert.equal(hit,false,width+"x"+height+" p="+p+": a plane is drawn over the heading");
    }
    await context.close();
   }
   // 4b: contrast of heading emphasis and rail text in both themes
   for(const scheme of ["light","dark"]){
    const {context,page}=await open(browser,{width:1440,height:900,scheme,path:url});
    await ready(page);
    await goProgress(page,0.6);
    const result=await page.evaluate(()=>{
     const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return c.startsWith("color(")?m.slice(0,3).map(v=>v*255):m.slice(0,3);};
     const alpha=c=>{const m=c.match(/[\d.]+/g).map(Number);return c.startsWith("color(")?(m[3]??1):(m[3]??1);};
     const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(r)+.7152*f(g)+.0722*f(b);};
     const bg=parse(getComputedStyle(document.querySelector("#campaign-anatomy .kit-stage")).backgroundColor);
     const effective=el=>{
      let o=alpha(getComputedStyle(el).color);for(let n=el;n&&n.nodeType===1;n=n.parentElement)o*=Number(getComputedStyle(n).opacity);
      const fg=parse(getComputedStyle(el).color).map((v,i)=>v*o+bg[i]*(1-o));
      const [a,b]=[lum(fg),lum(bg)].sort((x,y)=>y-x);return (a+.05)/(b+.05);
     };
     return {em:effective(document.querySelector(".campaign-anatomy__stage-head h2 em")),
      kickers:[...document.querySelectorAll("#campaign-anatomy .kit-panels__kicker")].map(effective),
      labels:[...document.querySelectorAll("#campaign-anatomy .kit-panels__label")].map(effective)};
    });
    assert.ok(result.em>=3,scheme+": heading emphasis contrast "+result.em.toFixed(2));
    result.kickers.forEach((c,i)=>assert.ok(c>=4.5,scheme+": kicker "+i+" contrast "+c.toFixed(2)));
    result.labels.forEach((c,i)=>assert.ok(c>=3,scheme+": label "+i+" contrast "+c.toFixed(2)));
    await context.close();
   }
   // 4c: type uses the canonical display roles
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    const sizes=await page.evaluate(()=>{
     const role=name=>{const p=document.createElement("span");p.style.fontSize="var(--type-display-"+name+")";document.body.append(p);const v=getComputedStyle(p).fontSize;p.remove();return v;};
     const px=sel=>getComputedStyle(document.querySelector(sel)).fontSize;
     return [[".campaign-anatomy__stage-head h2",role("s")],[".kit-panels__label",role("s")],[".campaign-anatomy__figure dd",role("m")]].map(([sel,want])=>({sel,want,got:px(sel)}));
    });
    sizes.forEach(x=>assert.equal(x.got,x.want,x.sel+" uses its canonical role"));
    await context.close();
   }
   // 4d: the reader keeps their place when the layout changes height (static <-> pinned)
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await page.locator(".spec-detail__pager").scrollIntoViewIfNeeded();
    await settle(page);
    await page.reload({waitUntil:"domcontentloaded"});
    await ready(page);
    await page.waitForTimeout(800);
    const top=await page.locator(".spec-detail__pager").evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=0&&top<900,"reload below the widget stays at the pager, top="+top);
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:"/services/marketing?widgetdebug#service-thinking"});
    await ready(page);
    await page.waitForTimeout(800);
    const top=await page.locator("#service-thinking").evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=-10&&top<260,"hash target after the widget is reached, top="+top);
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,path:url});
    await ready(page);
    await goProgress(page,0.6);
    await page.setViewportSize({width:600,height:900});
    await waitMode(page,"static");
    await page.waitForTimeout(600);
    const inView=()=>page.locator("#campaign-anatomy").evaluate(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;});
    assert.ok(await inView(),"pinned -> static keeps the widget in view");
    await page.setViewportSize({width:1440,height:900});
    await ready(page);
    await page.waitForTimeout(800);
    assert.ok(await inView(),"static -> pinned keeps the widget in view");
    await context.close();
   }
  }
  // --- Hero: Signal Echo stage
  hero:{
   if(skip("hero"))break hero;
   const hooks=["Start with the audience.","Made for people, not templates.","The right format in the right place.","Every response shapes the next move."];
   for(const scheme of ["light","dark"]){
    const tag="hero 1440 "+scheme;
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,path:"/services/marketing?widgetdebug&stagedebug"});
    await page.waitForFunction(()=>document.querySelector("#marketing-hero")?.dataset.widgetMode==="fly",null,{timeout:15000});
    await page.waitForFunction(()=>window.__widgetDebug?.stages?.["marketing-hero-stage"]&&window.__stageDebug?.canvases()===1,null,{timeout:20000});
    assert.equal((await page.locator("#specialism-heading").textContent()).trim(),"Marketing",tag+": single h1");
    assert.equal(await page.locator("#specialism-heading").count(),1,tag+": one h1 id");
    assert.equal(await page.locator(".spec-detail__art").count(),0,tag+": old hero art removed");
    const goHero=async p=>{await page.evaluate(q=>{const r=window.__widgetDebug.stages["marketing-hero-stage"]();scrollTo(0,r.start+(r.end-r.start)*q);},p);await page.waitForTimeout(500);};
    await goHero(0.2175);
    assert.equal(await page.locator("#marketing-hero-stage").getAttribute("data-active-layer"),"0",tag+": first stage active");
    for(const [i,hook] of hooks.entries()){
     await goHero(0.12+(i+0.5)*0.195);
     assert.equal(await page.locator("#marketing-hero-stage").getAttribute("data-active-layer"),String(i),tag+": stage "+i);
     assert.equal((await page.locator('.ps-overlay[data-active] .ps-overlay__hook').textContent()).trim(),hook,tag+": overlay copy "+i);
    }
    assert.equal(await page.locator("#marketing-hero-stage canvas").count(),1,tag+": one canvas");
    assert.equal(await page.evaluate(()=>window.__stageDebug.glErrors()),0,tag+": no GL errors");
    assert.ok(await page.evaluate(()=>window.__stageDebug.frames())>10,tag+": renders frames");
    assert.ok(await overflow(page)<=0,tag+": horizontal overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await page.screenshot({path:output+"/hero-"+scheme+".png"});
    await context.close();
   }
   for(const [width,height] of [[390,844],[320,700]]){
    const {context,page,errors}=await open(browser,{width,height,path:"/services/marketing"});
    const root=page.locator("#marketing-hero");
    assert.equal(await root.getAttribute("data-widget-mode"),"static","hero "+width+": static");
    assert.equal(await root.locator(".ps-poster").count(),1,"hero "+width+": poster");
    assert.deepEqual(await root.locator(".ps-pillar-row__hook").allTextContents(),hooks,"hero "+width+": all stages in the static tree");
    assert.equal(await root.locator("canvas").count(),0,"hero "+width+": no canvas below the fly gate");
    assert.ok(await overflow(page)<=0,"hero "+width+": horizontal overflow");
    assert.deepEqual(errors,[],"hero "+width+": page errors");
    await context.close();
   }
   {
    const {context,page}=await open(browser,{width:1440,height:900,reduced:true,path:"/services/marketing"});
    assert.equal(await page.locator("#marketing-hero").getAttribute("data-widget-mode"),"static","hero: reduced motion settles to the static layout");
    await context.close();
   }
  }
  console.log("MARKETING_WIDGET_QA_PASS");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
