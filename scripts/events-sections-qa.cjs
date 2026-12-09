/* Events sections below the pinned stage: structure, copy rules, links, themes, widths, reduced motion and no-JS. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const origin=process.env.AIWA_ORIGIN||"http://127.0.0.1:4173";
const path="/services/events/";
const headings=["An event is a story people step into.","What we take on.","From the first idea to the last cue.","Honest about the evidence.","What to bring to a first conversation."];
const banned=/[0-9%]|ticket|venue|cater|audio.?visual|\bav\b|staffing|sponsor|attendance|sold.?out|guest|award|aquapetro|score|winner|champion|prize/i;
async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){await page.locator(".aiwa-theme-toggle").click();await page.waitForFunction(l=>document.documentElement.classList.contains("light")===l,scheme==="light");}
}
async function checkSections(page,label){
 await page.waitForSelector(".ev-idea");
 const text=await page.evaluate(()=>[...document.querySelectorAll(".ev-idea,.ev-scope,.ev-process,.ev-proof,.ev-brief")].map(s=>({h:s.querySelector("h2")?.textContent,labelled:s.getAttribute("aria-labelledby")===s.querySelector("h2")?.id,text:s.innerText})));
 assert.deepEqual(text.map(t=>t.h),headings,label+": section headings in order");
 assert(text.every(t=>t.labelled),label+": every section is labelled by its heading");
 for(const t of text)assert(!banned.test(t.text.replace(/\d\d \/ \d\d/g,"")),label+": banned term in "+t.h);
 const links=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll(".ev-link")].map(a=>[a.textContent.trim(),a.getAttribute("href")])));
 assert.deepEqual(links,{"EXPLORE DOCUMENTED WORK":"/work/case-studies","START A CONVERSATION":"/contact#enquiries","BOOK A MEETING":"/contact/book"},label+": links");
 assert.equal(await page.locator(".ev-scope__rows li").count(),5,label+": five scope rows");
 assert.equal(await page.locator(".ev-process__steps li").count(),3,label+": three process steps");
 assert.equal(await page.locator("h1").count(),1,label+": one h1");
 const h=await page.evaluate(()=>[...document.querySelectorAll(".ev-link")].map(a=>a.getBoundingClientRect().height));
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
   const clipped=await page.evaluate(()=>[...document.querySelectorAll(".ev-idea h2,.ev-scope h2,.ev-scope h3,.ev-process h2,.ev-process h3,.ev-proof h2,.ev-brief h2")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));
   assert.deepEqual(clipped,[],scheme+" "+w+": no clipped headings");
   assert.deepEqual(errors,[],scheme+" "+w+": no page errors");
   await ctx.close();
  }
  {// Reduced motion: the signal rests, everything is visible and nothing is animating.
   const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:"reduce"});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});await page.waitForSelector(".ev-idea");
   const state=await page.evaluate(()=>({pulse:getComputedStyle(document.querySelector(".ev-diagram__pulse")).animationName,rows:[...document.querySelectorAll(".ev-scope__rows li")].every(li=>getComputedStyle(li).opacity==="1")}));
   assert.equal(state.pulse,"none","reduced motion: the signal does not travel");
   assert(state.rows,"reduced motion: content is fully visible");
   await ctx.close();
  }
  {// Keyboard: the section links are reachable and show a visible focus ring.
   const ctx=await browser.newContext({viewport:{width:1280,height:800}});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});await page.waitForSelector(".ev-brief .ev-link");
   await page.locator(".ev-brief .ev-link").first().focus();
   assert.notEqual(await page.locator(".ev-brief .ev-link").first().evaluate(a=>getComputedStyle(a).outlineStyle),"none","focus ring is visible");
   await ctx.close();
  }
  {// No JavaScript: the sections are in the exported HTML.
   const ctx=await browser.newContext({viewport:{width:1280,height:800},javaScriptEnabled:false});
   const page=await ctx.newPage();await page.goto(origin+path,{waitUntil:"domcontentloaded"});
   assert.equal(await page.locator(".ev-idea,.ev-scope,.ev-process,.ev-proof,.ev-brief").count(),5,"no-JS: the five sections render");
   await ctx.close();
  }
  console.log("EVENTS_SECTIONS_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
