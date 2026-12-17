/* IT Support sections below the pinned stage: structure, copy rules, links, themes, widths, reduced motion and no-JS. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const origin=process.env.AIWA_ORIGIN||"http://127.0.0.1:4173";
const path="/services/it-support/";
const headings=["Technology should be the quiet part of your business.","Five ways we keep business moving.","Look first. Then look after it.","A good fit if any of these sound familiar.","We build technology. That is why we can look after it.","What to bring to a first conversation."];
const banned=/[0-9%]|help ?desk|24\/7|uptime|sla|certif|tier|guarantee|complian|response time/i;
async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){await page.locator(".aiwa-theme-toggle").click();await page.waitForFunction(l=>document.documentElement.classList.contains("light")===l,scheme==="light");}
}
async function checkSections(page,label){
 await page.waitForSelector(".is-promise");
 const text=await page.evaluate(()=>[...document.querySelectorAll(".is-promise,.is-offers,.is-process,.is-fit,.is-proof,.is-brief")].map(s=>({h:s.querySelector("h2")?.textContent,labelled:s.getAttribute("aria-labelledby")===s.querySelector("h2")?.id,text:s.innerText})));
 assert.deepEqual(text.map(t=>t.h),headings,label+": section headings in order");
 assert(text.every(t=>t.labelled),label+": every section is labelled by its heading");
 for(const t of text)assert(!banned.test(t.text.replace(/\d\d \/ \d\d/g,"")),label+": banned term in "+t.h);
 const links=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll(".is-link")].map(a=>[a.textContent.trim(),a.getAttribute("href")])));
 assert.deepEqual(links,{"SEE OUR DEVELOPMENT WORK":"/portfolio/development","START A CONVERSATION":"/contact#enquiries","BOOK A MEETING":"/contact/book"},label+": links");
 assert.equal(await page.locator(".is-offers__rows>li").count(),5,label+": five scope rows");
 assert.equal(await page.locator(".is-process__steps li").count(),3,label+": three process steps");
 assert.equal(await page.locator("h1").count(),1,label+": one h1");
 const h=await page.evaluate(()=>[...document.querySelectorAll(".is-link")].map(a=>a.getBoundingClientRect().height));
 assert(h.every(x=>x>=44),label+": link targets are at least 44px tall "+h);
}
(async()=>{
 const browser=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
 try{
  for(const scheme of ["dark","light"]) for(const [w,hgt] of [[320,700],[390,844],[768,900],[1280,800],[1440,900]]){
   const ctx=await browser.newContext({viewport:{width:w,height:hgt},colorScheme:scheme});
   const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(origin+path,{waitUntil:"domcontentloaded"});
   await setTheme(page,scheme);
   await checkSections(page,scheme+" "+w);
   assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=2,scheme+" "+w+": horizontal overflow");
   const clipped=await page.evaluate(()=>[...document.querySelectorAll(".is-promise h2,.is-offers h2,.is-offers h3,.is-process h2,.is-process h3,.is-fit h2,.is-proof h2,.is-brief h2")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));
   assert.deepEqual(clipped,[],scheme+" "+w+": no clipped headings");
   assert.deepEqual(errors,[],scheme+" "+w+": no page errors");
   await ctx.close();
  }
  {// Reduced motion: the signal rests, everything is visible and nothing is animating.
   const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:"reduce"});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});await page.waitForSelector(".is-promise");
   const state=await page.evaluate(()=>({pulse:getComputedStyle(document.querySelector(".is-diagram__pulse")).animationName,rows:[...document.querySelectorAll(".is-offers__rows>li")].every(li=>getComputedStyle(li).opacity==="1")}));
   assert.equal(state.pulse,"none","reduced motion: the signal does not travel");
   assert(state.rows,"reduced motion: content is fully visible");
   await ctx.close();
  }
  {// Keyboard: the section links are reachable and show a visible focus ring.
   const ctx=await browser.newContext({viewport:{width:1280,height:800}});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});await page.waitForSelector(".is-brief .is-link");
   await page.locator(".is-brief .is-link").first().focus();
   assert.notEqual(await page.locator(".is-brief .is-link").first().evaluate(a=>getComputedStyle(a).outlineStyle),"none","focus ring is visible");
   await ctx.close();
  }
  {// No JavaScript: the sections are in the exported HTML.
   const ctx=await browser.newContext({viewport:{width:1280,height:800},javaScriptEnabled:false});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});
   assert.equal(await page.locator(".is-promise,.is-offers,.is-process,.is-fit,.is-proof,.is-brief").count(),6,"no-JS: the six sections render");
   await ctx.close();
  }
  console.log("IT_SUPPORT_SECTIONS_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
