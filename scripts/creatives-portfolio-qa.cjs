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
  for(const id of ids)assert.ok(html.includes(`/media/creatives-portfolio/placeholder-${id}.svg`),id+" placeholder image");
  assert.ok(html.includes("Placeholder image"),"placeholder caption");
  assert.ok(html.includes("Roll credits."),"finale line");
  for(const href of ["/work","/work/case-studies"])assert.ok(html.includes(`href="${href}"`),href+" link");
  const main=html.slice(html.indexOf('<main'),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact#enquiries"/g)||[]).length,1,"exactly one contact CTA inside the page body");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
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
    assert.ok((await page.locator(`[data-chapter="${id}"] .cp-slot`).textContent()).startsWith("Your footage here"),id+" slot text");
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
   const state=await page.locator('svg[data-art="film"] .cp-loop').first().evaluate(el=>getComputedStyle(el).animationPlayState);
   assert.equal(state,"paused","looping art stops when paused");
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
   assert.equal(await page.locator(".cp-rail").count(),1,"one rail after navigating away and back");
   await page.waitForTimeout(800);
   assert.equal(await page.evaluate(()=>window.__cpDebug.triggers()),triggersBefore,"same trigger count after navigating away and back (no duplicates)");
   await context.close();
   console.log("creatives-portfolio-qa: section 4 ok");
  }
  // section 5 is added by a later task
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
