/* Shop QA: catalog, basket behaviour, responsive/theme safety. API calls are mocked; Paymob is never contacted. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const KEY="aiwa-shop-basket-v1";
const hydrated=page=>page.locator('.shop-basket[data-hydrated="true"]').waitFor();
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // Responsive + theme sweep
  for(const [width,height] of [[320,700],[390,844],[1440,900]]) for(const scheme of ["light","dark"]){
   const tag=width+" "+scheme;
   const context=await browser.newContext({viewport:{width,height},colorScheme:scheme,reducedMotion:"reduce"});
   await context.addInitScript(t=>localStorage.setItem("theme",t),scheme);
   const page=await context.newPage();const errors=[];
   page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(origin+"/shop/",{waitUntil:"load"});
   await page.locator(`html.${scheme}`).waitFor();
   assert.equal(await page.locator("h1").count(),1,tag+": one h1");
   assert.equal((await page.locator("h1").innerText()).replace(/\s+/g," ").trim(),"THE SHOP.",tag+": h1");
   assert.ok(await page.locator(".shop-item").count()>=9,tag+": catalog items");
   for(const kind of ["service","email","credits"]) assert.ok(await page.locator(`.shop-group[data-kind="${kind}"] .shop-item`).count()>=1,tag+": group "+kind);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,tag+": no horizontal overflow");
   for(const b of await page.locator(".shop-add").all()){assert.ok((await b.boundingBox()).height>=44,tag+": touch-friendly add button");}
   await page.locator(".shop-add").first().focus();
   assert.notEqual(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),"none",tag+": visible focus");
   assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running").length),0,tag+": reduced motion has no running animations");
   assert.deepEqual(errors,[],tag+": no page errors");
   await context.close();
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
  await item("credits-100").locator(".shop-add").click();
  await item("credits-100").locator(".shop-add").click();
  assert.equal((await page.locator("[data-basket-count]").first().innerText()).trim(),"2","count");
  assert.equal((await page.locator("[data-basket-total]").first().innerText()).trim(),"OMR 10.000","total");
  assert.equal(await page.locator("a.shop-checkout-link").getAttribute("href"),"/shop/checkout","checkout link");
  // max quantity respected
  await item("email-domain-setup").locator(".shop-add").click();
  assert.ok(await item("email-domain-setup").locator(".shop-add").isDisabled(),"add disabled at max");
  assert.equal(await page.locator('.shop-basket__line[data-line-id="email-domain-setup"] input').inputValue(),"1");
  // stepper and manual quantity
  await page.locator('.shop-basket__line[data-line-id="credits-100"] .shop-qty__inc').click();
  assert.equal(await page.locator('.shop-basket__line[data-line-id="credits-100"] input').inputValue(),"3");
  await page.locator('.shop-basket__line[data-line-id="credits-100"] input').fill("999");
  await page.locator('.shop-basket__line[data-line-id="credits-100"] input').blur();
  assert.equal(await page.locator('.shop-basket__line[data-line-id="credits-100"] input').inputValue(),"20","clamped to max");
  // reload keeps basket
  await page.reload({waitUntil:"load"});
  await hydrated(page);
  assert.equal(await page.locator(".shop-basket__line").count(),2,"basket survives reload");
  // remove
  await page.locator('.shop-basket__line[data-line-id="email-domain-setup"] .shop-basket__remove').click();
  assert.equal(await page.locator(".shop-basket__line").count(),1);
  await context.close();
  // Stale basket: unknown id dropped with a visible notice
  const ctx2=await browser.newContext({viewport:{width:1440,height:900}});
  await ctx2.addInitScript(([k])=>{ if(!sessionStorage.getItem("seeded")){localStorage.setItem(k,JSON.stringify([{id:"gone",qty:1},{id:"credits-100",qty:1},{id:"credits-500",qty:-4}]));sessionStorage.setItem("seeded","1");} },[KEY]);
  const p2=await ctx2.newPage();
  await p2.goto(origin+"/shop/",{waitUntil:"load"});
  await hydrated(p2);
  assert.equal(await p2.locator(".shop-basket__line").count(),1,"stale lines dropped");
  assert.match(await p2.locator(".shop-notice").innerText(),/no longer available|removed/i,"notice shown");
  await ctx2.close();
  console.log("SHOP_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
