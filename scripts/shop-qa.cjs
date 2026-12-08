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
   await seed(c,[{id:"credits-100",qty:2},{id:"email-domain-setup",qty:1}]);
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
   assert.deepEqual(requests[0].items,[{id:"credits-100",qty:2},{id:"email-domain-setup",qty:1}],"only ids and quantities");
   assert.equal(requests[0].customer.email,"sara@example.com");
   assert.equal(JSON.stringify(requests[0]).includes("Baisa"),false,"no prices sent");
   await c.close();
  }
  { // server error is shown and the form stays usable
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await seed(c,[{id:"credits-100",qty:1}]);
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
  const thanks=async(statuses,{clear=true}={})=>{
   const c=await browser.newContext({viewport:{width:1280,height:900}});
   await seed(c,[{id:"credits-100",qty:1}]);
   const p=await c.newPage();let n=0;
   await p.route("**/api/order-status*",route=>{const st=statuses[Math.min(n++,statuses.length-1)];route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({status:st,totalBaisa:5000,items:[{title:"100 tool credits",qty:1}]})});});
   await p.goto(origin+"/shop/thanks/?ref=AIWA-ABCDEFGHIJ",{waitUntil:"load"});
   return {c,p};
  };
  {
   const {c,p}=await thanks(["pending","paid"]);
   await p.getByText(/confirming your payment/i).waitFor();
   await p.getByText(/payment received/i).waitFor({timeout:10000});
   assert.ok((await p.locator("main").innerText()).includes("AIWA-ABCDEFGHIJ"),"reference shown");
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),KEY),"[]","basket cleared once paid");
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,"no overflow");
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
  console.log("SHOP_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
