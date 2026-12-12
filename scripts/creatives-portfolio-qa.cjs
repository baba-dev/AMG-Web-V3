/* Creatives portfolio QA. Run one section with CREATIVES_QA_ONLY=<n>.
 * Sections: 1 static tree, 2 art and pause control, 3 scroll motion, 4 reduced motion and resilience, 5 theme and layout. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const only=process.env.CREATIVES_QA_ONLY;
const skip=n=>only&&only!==String(n);
const route="/portfolio/creatives";
const ids=["design","photography","film","motion","social","events"];

(async()=>{
 // --- Section 1: static tree (no browser needed)
 if(!skip(1)){
  const html=fs.readFileSync(path.join(__dirname,"..","out","portfolio","creatives.html"),"utf8");
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,"exactly one h1");
  const found=[...html.matchAll(/data-chapter="([a-z]+)"/g)].map(m=>m[1]);
  assert.deepEqual(found,ids,"six chapters in craft order");
  assert.equal((html.match(/<h2[\s>]/g)||[]).length>=7,true,"six chapter h2s plus the finale line");
  for(const id of ids)assert.ok(html.includes(`/media/creatives-portfolio/high-tide-${id}-1440.webp`),id+" concept image");
  assert.ok(html.includes("High Tide began"),"series introduction");
  assert.doesNotMatch(html,/Placeholder image|Your footage here|AI-generated|AI-assisted|fictional festival|fictional arts festival/);
  assert.ok(html.includes("Roll credits."),"finale line");
  for(const href of ["/work","/work/case-studies"])assert.ok(html.includes(`href="${href}"`),href+" link");
  const main=html.slice(html.indexOf('<main'),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact#enquiries"/g)||[]).length,1,"exactly one contact CTA inside the page body");
  assert.ok(!/spec-detail|spec-pad/.test(main),"story uses only its own classes (no borrowed specialism styles)");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
  const service=fs.readFileSync(path.join(__dirname,"..","out","services","creative-production.html"),"utf8");
  assert.ok(service.includes('href="/portfolio/creatives"'),"creative-production page links to the creatives portfolio");
  const directory=fs.readFileSync(path.join(__dirname,"..","out","portfolio.html"),"utf8");
  assert.ok(directory.includes('href="/portfolio/creatives"'),"/portfolio lists the creatives portfolio");
  console.log("creatives-portfolio-qa: section 1 ok");
 }
 if(only==="1")return;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  const open=async(opts={})=>{
   const context=await browser.newContext({viewport:{width:1280,height:900},...opts});
   const page=await context.newPage();
   const errors=[];
   page.on("pageerror",e=>errors.push(String(e)));
   page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
   await page.goto(origin+route+"?cpdebug",{waitUntil:"networkidle"});
   return {context,page,errors};
  };
  // --- Section 2: original chapter art and the pause control
  if(!skip(2)){
   const {context,page,errors}=await open();
   for(const id of ids){
    assert.equal(await page.locator(`[data-chapter="${id}"] svg[data-art="${id}"]`).count(),1,id+" has one art scene");
    assert.ok((await page.locator(`[data-chapter="${id}"] .cp-chapter__media figcaption`).textContent()).startsWith("High Tide / "),id+" concept caption");
   }
   const button=page.locator(".cp-motion");
   assert.equal(await button.count(),1,"one pause control");
   assert.equal(await button.getAttribute("aria-pressed"),"false");
   assert.equal(await page.locator("#creatives-portfolio").getAttribute("data-motion"),"running");
   const box=await button.boundingBox();
   assert.ok(box.height>=44&&box.width>=44,"44px touch target");
   await button.click();
   assert.equal(await button.getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#creatives-portfolio").getAttribute("data-motion"),"paused");
   await button.click();
   assert.equal(await page.locator("#creatives-portfolio").getAttribute("data-motion"),"running","control resumes motion");
   const playState=id=>page.locator(`svg[data-art="${id}"] .cp-loop`).first().evaluate(el=>getComputedStyle(el).animationPlayState);
   await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(250);
   assert.equal(await playState("film"),"paused","film loop is paused while offscreen");
   await page.locator('[data-chapter="film"]').scrollIntoViewIfNeeded();await page.waitForTimeout(400);
   assert.equal(await playState("film"),"running","film loop runs while in view");
   await button.click();
   assert.equal(await playState("film"),"paused","looping art stops when paused");
   await button.click();
   await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(250);
   assert.equal(await playState("film"),"paused","film loop pauses again once scrolled away");
   assert.deepEqual(errors,[],"no console errors");
   await context.close();
   console.log("creatives-portfolio-qa: section 2 ok");
  }
  const scrollThrough=async page=>{
   const height=await page.evaluate(()=>document.documentElement.scrollHeight);
   for(let y=0;y<=height;y+=300){await page.mouse.wheel(0,300);await page.waitForTimeout(40);}
  };
  // --- Section 3: scroll motion
  if(!skip(3)){
   const {context,page,errors}=await open();
   assert.equal(await page.locator(".cp-rail").count(),1,"one rail");
   const before=Number(await page.locator(".cp-rail").getAttribute("data-progress"));
   const seen=[before];
   const height=await page.evaluate(()=>document.documentElement.scrollHeight);
   for(let y=0;y<height;y+=400){
    const start=await page.evaluate(()=>window.scrollY);
    await page.mouse.wheel(0,400);await page.waitForTimeout(120);
    assert.ok(await page.evaluate(s=>window.scrollY>s,start)||start+900>=height,"scroll is never blocked");
    seen.push(Number(await page.locator(".cp-rail").getAttribute("data-progress")));
   }
   for(let i=1;i<seen.length;i++)assert.ok(seen[i]>=seen[i-1]-0.001,"rail progress never goes backwards");
   assert.ok(seen.at(-1)>0.9,"rail is drawn by the end, got "+seen.at(-1));
   await page.waitForTimeout(1200);
   const broken=await page.evaluate(()=>[...document.querySelectorAll(".cp-chapter__media img")].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src));
   assert.deepEqual(broken,[],"every concept image loads");
   const hidden=await page.evaluate(()=>[...document.querySelectorAll("[data-reveal]")].filter(n=>Number(getComputedStyle(n).opacity)<1).length);
   assert.equal(hidden,0,"every reveal ends at opacity 1");
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,"no horizontal overflow");
   assert.deepEqual(errors,[],"no console errors");
   await context.close();
   console.log("creatives-portfolio-qa: section 3 ok");
  }
  // --- Section 4: reduced motion and resilience
  if(!skip(4)){
   const reduced=await open({reducedMotion:"reduce"});
   assert.equal(Number(await reduced.page.locator(".cp-rail").getAttribute("data-progress")),1,"rail fully drawn at rest");
   assert.equal(await reduced.page.evaluate(()=>window.__cpDebug.triggers()),0,"no ScrollTrigger under reduced motion");
   const hiddenAtRest=await reduced.page.evaluate(()=>[...document.querySelectorAll("[data-reveal]")].filter(n=>Number(getComputedStyle(n).opacity)<1).length);
   assert.equal(hiddenAtRest,0,"all content visible at first paint under reduced motion");
   await reduced.context.close();
   const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:800}});
   const flat=await nojs.newPage();
   await flat.goto(origin+route,{waitUntil:"load"});
   assert.equal(await flat.locator("[data-chapter]").count(),6,"six chapters without JS");
   for(const el of await flat.locator("[data-reveal]").all())assert.ok(await el.isVisible(),"revealed content visible without JS");
   assert.ok(await flat.locator('a[href="/contact#enquiries"]').last().isVisible(),"CTA visible without JS");
   await nojs.close();
   const {context,page}=await open();
   const triggersBefore=await page.evaluate(()=>window.__cpDebug.triggers());
   assert.ok(triggersBefore>=2,"motion creates scroll triggers when allowed, got "+triggersBefore);
   await page.evaluate(()=>window.scrollTo(0,800));
   await page.setViewportSize({width:800,height:900});await page.setViewportSize({width:1280,height:900});
   assert.equal(await page.locator(".cp-rail").count(),1,"still one rail after resize");
   await page.goto(origin+"/portfolio",{waitUntil:"networkidle"});
   await page.goBack({waitUntil:"networkidle"});
   assert.equal(await page.evaluate(()=>window.__cpDebug.triggers()),triggersBefore,"stable trigger count after a full reload");
   assert.equal(await page.locator(".cp-rail").count(),1,"one rail after navigating away and back");
   await page.waitForTimeout(800);
   assert.equal(await page.evaluate(()=>window.__cpDebug.triggers()),triggersBefore,"same trigger count after navigating away and back (no duplicates)");
   await context.close();
   const nav=await browser.newContext({viewport:{width:1280,height:900}});
   const navPage=await nav.newPage();
   await navPage.goto(origin+"/services/creative-production",{waitUntil:"networkidle"});
   await navPage.locator('a[href="/portfolio/creatives"]').first().click();
   await navPage.waitForSelector(".cp-finale");
   await navPage.evaluate(()=>document.documentElement.classList.add("light"));
   await navPage.waitForTimeout(150);
   const surfaces=await navPage.evaluate(()=>({site:getComputedStyle(document.querySelector(".cp-page")).backgroundColor,finale:getComputedStyle(document.querySelector(".cp-finale")).backgroundColor}));
   assert.equal(surfaces.finale,surfaces.site,"finale keeps the page paper after client-side navigation from a specialism page");
   await nav.close();
   console.log("creatives-portfolio-qa: section 4 ok");
  }
  // --- Section 5: theme and layout
  if(!skip(5)){
   const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
   const parse=c=>c.match(/[\d.]+/g).slice(0,3).map(Number);
   const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05)};
   for(const theme of ["dark","light"])for(const width of [320,390,768,1440]){
    const {context,page,errors}=await open({viewport:{width,height:900},colorScheme:theme});
    await page.evaluate(t=>{document.documentElement.classList.toggle("light",t==="light");try{localStorage.setItem("theme",t);}catch{}},theme);
    await page.waitForTimeout(150);
    const tag=theme+"@"+width;
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,tag+" no horizontal overflow");
    const h1=await page.locator("h1").boundingBox();
    assert.ok(h1.x>=0&&h1.x+h1.width<=width+1,tag+" headline inside viewport");
    const colours=await page.evaluate(()=>{const p=document.querySelector(".cp-chapter__body p"),site=document.querySelector(".cp-page");return {fg:getComputedStyle(p).color,bg:getComputedStyle(site).backgroundColor};});
    assert.ok(ratio(parse(colours.fg),parse(colours.bg))>=4.5,tag+" body contrast "+ratio(parse(colours.fg),parse(colours.bg)).toFixed(2));
    for(const sel of [".cp-motion",".cp-finale .cp-link",".cp-cta"]){
     for(const el of await page.locator(sel).all()){const b=await el.boundingBox();assert.ok(b.height>=44,tag+" "+sel+" 44px target");}
    }
    assert.deepEqual(errors,[],tag+" no console errors");
    await context.close();
   }
   const {context,page}=await open();
   const reached=new Set();
   for(let i=0;i<60&&reached.size<4;i++){
    await page.keyboard.press("Tab");
    const label=await page.evaluate(()=>{const a=document.activeElement;return a?(a.className||"")+"|"+(a.getAttribute("href")||""):"";});
    if(label.includes("cp-motion"))reached.add("motion");
    if(label.includes("|/work/case-studies"))reached.add("case-studies");
    if(label.includes("|/work")&&!label.includes("case-studies"))reached.add("work");
    if(label.includes("|/contact#enquiries")&&label.includes("cp-cta"))reached.add("cta");
   }
   assert.deepEqual([...reached].sort(),["case-studies","cta","motion","work"],"keyboard reaches the pause control, both links and the CTA");
   const focus=await page.locator(".cp-cta").evaluate(el=>{el.focus();return getComputedStyle(el).outlineStyle;});
   assert.notEqual(focus,"none","visible focus style");
   await context.close();
   console.log("creatives-portfolio-qa: section 5 ok");
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
