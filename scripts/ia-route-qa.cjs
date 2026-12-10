const assert=require("node:assert/strict");
const {register}=require("node:module");
const {pathToFileURL}=require("node:url");
const {request,chromium}=require("playwright");
const fs=require("node:fs");
register("./ts-extless-loader.mjs",pathToFileURL(__filename));
(async()=>{
 const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
 const {retiredRoutes,reservedRoutes}=await import("../src/lib/routes.ts");
 const api=await request.newContext({baseURL:process.env.AIWA_ORIGIN||"http://127.0.0.1:4173"});
 try{
  for(const {path} of publishedRoutes){const r=await api.get(path,{maxRedirects:0});assert.equal(r.status(),200,path);}
  for(const [from,to] of redirectEntries){
   for(const variant of [from,from+"/",from+".html"]){
    const r=await api.get(variant+"?ia=1",{maxRedirects:0});assert.equal(r.status(),301,variant);assert.equal(r.headers().location,to+"?ia=1",variant);
   }
  }
  for(const path of [...retiredRoutes,...reservedRoutes]){
   for(const variant of [path,path+"/",path+".html"]){const r=await api.get(variant,{maxRedirects:0});assert.equal(r.status(),404,variant);}
  }
 }finally{await api.dispose()}
 console.log("IA HTTP route contract passed");

 // F1: use the same static preview and browser dependency as the existing lane.
 const browser=await chromium.launch();
 const evidence="test-artifacts/navigation-f1";
 fs.mkdirSync(evidence,{recursive:true});
 try {
  const base=process.env.AIWA_ORIGIN||"http://127.0.0.1:4173";
  const {megaMenuGroups}=await import("../src/lib/site-navigation.ts");
  const {footerGroups}=await import("../src/lib/footer-navigation.ts");
  const {serviceContext,divisionContext}=await import("../src/lib/context-navigation.ts");
  const {serviceSlugs}=await import("../src/lib/routes.ts");
  const expectedFooter=footerGroups.flatMap(g=>g.links.map(l=>[l.label,l.href]));
  for(const theme of ["light","dark"]) for(const viewport of [{width:1440,height:900},{width:768,height:900},{width:390,height:844}]){
   const context=await browser.newContext({viewport,colorScheme:theme,reducedMotion:"reduce"});
   try{
    await context.addInitScript(t=>localStorage.setItem("theme",t),theme);
    const page=await context.newPage(), errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    for(const path of ["/","/about","/services/development"]){
     const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});
     assert.equal(response.status(),200,path);
     await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme);
     const header=page.locator(".aiwa-header,.aiwa-inner-header");
     assert.equal(await header.count(),1,path+" exactly one header");
     assert.equal(await header.locator('a[href="/shop"]').count(),1,path+" Shop shortcut");
     assert.equal(await header.locator('a[href="#main-content"]').count(),1,path+" skip link");
     assert.equal(await page.locator("#main-content").count(),1,path+" skip target");
     for(const group of megaMenuGroups){
      const desktop=await header.locator("#aiwa-mega-panel-"+group.id+" a").evaluateAll(links=>links.map(a=>[a.querySelector("strong").textContent,a.getAttribute("href")]));
      const mobile=await header.locator("#aiwa-mobile-group-"+group.id+" a").evaluateAll(links=>links.map(a=>[a.querySelector("span").textContent,a.getAttribute("href")]));
      const expected=group.items.map(i=>[i.label,i.href]);
      assert.deepEqual(desktop,expected,path+" desktop "+group.id);
      assert.deepEqual(mobile,expected,path+" mobile "+group.id);
     }
     const footer=await page.locator(".aiwa-footer__links a").evaluateAll(links=>links.map(a=>[a.textContent.trim(),a.getAttribute("href")]));
     assert.deepEqual(footer,expectedFooter,path+" approved footer");
     const legal=page.locator('.aiwa-footer__links a[href="#"]');
     assert.equal(await legal.getAttribute("aria-disabled"),"true");
     assert.equal(await legal.getAttribute("tabindex"),"-1");
     if(viewport.width>1120){
      const trigger=header.locator('[aria-controls="aiwa-mega-panel-work"]');
      await trigger.focus();await trigger.press("ArrowDown");
      await page.waitForFunction(()=>document.activeElement?.closest("#aiwa-mega-panel-work"));
      await page.keyboard.press("Escape");
      assert.equal(await trigger.getAttribute("aria-expanded"),"false");
      assert.equal(await trigger.evaluate(el=>document.activeElement===el),true);
      if(path==="/services/development"){
       assert.equal(await header.locator('.aiwa-mega__trigger[data-current]').count(),1);
       assert.equal(await header.locator('[aria-controls="aiwa-mega-panel-development"]').getAttribute("data-current"),"true");
      }
     }else{
      const toggle=header.getByRole("button",{name:"Open navigation"});
      await toggle.click();
      const mobile=header.locator(".aiwa-mega-mobile");
      assert.equal(await mobile.getAttribute("aria-hidden"),"false");
      const work=mobile.locator('[aria-controls="aiwa-mobile-group-work"]');
      if(await work.getAttribute("aria-expanded")!=="true")await work.click();
      assert.equal(await mobile.locator("#aiwa-mobile-group-work a").first().isVisible(),true);
      await page.keyboard.press("Escape");
      assert.equal(await toggle.getAttribute("aria-expanded"),"false");
      await page.waitForFunction(()=>document.body.style.overflow!=="hidden");
      if(viewport.width<768){
       const accordion=page.locator(".aiwa-footer__accordion").first();
       await accordion.scrollIntoViewIfNeeded();
       const panel=page.locator("#"+await accordion.getAttribute("aria-controls"));
       await accordion.click();assert.equal(await accordion.getAttribute("aria-expanded"),"false");assert.equal(await panel.isVisible(),false);
       await accordion.press("Enter");assert.equal(await accordion.getAttribute("aria-expanded"),"true");
      }
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,path+" horizontal overflow");
     await page.evaluate(()=>scrollTo(0,0));
     await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
     await page.screenshot({path:evidence+"/"+(path==="/"?"home":path.slice(1).replaceAll("/","-"))+"-"+theme+"-"+viewport.width+".png",animations:"disabled"});
    }
    assert.deepEqual(errors,[],theme+" navigation errors");
   }finally{await context.close();}
  }
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();
   for(const slug of serviceSlugs){
    await page.goto(base+"/services/"+slug,{waitUntil:"domcontentloaded"});
    const links=await page.locator('[data-context-navigation] nav[aria-label="Related destinations"] a').evaluateAll(a=>a.map(l=>l.getAttribute("href")));
    assert.deepEqual(links,serviceContext(slug).map(l=>l.href),slug+" contextual route links");
    assert.equal(await page.locator("[data-service-shop] .svc-shop__card").count(),3,slug+" shop services");
   }
   for(const division of ["development","creatives","campaigns"]){
    await page.goto(base+"/portfolio/"+division,{waitUntil:"domcontentloaded"});
    const links=await page.locator('[data-context-navigation] nav[aria-label="Related destinations"] a').evaluateAll(a=>a.map(l=>l.getAttribute("href")));
    assert.deepEqual(links,divisionContext(division).map(l=>l.href));
   }
   await page.goto(base+"/products",{waitUntil:"domcontentloaded"});
   const offering=page.locator('.ia-directory__nav a[href="/products/saas?offering=menu-minute#saas-products"]');
   await offering.click();
   await page.waitForURL("**/products/saas?offering=menu-minute#saas-products");
   await page.waitForFunction(()=>document.querySelector('.saas-explorer__detail h3')?.textContent==="MenuMinute");
   assert.equal(await page.locator('.saas-explorer__detail a[href="/work/menu-minute"]').count(),1);
   await page.goBack();await page.waitForURL("**/products");
   await page.goForward();await page.waitForURL("**/products/saas?offering=menu-minute#saas-products");
   await page.waitForFunction(()=>document.querySelector('.saas-explorer__detail h3')?.textContent==="MenuMinute");
   await page.goto(base+"/work/menu-minute",{waitUntil:"domcontentloaded"});
   assert.equal(await page.locator('main a[href="/products/saas?offering=menu-minute#saas-products"]').count(),1,"reciprocal offering link");
  }finally{await context.close();}
  await require("./f2-design-contract.cjs")(browser,base);
 }finally{await browser.close();}
 console.log("F1 navigation browser contract passed");

})().catch(e=>{console.error(e);process.exitCode=1});
