/* Shop QA: catalog, basket behaviour, responsive/theme safety. API calls are mocked; Paymob is never contacted. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const {mkdirSync}=require("node:fs");
const reviewDir="test-artifacts/shop-media";
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const KEY="aiwa-shop-basket-v1";
const hydrated=page=>page.locator('.shop-basket[data-hydrated="true"]').waitFor();
(async()=>{
 const {catalogueRecords}=await import("../src/lib/shop/catalogue.generated.ts");
 const {productMediaSlugs}=await import("../src/lib/shop/product-media.ts");
 const byId=new Map(catalogueRecords.map(item=>[item.id,item]));
 mkdirSync(reviewDir,{recursive:true});
 const mediaFailures=[];
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"],...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 try{
  // Responsive + theme sweep
  for(const [width,height] of [[320,700],[390,844],[768,900],[1024,900],[1440,900]]) for(const scheme of ["light","dark"]){
   const tag=width+" "+scheme;
   const context=await browser.newContext({viewport:{width,height},colorScheme:scheme,reducedMotion:"reduce"});
   await context.addInitScript(t=>localStorage.setItem("theme",t),scheme);
   const page=await context.newPage();const errors=[];
   page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(origin+"/shop/",{waitUntil:"load"});
   await page.locator(`html.${scheme}`).waitFor();
   assert.equal(await page.locator("h1").count(),1,tag+": one h1");
   assert.equal((await page.locator("h1").innerText()).replace(/\s+/g," ").trim(),"THE SHOP.",tag+": h1");
   await hydrated(page);
   assert.equal(await page.locator(".shop-item").count(),24,tag+": first page of 24 services");
   assert.match(await page.locator(".shop-count").first().innerText(),/510 services/,tag+": all 510 services counted");
   assert.equal(await page.locator("a[href^='/shop/']:visible, .shop-item h3 a").count()>=24,true,tag+": cards link to product pages");
   assert.equal(await page.locator(".shop-filter .shop-chip").count(),7,tag+": All plus six department chips");
   assert.equal(await page.locator(".shop-filter").evaluate(el=>el.scrollWidth-el.clientWidth),0,tag+": category filter never scrolls sideways");
   await page.locator(".shop-chip",{hasText:"Creative & Production"}).click();
   assert.equal(await page.locator(".shop-filter__row--sub .shop-chip").count(),6,tag+": five categories plus All");
   await page.locator(".shop-filter__row--sub .shop-chip",{hasText:"Photography"}).click();
   assert.equal(await page.locator(".shop-item").count(),21,tag+": Photography has 21 services");
   assert.equal(await page.locator(".shop-group").count(),1,tag+": one category shown");
   assert.match(page.url(),/category=photography/,tag+": filter state is shareable");
   await page.locator(".shop-filter__clear").click();
   assert.equal(await page.locator(".shop-item").count(),24,tag+": cleared back to the first page");
   await page.locator(".shop-more .shop-back").click();
   assert.equal(await page.locator(".shop-item").count(),48,tag+": show more adds a page");
   assert.equal(await page.locator('.shop-thumb[aria-hidden="true"]').count(),48,tag+": artwork is decorative");
   const media=await page.locator(".shop-item").evaluateAll(cards=>cards.map(card=>{
    const thumb=card.querySelector(".shop-thumb"),img=thumb?.querySelector("img");
    return {slug:card.dataset.itemSlug,kind:thumb?.dataset.media,src:img?.getAttribute("src"),alt:img?.getAttribute("alt"),transition:img?getComputedStyle(img).transitionDuration:null};
   }));
   for(const m of media){
    const bespoke=productMediaSlugs.includes(m.slug);
    assert.equal(m.kind,bespoke?"product":"category",tag+": correct media kind for "+m.slug);
    if(bespoke) assert.equal(m.src,"/media/shop/products/"+m.slug+".webp",tag+": canonical product artwork");
    assert.equal(m.alt,"",tag+": decorative media has no redundant alternative text");
    assert.ok(m.transition?.split(",").every(value=>parseFloat(value)===0),tag+": image reduced motion");
   }
   const chat=page.locator("a.shop-add--chat").first();
   assert.match(await chat.getAttribute("href"),/^https:\/\/wa\.me\/96896138461\?text=Hello%20Aiwa/,tag+": WhatsApp link with drafted message");
   assert.equal(await chat.getAttribute("target"),"_blank");assert.match(await chat.getAttribute("rel"),/noopener/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,tag+": no horizontal overflow");
   for(const b of await page.locator(".shop-add").all()){assert.ok((await b.boundingBox()).height>=44,tag+": touch-friendly add button");}
   await page.keyboard.press("Tab");
   await page.locator(".shop-add").first().focus();
   assert.notEqual(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),"none",tag+": visible focus");
   assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running").length),0,tag+": reduced motion has no running animations");
   assert.deepEqual(errors,[],tag+": no page errors");
   const firstImage=page.locator(".shop-thumb img").first();
   await firstImage.scrollIntoViewIfNeeded();
   await firstImage.evaluate(img=>img.decode()).catch(error=>mediaFailures.push(tag+": "+error.message));
   await page.screenshot({path:reviewDir+"/"+width+"-"+scheme+".png",animations:"disabled"});
   if(width===1440 && scheme==="dark"){
    const decoded=await page.locator('.shop-thumb[data-media="product"] img').evaluateAll(async images=>Promise.all(images.map(async img=>{
     try { img.loading="eager"; await img.decode(); return {src:img.getAttribute("src"),width:img.naturalWidth,height:img.naturalHeight}; }
     catch { return {src:img.getAttribute("src"),width:0,height:0}; }
    })));
    for(const result of decoded) if(result.width!==1600 || result.height!==700) mediaFailures.push("Invalid or missing exported product artwork: "+result.src);
    const search=page.getByRole("searchbox",{name:"Search services"});
    await search.fill("logo design");
    const matching=catalogueRecords.filter(i=>(i.title+" "+i.summary+" "+i.category).toLowerCase().includes("logo design")).map(i=>i.id).sort();
    await page.waitForFunction(count=>document.querySelectorAll(".shop-item").length===count,matching.length);
    assert.deepEqual((await page.locator(".shop-item").evaluateAll(cards=>cards.map(card=>card.dataset.itemId))).sort(),matching,"search preserves catalogue mapping");
    await search.fill("");
    await page.getByRole("button",{name:"Buy online",exact:true}).click();
    await page.waitForFunction(()=>document.querySelectorAll(".shop-item").length===24);
    assert.equal(await page.locator('.shop-item[data-mode="checkout"] .shop-thumb img').count(),24);
    await page.getByRole("button",{name:"Via WhatsApp",exact:true}).click();
    await page.waitForFunction(()=>document.querySelectorAll(".shop-item").length===24);
    assert.equal(await page.locator('.shop-item[data-mode="whatsapp"] .shop-thumb img').count(),24);
    await page.getByRole("button",{name:"All",exact:true}).click();
    await page.waitForFunction(()=>document.querySelectorAll(".shop-item").length===24);
   }
   await context.close();
  }
  // Labelled contact sheet is review evidence, not automated aesthetic approval.
  const sheet=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  try{
   await sheet.setContent('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shop media contact sheet</title><style>*{box-sizing:border-box}body{margin:0;background:#171716;color:#f5f5f3;font:14px system-ui;padding:24px}main{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}h1{font-size:24px;margin:0 0 16px}figure{margin:0;background:#252524;padding:8px}img{display:block;width:100%;aspect-ratio:16/7;object-fit:cover;background:#111}figcaption{padding-top:8px;min-height:38px}</style></head><body><h1>Signal Collage — launch product artwork</h1><main></main></body></html>');
   await sheet.evaluate(async ({records,base})=>{
    const grid=document.querySelector("main");
    const images=records.map(record=>{
     const figure=document.createElement("figure"),img=document.createElement("img"),caption=document.createElement("figcaption");
     img.src=base+"/media/shop/products/"+record.slug+".webp";img.alt="";
     caption.textContent=record.title;figure.append(img,caption);grid.append(figure);
     return img;
    });
    await Promise.allSettled(images.map(img=>img.decode()));
   },{records:catalogueRecords.filter(record=>productMediaSlugs.includes(record.slug)),base:origin});
   await sheet.screenshot({path:reviewDir+"/contact-sheet.png",fullPage:true,animations:"disabled"});
  }finally{await sheet.close();}

  // Regression: normal motion must never hide cards, even if observer delivery stalls.
  for(const stalled of [false,true]){
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
   if(stalled) await ctx.addInitScript(()=>{
    const Native=window.IntersectionObserver;
    window.IntersectionObserver=class extends Native {
     observe(target){if(!target.matches(".shop-item")) super.observe(target);}
    };
   });
   const p=await ctx.newPage();
   const assertCards=async(count,label)=>{
    await hydrated(p);
    assert.equal(await p.locator(".shop-item").count(),count,label+": count");
    const hidden=await p.locator(".shop-item").evaluateAll(cards=>cards.filter(el=>{
     const style=getComputedStyle(el);
     return Number(style.opacity)<0.99||style.visibility!=="visible"||style.display==="none";
    }).map(el=>el.dataset.itemId));
    assert.deepEqual(hidden,[],label+": all cards visually available");
   };
   await p.goto(origin+"/shop/",{waitUntil:"load"});
   await assertCards(24,"direct entry");
   await p.reload({waitUntil:"load"});
   await assertCards(24,"hard refresh");
   await p.locator(".shop-item h3 a").first().click();
   await p.waitForURL(/\/shop\/[^/?]+\/?$/);
   await p.goBack({waitUntil:"load"});
   await assertCards(24,"back navigation");
   await p.locator(".shop-chip",{hasText:"Creative & Production"}).click();
   await p.locator(".shop-filter__row--sub .shop-chip",{hasText:"Photography"}).click();
   await assertCards(21,"category filter");
   await p.locator(".shop-filter__clear").click();
   await p.locator(".shop-more .shop-back").click();
   await assertCards(48,"load more");
   await ctx.close();
  }
  // Product pages: one static page per service, buyable and shareable.
  {
   const ctx=await browser.newContext({viewport:{width:390,height:844}});const pp=await ctx.newPage();
   await pp.goto(origin+"/shop/logo-design",{waitUntil:"load"});await hydrated(pp).catch(()=>{});
   assert.equal(await pp.locator("h1").count(),1,"product: one h1");
   assert.match(await pp.locator("h1").innerText(),/LOGO DESIGN/);
   assert.match(await pp.locator(".shop-product__price").innerText(),/OMR 65\.000/);
   assert.equal(await pp.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,"product: no horizontal overflow");
   await pp.locator(".shop-product__cta").click();
   await pp.locator(".shop-product__basket").waitFor();
   const quote=await ctx.newPage();await quote.goto(origin+"/shop/product-photography",{waitUntil:"load"});
   assert.ok(await quote.locator(".shop-product__cta").count()===1,"product: call to action present");
   const missing=await ctx.newPage();const r=await missing.goto(origin+"/shop/not-a-service",{waitUntil:"load"});
   assert.equal(r.status(),404,"unknown product is a 404");
   await ctx.close();
  }
  // Service pages: three featured shop services and a filtered "view all" link per division.
  {
   const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});const sp=await ctx.newPage();
   for(const [slug,word,query] of [["development","development","department=development"],["it-support","IT support","department=business-technology"],["marketing","marketing","department=marketing-and-growth"],["events","events","department=events-and-physical-media"],["branding","branding","category=branding-and-identity"],["creative-production","creative","category=graphic-and-creative-design,photography,video-and-film-production,audio-animation-and-motion"]]){
    await sp.goto(origin+"/services/"+slug,{waitUntil:"load"});
    const strip=sp.locator(".svc-shop");
    assert.equal(await strip.count(),1,slug+": shop strip present");
    assert.equal(await strip.locator(".svc-shop__card").count(),3,slug+": three featured services");
    const all=strip.locator(".svc-shop__all");
    assert.equal((await all.innerText()).trim(),`View all ${word} services`,slug+": link text");
    assert.equal(await all.getAttribute("href"),"/shop?"+query,slug+": link target");
    assert.equal(await sp.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,slug+": no horizontal overflow");
   }
   await sp.goto(origin+"/services/creative-production",{waitUntil:"load"});
   await sp.locator(".svc-shop__all").click();
   await sp.waitForURL(/\/shop\/?\?category=/);
   await hydrated(sp);
   assert.match(await sp.locator(".shop-filter__active").innerText(),/Graphic & Creative Design, Photography, Video & Film Production, Audio, Animation & Motion/,"multi-category filter applied");
   assert.equal(await sp.locator(".shop-chip[aria-pressed='true']").count(),4,"four category chips selected");
   assert.equal(await sp.locator(".shop-chip",{hasText:"Branding & Identity"}).getAttribute("aria-pressed"),"false","branding not selected");
   assert.match(await sp.locator(".shop-count").first().innerText(),/97 services/,"97 creative services without branding");
   await ctx.close();
  }
  // Basket behaviour
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await context.newPage();
  await page.goto(origin+"/shop/",{waitUntil:"load"});
  await hydrated(page);
  await page.evaluate(k=>localStorage.removeItem(k),KEY);
  await page.reload({waitUntil:"load"});
  await hydrated(page);
  const item=id=>page.locator(`.shop-item[data-item-id="${id}"]`);
  assert.equal(await page.locator(".shop-basket__line").count(),0,"empty basket");
  assert.equal(await page.locator("a.shop-checkout-link").count(),0,"no checkout link when empty");
  await page.fill("#shop-search","Google Business Profile setup");
  await item("AMG-SE-011").locator(".shop-add").click();
  await item("AMG-SE-011").locator(".shop-add").click();
  assert.equal((await page.locator("[data-basket-count]").first().innerText()).trim(),"2","count");
  assert.equal((await page.locator("[data-basket-total]").first().innerText()).trim(),"OMR 84.000","total includes 5% VAT on OMR 80.000");
  assert.equal((await page.locator("[data-basket-subtotal]").first().innerText()).trim(),"OMR 80.000","subtotal");
  assert.equal((await page.locator("[data-basket-vat]").first().innerText()).trim(),"OMR 4.000","VAT");
  assert.equal(await page.locator("a.shop-checkout-link").getAttribute("href"),"/shop/checkout","checkout link");
  // max quantity respected
  await page.fill("#shop-search","Landing page development");
  for(let n=0;n<5;n++) await item("AMG-WB-006").locator(".shop-add").click();
  assert.ok(await item("AMG-WB-006").locator(".shop-add").isDisabled(),"add disabled at max");
  assert.equal(await page.locator('.shop-basket__line[data-line-id="AMG-WB-006"] input').inputValue(),"5");
  // stepper and manual quantity
  await page.locator('.shop-basket__line[data-line-id="AMG-SE-011"] .shop-qty__inc').click();
  assert.equal(await page.locator('.shop-basket__line[data-line-id="AMG-SE-011"] input').inputValue(),"3");
  await page.locator('.shop-basket__line[data-line-id="AMG-SE-011"] input').fill("999");
  await page.locator('.shop-basket__line[data-line-id="AMG-SE-011"] input').blur();
  assert.equal(await page.locator('.shop-basket__line[data-line-id="AMG-SE-011"] input').inputValue(),"5","clamped to max");
  // reload keeps basket
  await page.reload({waitUntil:"load"});
  await hydrated(page);
  assert.equal(await page.locator(".shop-basket__line").count(),2,"basket survives reload");
  // remove
  await page.locator('.shop-basket__line[data-line-id="AMG-WB-006"] .shop-basket__remove').click();
  assert.equal(await page.locator(".shop-basket__line").count(),1);
  await context.close();
  // Stale basket: unknown id dropped with a visible notice
  const ctx2=await browser.newContext({viewport:{width:1440,height:900}});
  await ctx2.addInitScript(([k])=>{ if(!sessionStorage.getItem("seeded")){localStorage.setItem(k,JSON.stringify([{id:"gone",qty:1},{id:"AMG-SE-011",qty:1},{id:"AMG-BR-001",qty:-4}]));sessionStorage.setItem("seeded","1");} },[KEY]);
  const p2=await ctx2.newPage();
  await p2.goto(origin+"/shop/",{waitUntil:"load"});
  await hydrated(p2);
  assert.equal(await p2.locator(".shop-basket__line").count(),1,"stale lines dropped");
  assert.match(await p2.locator(".shop-notice").innerText(),/no longer available|removed/i,"notice shown");
  await ctx2.close();
  // ---- Checkout (API mocked) ----
  const seed=(ctx,lines)=>ctx.addInitScript(([k,v])=>{ if(!sessionStorage.getItem("seeded")){localStorage.setItem(k,v);sessionStorage.setItem("seeded","1");} },[KEY,JSON.stringify(lines)]);
  const fillValid=async page=>{
   await page.getByLabel("Full name",{exact:true}).fill("Sara Al Balushi");
   await page.getByLabel("Email",{exact:true}).fill("sara@example.com");
   await page.getByLabel("Phone",{exact:true}).fill("+968 9000 0000");
   await page.getByLabel(/note for our team/i).fill("Please call after 5pm");
  };
  { // empty basket -> empty state, no form
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   const p=await c.newPage();
   await p.goto(origin+"/shop/checkout/",{waitUntil:"load"});
   await p.getByText(/basket is empty/i).waitFor();
   assert.equal(await p.locator("form").count(),0,"no form when basket empty");
   assert.equal(await p.locator('a[href="/shop"]').count()>=1,true,"link back to shop");
   await c.close();
  }
  { // validation blocks submit; success sends only ids/qty; double click sends one request
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await seed(c,[{id:"AMG-SE-011",qty:2},{id:"AMG-WB-006",qty:1}]);
   const p=await c.newPage();const requests=[];
   await p.route("**/api/checkout",async route=>{requests.push(route.request().postDataJSON());await new Promise(r=>setTimeout(r,400));await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({checkoutUrl:origin+"/__paymob_mock?cs=1",ref:"AIWA-ABCDEFGHIJ"})});});
   await p.route("**/__paymob_mock*",route=>route.fulfill({status:200,contentType:"text/html",body:"<h1>PAYMOB MOCK</h1>"}));
   await p.goto(origin+"/shop/checkout/",{waitUntil:"load"});
   await p.locator("form").waitFor();
   assert.equal(await p.locator(".shop-basket__line").count(),2,"summary shows basket");
   await p.getByLabel("Full name",{exact:true}).fill("Sara");
   await p.getByLabel("Email",{exact:true}).fill("not-an-email");
   await p.getByLabel("Phone",{exact:true}).fill("+968 9000 0000");
   await p.getByRole("button",{name:/pay/i}).click();
   assert.equal(requests.length,0,"invalid form sends nothing");
   assert.equal(await p.getByLabel("Email",{exact:true}).getAttribute("aria-invalid"),"true");
   const ids=(await p.getByLabel("Email",{exact:true}).getAttribute("aria-describedby")||"").split(" ").filter(Boolean);
   const described=await Promise.all(ids.map(id=>p.locator("#"+id).innerText()));
   assert.ok(described.some(t=>/valid email/i.test(t)),"error linked with aria-describedby");
   await fillValid(p);
   const pay=p.getByRole("button",{name:/pay/i});
   await pay.dblclick();
   await p.waitForURL(/__paymob_mock/);
   assert.equal(requests.length,1,"double submit sends one request");
   assert.deepEqual(Object.keys(requests[0]).sort(),["customer","items"]);
   assert.deepEqual(requests[0].items,[{id:"AMG-SE-011",qty:2},{id:"AMG-WB-006",qty:1}],"only ids and quantities");
   assert.equal(requests[0].customer.email,"sara@example.com");
   assert.equal(JSON.stringify(requests[0]).includes("Baisa"),false,"no prices sent");
   await c.close();
  }
  { // server error is shown and the form stays usable
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await seed(c,[{id:"AMG-SE-011",qty:1}]);
   const p=await c.newPage();
   await p.route("**/api/checkout",route=>route.fulfill({status:502,contentType:"application/json",body:JSON.stringify({error:"We could not start the payment. Please try again in a moment."})}));
   await p.goto(origin+"/shop/checkout/",{waitUntil:"load"});
   await p.locator("form").waitFor();
   await fillValid(p);
   await p.getByRole("button",{name:/pay/i}).click();
   await p.locator('.shop-form-error[role="alert"]').waitFor();
   assert.match(await p.locator('.shop-form-error[role="alert"]').innerText(),/could not start the payment/);
   assert.equal(await p.getByRole("button",{name:/pay/i}).isDisabled(),false,"retry possible");
   await c.close();
  }
  // ---- Thanks page (API mocked) ----
  const thanks=async (statuses,own=false,query="?ref=AIWA-ABCDEFGHIJ")=>{
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await seed(c,[{id:"AMG-SE-011",qty:1}]);
   if(own) await c.addInitScript(()=>{sessionStorage.setItem("aiwa-shop-last-ref","AIWA-ABCDEFGHIJ");});
   const p=await c.newPage();let n=0;
   await p.route("**/api/order-status*",route=>{const st=statuses[Math.min(n++,statuses.length-1)];route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({status:st,totalBaisa:5000,items:[{title:"100 tool credits",qty:1}]})});});
   await p.goto(origin+"/shop/thanks/"+query,{waitUntil:"load"});
   return {c,p};
  };
  {
   const {c,p}=await thanks(["pending","paid"],true);
   await p.getByText(/confirming your payment/i).waitFor();
   await p.getByText(/payment received/i).waitFor({timeout:10000});
   assert.ok((await p.locator("main").innerText()).includes("AIWA-ABCDEFGHIJ"),"reference shown");
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),KEY),"[]","basket cleared once paid");
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,"no overflow");
   assert.equal(await p.locator('.shop-hero__field[aria-hidden="true"]').count(),1,"decorative hero field present and hidden from AT");
   await c.close();
  }
  {
   // An old receipt link (no matching session reference) must not empty the basket.
   const {c,p}=await thanks(["paid"]);
   await p.getByText(/payment received/i).waitFor();
   assert.notEqual(await p.evaluate(k=>localStorage.getItem(k),KEY),"[]","basket kept when opening an old receipt link");
   await c.close();
  }
  {
   // Paymob's redirect carries our reference as merchant_order_id.
   const {c,p}=await thanks(["paid"],false,"?merchant_order_id=AIWA-ABCDEFGHIJ&success=true");
   await p.getByText(/payment received/i).waitFor();
   await c.close();
  }
  {
   // Malformed references are ignored, not sent to the API.
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   const p=await c.newPage();let hit=0;
   await p.route("**/api/order-status*",route=>{hit++;route.fulfill({status:404,body:"{}"});});
   await p.goto(origin+"/shop/thanks/?ref=%3Cscript%3E",{waitUntil:"load"});
   await p.getByText(/could not find an order reference/i).waitFor();
   assert.equal(hit,0,"no API call for a malformed ref");
   await c.close();
  }
  {
   // Still pending after all polls: tell the customer, do not spin forever.
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await c.addInitScript(()=>{sessionStorage.setItem("aiwa-shop-last-ref","AIWA-ABCDEFGHIJ");});
   const p=await c.newPage();
   await p.route("**/api/order-status*",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({status:"pending",totalBaisa:5000,items:[{title:"100 tool credits",qty:1}]})}));
   await p.clock.install();
   await p.goto(origin+"/shop/thanks/?ref=AIWA-ABCDEFGHIJ",{waitUntil:"load"});
   await p.getByText(/confirming your payment/i).waitFor();
   for(let i=0;i<25;i++) await p.clock.runFor(3100);
   await p.getByText(/still confirming your payment/i).waitFor({timeout:5000});
   await c.close();
  }
  {
   const {c,p}=await thanks(["failed"]);
   await p.getByText(/payment was not completed/i).waitFor();
   assert.notEqual(await p.evaluate(k=>localStorage.getItem(k),KEY),"[]","basket kept when payment failed");
   assert.equal(await p.locator('a[href="/shop/checkout"]').count()>=1,true,"retry link");
   await c.close();
  }
  {
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   const p=await c.newPage();
   await p.goto(origin+"/shop/thanks/",{waitUntil:"load"});
   await p.getByText(/order reference/i).first().waitFor();
   assert.equal(await p.locator('a[href="/shop"]').count()>=1,true,"link to shop without ref");
   await c.close();
  }
  // ---- Intake page (API mocked) ----
  {
   const c=await browser.newContext({viewport:{width:390,height:800}});
   const p=await c.newPage();const posts=[];
   await p.route("**/api/intake*",async route=>{
    if(route.request().method()==="POST"){posts.push(route.request().postDataJSON());return route.fulfill({status:200,contentType:"application/json",body:"{\"ok\":true}"});}
    return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ref:"AIWA-ABCDEFGHIJ",submitted:false,items:[{id:"AMG-SE-011",title:"Google Business Profile setup",qty:1,requirements:"Business name, address and category",timeline:"3 days"}]})});
   });
   await p.goto(origin+"/shop/intake/?ref=AIWA-ABCDEFGHIJ&t="+"a".repeat(40),{waitUntil:"load"});
   await p.locator("form").waitFor();
   assert.equal(await p.locator("h1").count(),1);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,"intake: no overflow at 390");
   assert.match(await p.locator(".shop-field__hint").first().innerText(),/Business name, address and category/,"requirements shown as the hint");
   await p.getByRole("button",{name:/send to the team/i}).click();
   assert.equal(posts.length,0,"empty form sends nothing");
   assert.match(await p.locator('#intake-error[role="alert"]').innerText(),/business name/i);
   await p.getByLabel("Business or brand name").fill("Acme LLC");
   await p.getByRole("button",{name:/send to the team/i}).click();
   assert.match(await p.locator('#intake-error[role="alert"]').innerText(),/answer at least one question/i);
   await p.locator("#intake-AMG-SE-011").fill("Name: Acme");
   await p.getByRole("button",{name:/send to the team/i}).click();
   await p.getByText(/our team has your brief/i).waitFor();
   assert.equal(posts.length,1);assert.equal(posts[0].t,"a".repeat(40));assert.equal(posts[0].answers.items[0].answer,"Name: Acme");
   await c.close();
   const c2=await browser.newContext({viewport:{width:390,height:800}});
   const p2=await c2.newPage();
   await p2.route("**/api/intake*",route=>route.fulfill({status:404,contentType:"application/json",body:"{}"}));
   await p2.goto(origin+"/shop/intake/?ref=AIWA-ABCDEFGHIJ&t=bad",{waitUntil:"load"});
   await p2.getByText(/link is not valid/i).waitFor();
   await c2.close();
  }
  assert.deepEqual(mediaFailures,[],"all exported product artwork must decode at the canonical size");
  console.log("SHOP_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
