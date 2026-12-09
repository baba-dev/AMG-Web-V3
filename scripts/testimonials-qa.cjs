/* Customer Testimonials "Constellation" QA. Run one section with TESTIMONIALS_QA_ONLY=<n>. Sections: 1 static tree, 2 hero shell and engine, 3 editorial, 4 typography, 5 integrations, 6 homepage carousel, 7 resilience. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const {PNG}=require("pngjs");
const createStageQaHelpers=require("./lib/stage-qa-helpers.cjs");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/testimonials",only=process.env.TESTIMONIALS_QA_ONLY;
const skip=n=>only&&only!==String(n);
const path="/about/testimonials";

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

  // --- Section 3: editorial sections
  s3:{
   if(skip(3))break s3;
   const expected={web:5,tech:3,marketing:2,events:2};
   {const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:1280,height:800}});
    const page=await ctx.newPage();await page.goto(origin+path);
    assert.equal(await page.locator("article[data-testimonial]").count(),12,"no JS: all twelve testimonials are in the page");
    assert.equal(await page.locator("article[data-testimonial][hidden]").count(),0,"no JS: none hidden");
    await ctx.close();}
   const {context,page,errors}=await open(browser,{width:1440,height:900});
   await waitMode(page,"fly");
   const buttons=page.locator(".tm-filter button");
   assert.deepEqual(await buttons.allTextContents().then(t=>t.map(x=>x.trim())),["All","Web and corporate","Technology and infrastructure","Marketing and brand","Events"],"filter buttons");
   assert.equal(await page.locator('.tm-filter button[aria-pressed="true"]').count(),1,"exactly one pressed");
   const visible=()=>page.locator("article[data-testimonial]:not([hidden])").count();
   assert.equal(await visible(),12,"All shows twelve");
   for(const [i,id] of [[1,"web"],[2,"tech"],[3,"marketing"],[4,"events"]]){
    await buttons.nth(i).scrollIntoViewIfNeeded();await buttons.nth(i).click();
    assert.equal(await visible(),expected[id],id+" shows its entries");
    assert.equal(await buttons.nth(i).getAttribute("aria-pressed"),"true",id+" pressed");
    assert.equal(await page.locator('.tm-filter button[aria-pressed="true"]').count(),1,"still exactly one pressed");
    assert.match(await page.locator(".tm-filter__status").textContent(),new RegExp("Showing "+expected[id]+" of 12"),id+" count announced");
    assert.equal(await page.locator(".tm-filter__status").getAttribute("role"),"status");
   }
   await buttons.nth(0).click();assert.equal(await visible(),12,"All restores twelve");
   // featured quote: user-driven only, wraps, keyboard operable
   const featured=page.locator(".tm-featured");
   await featured.scrollIntoViewIfNeeded();
   const quote=()=>featured.locator(".tm-featured__quote").innerText();
   const first=await quote();
   await page.waitForTimeout(6000);
   assert.equal(await quote(),first,"featured statement never auto-advances");
   const next=featured.getByRole("button",{name:/next/i}),prev=featured.getByRole("button",{name:/previous/i});
   await next.focus();await page.keyboard.press("Enter");
   assert.notEqual(await quote(),first,"Enter on Next advances");
   await page.keyboard.press("Space");
   for(let i=0;i<10;i++)await next.click();
   assert.equal(await quote(),first,"twelve steps wrap back to the first");
   await prev.click();assert.notEqual(await quote(),first,"Previous wraps backwards");
   assert.equal(await featured.locator('[aria-live="polite"]').count(),1,"quote region is a polite live region");
   assert.match(await featured.locator(".tm-featured__count").textContent(),/\d+ of 12/);
   // connections and finale
   const links=await page.locator(".tm-connect a").evaluateAll(a=>a.map(x=>x.getAttribute("href")));
   assert.deepEqual(links,["/about/clients","/services/development","/work/case-studies","/services/events"],"connections links");
   const finale=page.locator(".tm-finale");
   assert.equal(await finale.locator('a[href="/contact#enquiries"]').count(),1,"single contact CTA");
   assert.match(await finale.textContent(),/Statements shared with Aiwa by its clients\./);
   assert.match(await finale.textContent(),/Conceptual constellation; each node is one statement\./);
   const opes=page.locator("#aquapetro-opes-2024");
   assert.match(await opes.textContent(),/22–24 April 2024/);assert.match(await opes.textContent(),/Oman Convention & Exhibition Centre/);
   assert.ok(!/170|%|CEO|Director/.test(await page.locator("main").innerText()),"no removed claims or roles");
   assert.ok(await overflow(page)<=0,"no horizontal overflow");
   assert.deepEqual(errors,[],"page errors");
   await context.close();
  }

  // --- Section 4: typography and small screens
  s4:{
   if(skip(4))break s4;
   for(const scheme of ["dark","light"]){
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme,reduced:true});
    const font=sel=>page.locator(sel).first().evaluate(e=>{const c=getComputedStyle(e);return {family:c.fontFamily,weight:c.fontWeight,transform:c.textTransform};});
    const h2=await font(".tm-root h2");assert.match(h2.family,/Anton/,scheme+": h2 Anton");assert.equal(h2.transform,"uppercase");
    const body=await font(".tm-card blockquote p");assert.match(body.family,/Space Grotesk/,scheme+": body Space Grotesk");assert.equal(body.weight,"400");
    const label=await font(".tm-card__meta");assert.match(label.family,/Space Grotesk/);assert.equal(label.weight,"600");assert.equal(label.transform,"uppercase");
    const kick=await font(".tm-root .spec-kicker");assert.equal(kick.transform,"uppercase");
    const kickers=await page.locator(".tm-root .spec-kicker").allTextContents();
    assert.ok(kickers.every(k=>!/^\s*\d\d\s*\//.test(k)),scheme+": kickers are unnumbered: "+kickers.join("|"));
    await page.screenshot({path:output+"/page-"+scheme+".png",fullPage:true});
    assert.deepEqual(errors,[]);
    await context.close();
   }
   for(const width of [320,390,768,1024]){
    const {context,page}=await open(browser,{width,height:800,reduced:true});
    assert.ok(await overflow(page)<=0,width+": no horizontal overflow");
    const small=await page.locator(".tm-filter button,.tm-featured button").evaluateAll(b=>b.filter(x=>x.getBoundingClientRect().height<44).length);
    assert.equal(small,0,width+": 44px targets");
    await context.close();
   }
  }

  // --- Section 5: integrations (built output plus the client dossier)
  s5:{
   if(skip(5))break s5;
   const out=require("node:path").join(__dirname,"..","out");
   const html=f=>fs.readFileSync(require("node:path").join(out,f),"utf8");
   const exists=f=>fs.existsSync(require("node:path").join(out,f));
   const pulls={"work/mymo-express.html":"mymo-express","work/casabella-oman.html":"casabella-oman","work/aqua-petro.html":"aqua-petrochemicals-web","services/development.html":"global-wealth-investments","services/creative-production.html":"healthzone-oman"};
   for(const [file,id] of Object.entries(pulls)){
    const doc=html(file);
    assert.ok(doc.includes('data-pull-quote="'+id+'"'),file+": pull-quote for "+id);
    assert.ok(doc.includes('href="/about/testimonials#'+id+'"'),file+": links to the full statement");
   }
   for(const file of ["work/best-genetco.html","work/razmazaan.html","work/vitamin-phones.html","services/it-support.html","services/branding.html","services/marketing.html","services/events.html"]){
    assert.ok(!html(file).includes("data-pull-quote"),file+": no testimonial where there is no matching statement");
   }
   // every integration link resolves to the page and an existing card
   const page=html("about/testimonials.html");
   for(const file of Object.keys(pulls)){
    for(const m of html(file).matchAll(/href="\/about\/testimonials#([a-z0-9-]+)"/g))assert.ok(page.includes('id="'+m[1]+'"'),file+": fragment exists "+m[1]);
   }
   for(const file of ["index.html","about.html","about/clients.html"]){
    const doc=html(file);
    assert.ok((doc.match(/href="\/about\/testimonials"/g)||[]).length>=2,file+": footer and menu link to /about/testimonials");
   }
   const {context,page:pg,errors}=await open(browser,{width:1440,height:900,path:"/about/clients",reduced:true});
   await pg.locator('[data-client-id="fundoo-toys"] .cd-card').click();
   const link=pg.locator('.cd-dossier a[href="/about/testimonials#fundoo-toys"]');
   assert.equal(await link.count(),1,"dossier links Fundoo Toys to its testimonial");
   assert.match(await link.textContent(),/read testimonial/i);
   await pg.keyboard.press("Escape");
   await pg.locator('[data-client-id="genetco"] .cd-card').click();
   assert.equal(await pg.locator('.cd-dossier a[href^="/about/testimonials"]').count(),0,"no testimonial link for a client without one");
   assert.deepEqual(errors,[],"page errors");
   await context.close();
   // the footer link navigates
   const {context:c2,page:p2}=await open(browser,{width:1440,height:900,path:"/about",reduced:true});
   await p2.locator('footer a[href="/about/testimonials"]').first().click();
   await p2.waitForURL(/\/about\/testimonials\/?$/);
   assert.equal(await p2.locator("#testimonials").count(),1,"footer link opens the page");
   await c2.close();
  }

  // --- Section 6: homepage carousel
  s6:{
   if(skip(6))break s6;
   for(const [width,height,reduced] of [[1440,900,false],[390,844,false],[1440,900,true]]){
    const tag=width+(reduced?" reduced":"");
    const {context,page,errors}=await open(browser,{width,height,reduced,path:"/"});
    const root=page.locator(".aiwa-voices");
    assert.equal(await root.count(),1,tag+": section present");
    await root.scrollIntoViewIfNeeded();
    assert.equal(await root.locator("[data-voice]:not([hidden])").count(),1,tag+": one slide visible");
    assert.ok(await root.locator("[data-voice]").count()>=5,tag+": all slides in the page");
    assert.equal(await root.locator("[data-voice]").count(),await root.locator("[data-voice] .aiwa-voices__logo img").count(),tag+": every slide has a client logo");
    await page.waitForFunction(()=>{const i=document.querySelector(".aiwa-voices [data-voice]:not([hidden]) .aiwa-voices__logo img");return i&&i.complete&&i.naturalWidth>0},null,{timeout:8000});
    const label=await root.locator(".aiwa-voices__eyebrow").textContent();
    assert.ok(!/\d/.test(label),tag+": unnumbered descriptive label: "+label);
    const cur=()=>root.locator("[data-voice]:not([hidden])").getAttribute("data-voice");
    const first=await cur();
    await page.waitForTimeout(6000);
    assert.equal(await cur(),first,tag+": never advances by itself");
    const next=root.getByRole("button",{name:/next/i}),prev=root.getByRole("button",{name:/previous/i});
    await next.focus();await page.keyboard.press("Enter");
    assert.notEqual(await cur(),first,tag+": Next by keyboard");
    await prev.click();assert.equal(await cur(),first,tag+": Previous returns");
    const dots=root.locator(".aiwa-voices__dots button");
    assert.ok(await dots.count()>=5,tag+": dots");
    await dots.nth(3).click();assert.equal(await dots.nth(3).getAttribute("aria-current"),"true");
    assert.equal(await root.locator('a[href="/about/testimonials"]').count(),1,tag+": link to all testimonials");
    const font=await root.locator("[data-voice]:not([hidden]) blockquote").evaluate(e=>getComputedStyle(e).fontFamily);
    assert.match(font,/Anton/,tag+": quote in the display role");
    const small=await root.locator("button").evaluateAll(b=>b.filter(x=>x.getBoundingClientRect().height<44).length);
    assert.equal(small,0,tag+": 44px targets");
    if(reduced)assert.equal(await root.locator("[data-voice]:not([hidden]) blockquote").evaluate(e=>getComputedStyle(e).animationName),"none","reduced motion: no slide animation");
    assert.ok(await overflow(page)<=0,tag+": no overflow");
    assert.deepEqual(errors,[],tag+": page errors");
    await context.close();
   }
  }

  // --- Section 7: contrast, fallbacks, theme, place and lifecycle
  s7:{
   if(skip(7))break s7;
   const ready=async page=>{await waitMode(page,"fly");await page.waitForFunction(()=>window.__stageDebug&&window.__stageDebug.canvases()===1,null,{timeout:15000});};
   const travel=page=>page.evaluate(()=>{const h=document.querySelector(".tm-hero--fly");return h.offsetHeight-(innerHeight-84);});
   const contrast=async(page,selector)=>{
    const handle=page.locator(selector);
    const rect=await handle.boundingBox();
    const textRgb=await handle.evaluate(el=>getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number));
    const style=await page.addStyleTag({content:".tm-hero__text{visibility:hidden!important}"});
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
    // hero text stays legible over the scene at the start and end of the hero, and the nodes stay inside the frame
    const {context,page}=await open(browser,{width:1440,height:900,scheme,path:path+"?stagedebug"});
    await ready(page);await page.waitForTimeout(3600);
    for(const p of [0,1]){
     await page.evaluate(y=>scrollTo(0,y),Math.round(p*await travel(page)));await settle(page);await page.waitForTimeout(1200);
     for(const selector of [".tm-hero__headline em",".tm-hero__lead"]){
      const ratio=await contrast(page,selector);
      assert.ok(ratio>=4.5,scheme+": "+selector+" contrast "+ratio.toFixed(2)+" at p="+p);
     }
    }
    await context.close();
   }
   for(const [width,height] of [[2560,1300],[1366,768]]){
    const {context,page}=await open(browser,{width,height,path:path+"?stagedebug"});
    await ready(page);await page.waitForTimeout(3600);
    await page.addStyleTag({content:".tm-hero__text{visibility:hidden!important}"});
    const shot=await canvasShot(page);
    assert.ok(shot.deviant>400,width+": constellation drawn");
    assert.equal(await page.evaluate(()=>window.__stageDebug.glErrors()),0,width+": no GL errors");
    await context.close();
   }
   const fallbackChecks=async(page,errors,tag)=>{
    await page.waitForFunction(()=>document.querySelector("#testimonials")?.dataset.renderFallback==="webgl",null,{timeout:20000});
    assert.equal(await page.locator("#testimonials .tm-poster [data-node]").count(),12,tag+": poster shown with twelve nodes");
    assert.equal(await page.locator("#testimonials canvas").count(),0,tag+": no canvas");
    assert.match(await page.locator("#testimonials .tm-hero__headline").innerText(),/WHAT CLIENTS\s*SAY\./i,tag+": hero copy intact");
    assert.equal(await page.locator("article[data-testimonial]").count(),12,tag+": all twelve statements");
    assert.ok(await overflow(page)<=0,tag+": overflow");
    assert.deepEqual(errors,[],tag+": page errors");
   };
   {
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    await context.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /webgl/.test(type)?null:get.call(this,type,...rest);};});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#testimonials").getAttribute("data-widget-mode"),"static","no WebGL: static mode");
    await fallbackChecks(page,errors,"no WebGL");
    await context.close();
   }
   {
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await ready(page);await page.waitForTimeout(1500);
    await page.evaluate(()=>document.querySelector("#all-testimonials").scrollIntoView());await settle(page);
    const before=(await page.locator("#all-testimonials").boundingBox()).y;
    await page.evaluate(()=>{const c=document.querySelector("[data-control-room] canvas");const gl=c.getContext("webgl2")||c.getContext("webgl");gl.getExtension("WEBGL_lose_context").loseContext();});
    await fallbackChecks(page,errors,"context lost");
    await page.waitForTimeout(600);
    const after=(await page.locator("#all-testimonials").boundingBox()).y;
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
    // theme toggle recolours the same scene
    const {context,page,errors}=await open(browser,{width:1440,height:900,scheme:"dark",path:path+"?stagedebug"});
    await ready(page);await page.waitForTimeout(3300);
    await page.addStyleTag({content:".tm-hero__text{visibility:hidden!important}"});
    await page.evaluate(()=>scrollTo(0,120));await settle(page);await page.waitForTimeout(600);
    const created=await page.evaluate(()=>window.__stageDebug.created());
    const dark=await canvasShot(page);
    await helpers.setTheme(page,"light");await page.waitForTimeout(900);
    const light=await canvasShot(page);
    assert.equal(await page.evaluate(()=>window.__stageDebug.created()),created,"theme change keeps the same scene");
    assert.ok(light.deviant>300,"light theme: scene drawn ("+light.deviant+")");
    assert.ok(helpers.meanLum(light)>helpers.meanLum(dark)+60,"light theme paints on paper");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // hash link and reload keep the reader's place
    const {context,page}=await open(browser,{width:1440,height:900,path:path+"#mymo-express"});
    await waitMode(page,"fly");await page.waitForTimeout(2500);
    const hashTop=(await page.locator("#mymo-express").boundingBox()).y;
    assert.ok(hashTop>=-10&&hashTop<=300,"#mymo-express lands near the top: "+hashTop);
    await page.evaluate(()=>document.querySelector("#connections").scrollIntoView());await settle(page);await page.waitForTimeout(600);
    const before=(await page.locator("#connections").boundingBox()).y;
    await page.reload({waitUntil:"domcontentloaded"});await waitMode(page,"fly");await page.waitForTimeout(3000);await settle(page);
    const after=(await page.locator("#connections").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=200,"reload keeps the place ("+before+" -> "+after+")");
    await context.close();
   }
   {
    // reduced motion toggled live and rotation keep the place
    const {context,page}=await open(browser,{width:1366,height:768,path:path+"?stagedebug"});
    await ready(page);
    await page.evaluate(()=>document.querySelector("#all-testimonials").scrollIntoView());await settle(page);
    const before=(await page.locator("#all-testimonials").boundingBox()).y;
    await page.emulateMedia({reducedMotion:"reduce"});await waitMode(page,"static");
    assert.equal(await page.locator("#testimonials canvas").count(),0,"reduced motion on: scene removed");
    await page.emulateMedia({reducedMotion:"no-preference"});await ready(page);
    await page.setViewportSize({width:768,height:1366});await waitMode(page,"static");
    await page.setViewportSize({width:1366,height:768});await ready(page);await settle(page);
    const after=(await page.locator("#all-testimonials").boundingBox()).y;
    assert.ok(Math.abs(after-before)<=200,"rotation and live motion changes keep the place ("+before+" -> "+after+")");
    await context.close();
   }
   {
    // client navigation away and back leaks no GL contexts
    const {context,page,errors}=await open(browser,{width:1440,height:900,path:path+"?stagedebug"});
    await ready(page);
    for(let i=0;i<3;i++){
     const link=page.locator('.tm-connect a[href="/services/events"]');
     await link.scrollIntoViewIfNeeded();await link.click();
     await page.waitForURL(u=>u.pathname.replace(/\/$/,"")==="/services/events",{timeout:15000});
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
  console.log("TESTIMONIALS_QA_PASS"+(only?" (section "+only+")":""));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
