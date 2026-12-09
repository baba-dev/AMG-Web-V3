/** Aiwa Contact — hero + scroll-driven ogl contact console: responsive, functional and static-export QA. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const { chromium }=require("playwright");
const base=process.env.AIWA_TEST_URL||"http://127.0.0.1:4173";
const dir="test-artifacts/contact-page";
const widths=[[1920,1080],[1440,900],[1280,800],[950,800],[768,850],[430,932],[390,844],[360,800],[320,700]];
const requireIt=(value,msg)=>assert.ok(value,msg);
const launch={headless:true,args:["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]};
fs.mkdirSync(dir,{recursive:true});
const pick=(page,id)=>page.locator(`label.cs-channel:has(input[data-channel="${id}"])`);
(async()=>{
 const browser=await chromium.launch(launch);
 try{
  // Responsive matrix, both themes, reduced motion (everything must be visible and stable without animation).
  for(const theme of ["dark","light"]) for(const [width,height] of widths){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce",colorScheme:theme});
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   await page.addInitScript(t=>localStorage.setItem("theme",t),theme);
   const response=await page.goto(base+"/contact",{waitUntil:"domcontentloaded",timeout:45000});
   requireIt(response?.ok(),width+": contact route should load");
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>document.querySelector("[data-contact-page]")?.dataset.contactMotion==="reduced");
   await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme);
   await page.waitForFunction(()=>document.querySelector("[data-contact-console]")?.dataset.csMotion==="reduced");
   const typography=await page.evaluate(()=>{
     const style=s=>getComputedStyle(document.querySelector(s));
     return {
       display:[".contact-signal h1",".cs-head h2",".cs-chapter__t",".cs-channel strong",".cs-hud__word strong"].map(s=>style(s).fontFamily),
       body:[".cs-lede",".cs-channel__hook",".cs-field > label"].map(s=>style(s).fontFamily).slice(0,2),
       emphasis:[".cs-head h2 em",".cs-chapter__t em"].map(s=>{const c=style(s);return {family:c.fontFamily,weight:c.fontWeight,style:c.fontStyle};}),
       mono:style(".cs-eyebrow").fontFamily,
     };
   });
   requireIt(typography.display.every(f=>/anton/i.test(f)),width+": display font drift "+JSON.stringify(typography));
   requireIt(typography.body.every(f=>/space[_ ]?grotesk/i.test(f)),width+": body font drift");
   requireIt(typography.emphasis.every(f=>/barlow/i.test(f.family)&&f.weight==="900"&&f.style==="italic"),width+": emphasis drift");
   requireIt(/geist.*mono/i.test(typography.mono),width+": metadata drift");
   const structure=await page.evaluate(()=>{
    const hero=document.querySelector(".contact-signal");
    const links=[...document.querySelectorAll(".contact-signal__cta")];
    return {
     overflow:document.documentElement.scrollWidth-window.innerWidth,
     title:document.title,
     heroHeight:hero?.getBoundingClientRect().height,
     heroBackground:hero?getComputedStyle(hero).backgroundColor:"",
     heroCount:links.length,
     imageCount:document.querySelectorAll(".muscat-signal image").length,
     channels:document.querySelectorAll('input[name="channel"]').length,
     chapters:document.querySelectorAll("[data-cs-chapter]").length,
     removed:["#contact-office",".contact-intro",".contact-enquiries",".contact-outro",".contact-office"].filter(s=>document.querySelector(s)),
     phone:!!document.querySelector('.cs-lines a[href="tel:+96896138461"]'),
     mail:!!document.querySelector('.cs-lines a[href="mailto:info@aiwamediagroup.com"]'),
     sales:!!document.querySelector('.cs-lines a[href="mailto:sales@aiwamediagroup.com"]'),
     chat:document.querySelector('.cs-lines a[aria-label^="Chat with Aiwa"]')?.getAttribute("href"),
     directions:!!document.querySelector('.cs-lines a[href^="https://www.google.com/maps/dir/"]'),
     decorative:document.querySelector(".cs-stage__art")?.getAttribute("aria-hidden")==="true"&&document.querySelector(".muscat-signal")?.getAttribute("aria-hidden")==="true",
     pageBackground:getComputedStyle(document.querySelector(".contact-console")).backgroundColor,
    };
   });
   requireIt(structure.overflow<=2,width+": unwanted horizontal scroll "+structure.overflow);
   requireIt(structure.heroHeight>=Math.min(height-83,450),width+": signal hero too short");
   requireIt(structure.heroBackground===(theme==="dark"?"rgb(10, 10, 10)":"rgb(245, 243, 237)"),width+": hero keeps the reference palette");
   requireIt(structure.heroCount===1&&structure.imageCount===1,width+": one hero CTA and geographic layer");
   requireIt(structure.channels===6&&structure.chapters===4,width+": six channels and four chapters");
   assert.deepEqual(structure.removed,[],width+": everything below the hero was replaced by the console");
   requireIt(structure.phone&&structure.mail&&structure.sales&&structure.directions&&structure.chat==="https://wa.link/emp9fe",width+": official direct lines");
   requireIt(structure.decorative,width+": decorative layers hidden from assistive technology");
   requireIt(structure.pageBackground===(theme==="dark"?"rgb(21, 22, 24)":"rgb(244, 243, 239)"),width+": console surface follows the theme "+structure.pageBackground);
   requireIt(await page.locator(".muscat-signal__pulse").first().evaluate(el=>getComputedStyle(el).animationName)==="none",width+": reduced motion stops ambient signals");
   requireIt(await page.locator("[data-cs-chapter]").evaluateAll(n=>n.every(e=>getComputedStyle(e).opacity==="1")),width+": reduced motion shows every chapter fully");
   const header=await page.locator(".aiwa-inner-header").evaluate(el=>el.getBoundingClientRect().height);
   requireIt(width>=1081?header>=75:header>=53,width+": readable sticky nav");
   if(width<=1120){
    await page.getByRole("button",{name:"Open navigation"}).click();
    requireIt(await page.locator("#aiwa-mega-mobile-inner").getAttribute("aria-hidden")==="false",width+": mobile drawer should open");
    await page.keyboard.press("Escape");
    requireIt(await page.locator("#aiwa-mega-mobile-inner").getAttribute("aria-hidden")==="true",width+": Escape closes drawer");
   }
   // Touch targets: every interactive control in the console is at least 44px tall.
   const small=await page.evaluate(()=>[...document.querySelectorAll('.contact-console label.cs-channel,.contact-console label.cs-chip,.contact-console label.cs-slot,.contact-console .cs-send,.contact-console .cs-alt,.contact-console input:not([type=radio]):not([type=checkbox]),.contact-console textarea')].filter(e=>e.getBoundingClientRect().height>0&&e.getBoundingClientRect().height<44).map(e=>e.className));
   assert.deepEqual(small,[],width+": touch targets under 44px");
   await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
   await page.screenshot({path:`${dir}/${theme}-${width}x${height}-hero.png`});
   await page.evaluate(()=>document.getElementById("enquiries").scrollIntoView({behavior:"instant"}));
   await page.screenshot({path:`${dir}/${theme}-${width}x${height}-console.png`});
   await page.evaluate(()=>document.getElementById("cs-4").scrollIntoView({behavior:"instant",block:"center"}));
   await page.screenshot({path:`${dir}/${theme}-${width}x${height}-transmit.png`});
   requireIt(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)<=2,width+": scrolled horizontal overflow");
   requireIt(errors.length===0,width+": browser errors "+errors.join(" | "));
   console.log("CONTACT_RESPONSIVE_PASS",width,height);
   await page.close();
  }

  // Hero choreography is unchanged by the console.
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto(base+"/contact");
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelector(".contact-signal")?.dataset.intro==="playing");
  const score=await page.evaluate(()=>{
    const nodes=[".contact-signal h1>span:first-child",".contact-signal h1>span:last-child",".contact-signal__cta"].map(s=>document.querySelector(s));
    const animations=nodes.map(n=>n.getAnimations()[0]);
    const sample=t=>{animations.forEach(a=>{a.pause();a.currentTime=t});return nodes.map(n=>Number(getComputedStyle(n).opacity));};
    const early=sample(200),mid=sample(1450),late=sample(3000);animations.forEach(a=>a.play());return {early,mid,late};
  });
  requireIt(score.early.every(n=>n<.05),"opening content begins hidden");
  requireIt(score.mid[0]>.95&&score.mid[2]<.05,"headline precedes CTA");
  requireIt(score.late.every(n=>n>.95),"opening resolves to visible content");
  await page.waitForFunction(()=>document.querySelector(".contact-signal")?.dataset.intro==="settled");
  await page.locator(".contact-signal__cta").click();
  requireIt(new URL(page.url()).hash==="#enquiries","primary CTA opens the console");
  await page.close();

  // Console behaviour with motion on: scroll-driven field, channel changes, validation, fallbacks.
  const live=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  const liveErrors=[];
  live.on("pageerror",e=>liveErrors.push(e.message));
  await live.goto(base+"/contact",{waitUntil:"domcontentloaded"});
  await live.waitForFunction(()=>document.querySelector("[data-contact-console]")?.dataset.csMotion==="ready");
  await live.evaluate(()=>document.getElementById("enquiries").scrollIntoView({behavior:"instant"}));
  await live.waitForFunction(()=>document.querySelector("[data-contact-console]")?.dataset.scene==="ready",null,{timeout:15000});
  requireIt(await live.locator(".cs-scene canvas").count()===1,"ogl field mounts one canvas");
  const frames0=Number(await live.locator(".cs-scene").getAttribute("data-frames"));
  await live.waitForTimeout(700);
  requireIt(Number(await live.locator(".cs-scene").getAttribute("data-frames"))>frames0,"field animates while the console is on screen");
  const p0=Number(await live.locator("[data-contact-console]").evaluate(el=>el.style.getPropertyValue("--cs-p")));
  await live.evaluate(()=>window.scrollBy(0,900));
  await live.waitForTimeout(300);
  const p1=Number(await live.locator("[data-contact-console]").evaluate(el=>el.style.getPropertyValue("--cs-p")));
  requireIt(p1>p0,"scroll progress drives the console ("+p0+" -> "+p1+")");
  await live.evaluate(()=>document.querySelector(".contact-signal").scrollIntoView({behavior:"instant"}));
  await live.waitForTimeout(400);
  const parked=Number(await live.locator(".cs-scene").getAttribute("data-frames"));
  await live.waitForTimeout(500);
  requireIt(Number(await live.locator(".cs-scene").getAttribute("data-frames"))===parked,"field stops rendering when offscreen");
  await live.evaluate(()=>document.getElementById("enquiries").scrollIntoView({behavior:"instant"}));

  // Channels: pointer and keyboard (native radio group), field personality and fields follow.
  await pick(live,"meeting").click();
  requireIt(await live.locator("[data-contact-console]").getAttribute("data-channel")==="meeting","picking a card selects the channel");
  await live.locator("#cs-2").scrollIntoViewIfNeeded();
  await live.locator(".cs-chip--day").first().waitFor();
  requireIt(await live.locator(".cs-slot").count()===0,"no times before a day is chosen");
  await live.locator(".cs-chip--day").first().click();
  requireIt(await live.locator(".cs-slot").count()>0,"day reveals Muscat time slots");
  await live.locator(".cs-slot").first().click();
  await live.locator('.cs-chip:has-text("Marketing")').click();
  await pick(live,"project").scrollIntoViewIfNeeded();
  await live.locator('input[data-channel="question"]').focus();
  await live.keyboard.press("ArrowDown");
  requireIt(await live.locator("[data-contact-console]").getAttribute("data-channel")==="collab","arrow keys move through channels");
  await pick(live,"project").click();
  requireIt(await live.locator("textarea").count()===1&&await live.locator(".cs-slot").count()===0,"project channel shows the brief, not the scheduler");

  // Validation focuses the first problem and announces it.
  await live.locator("#cs-4").scrollIntoViewIfNeeded();
  requireIt(await live.locator(".contact-console__mailto").first().isVisible(),"unavailable online sending falls back to an honest email draft");
  requireIt(await live.locator(".cs-note").count()===1,"fallback is explained, not hidden");
  await live.locator("form.cs-form").evaluate(f=>f.requestSubmit());
  await live.waitForTimeout(200);
  requireIt(await live.locator(".cs-error").count()>=1,"empty submit lists problems");
  requireIt(await live.evaluate(()=>document.activeElement?.id?.endsWith("message")),"first invalid field takes focus");
  await live.locator("textarea").fill("We want a new identity for a hospitality brand opening in Muscat.");
  await live.locator('#cs-3 input[autocomplete="name"]').fill("Test Person");
  await live.locator('#cs-3 input[type="email"]').fill("test@example.com");
  await live.locator('#cs-3 label.cs-chip:has-text("WhatsApp")').click();
  requireIt(await live.locator(".cs-field--wide input[type=tel]").isVisible(),"WhatsApp reply asks for a number");
  await live.locator("form.cs-form").evaluate(f=>f.requestSubmit());
  requireIt(await live.locator("#cs-3 .cs-error").count()===1,"phone required for WhatsApp replies");
  await live.locator(".cs-field--wide input[type=tel]").fill("+968 9000 0000");
  const mail=new URL(await live.locator(".contact-console__mailto").first().getAttribute("href"));
  assert.equal(mail.pathname,"imaad@aiwamediagroup.com");
  const body=mail.searchParams.get("body");
  assert.match(body,/new identity/);assert.match(body,/Preferred reply: WhatsApp \(\+968 9000 0000\)/);assert.match(body,/test@example\.com/);
  requireIt(!(await live.locator(".cs-send:not(a)").count()),"no fake send button when the API is unavailable");
  await live.screenshot({path:dir+"/1440-console-filled.png"});
  requireIt(liveErrors.length===0,"console errors: "+liveErrors.join(" | "));
  console.log("CONTACT_CONSOLE_PASS");
  await live.close();

  // Mobile: sticky progress band stays under the header while chapters scroll, keyboard interrupt of the hero intro still works.
  const mobile=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"no-preference"});
  await mobile.goto(base+"/contact",{waitUntil:"domcontentloaded"});
  await mobile.waitForFunction(()=>document.querySelector(".contact-signal")?.dataset.intro==="playing");
  await mobile.keyboard.press("Tab");
  await mobile.waitForFunction(()=>document.querySelector(".contact-signal")?.dataset.intro==="settled");
  await mobile.evaluate(()=>document.getElementById("cs-3").scrollIntoView({behavior:"instant"}));
  await mobile.waitForTimeout(500);
  const bands=await mobile.evaluate(()=>{const s=document.querySelector(".cs-stage").getBoundingClientRect(),h=document.querySelector(".aiwa-inner-header").getBoundingClientRect();return {top:s.top,bottom:s.bottom,header:h.bottom,overflow:document.documentElement.scrollWidth-innerWidth};});
  requireIt(bands.top>=bands.header-2&&bands.top<=bands.header+12&&bands.bottom<260,"stage band stays pinned beneath the header: "+JSON.stringify(bands));
  requireIt(bands.overflow<=2,"mobile console overflow");
  await mobile.screenshot({path:dir+"/390-pinned-band.png"});
  await mobile.close();

  // No JavaScript: server-rendered hero, console and every direct line stay readable and usable.
  const noJs=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  const fallback=await noJs.newPage();
  await fallback.goto(base+"/contact",{waitUntil:"domcontentloaded"});
  requireIt(await fallback.locator(".contact-signal h1").innerText().then(t=>t.includes("FIND US.")),"server-rendered headline");
  requireIt(await fallback.locator(".cs-head h2").innerText().then(t=>/EVERY WAY IN/.test(t)),"server-rendered console heading");
  requireIt(await fallback.locator(".cs-chapter__t").evaluateAll(n=>n.every(e=>getComputedStyle(e).opacity==="1")),"no-JS chapters stay visible");
  requireIt(await fallback.locator(".cs-lines a").count()===5,"no-JS direct lines");
  await fallback.screenshot({path:dir+"/390-no-js.png"});
  await noJs.close();

  // Work/Technology/Case-study context: public reference only, readable and editable email draft, intent events, safe fallback.
  const conversion=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const lead=await conversion.newPage();
  const readMail=async()=>new URL(await lead.locator(".contact-console__mailto").first().getAttribute("href"));
  try{
    await lead.goto(base+"/contact?from=project&project=mymo-express#enquiries");
    await lead.locator(".contact-project-context").waitFor();
    assert.match(await lead.locator(".contact-project-context h3").innerText(),/MYMO EXPRESS/);
    requireIt(await lead.locator("[data-contact-console]").getAttribute("data-channel")==="project","project reference selects the project channel");
    const draft=await readMail();
    assert.equal(draft.pathname,"imaad@aiwamediagroup.com");
    assert.equal(draft.searchParams.get("cc"),"sameer@aiwamediagroup.com");
    assert.match(draft.searchParams.get("body"),/Portfolio reference: MYMO EXPRESS/);
    await lead.evaluate(()=>{window.__enquiryEvents=[];window.addEventListener("aiwa:enquiry-intent",e=>window.__enquiryEvents.push(e.detail));document.querySelector(".contact-console__mailto").addEventListener("click",e=>e.preventDefault());});
    await lead.locator("#cs-4").scrollIntoViewIfNeeded();
    await lead.locator(".contact-console__mailto").first().click();
    assert.deepEqual(await lead.evaluate(()=>window.__enquiryEvents),[{action:"email_intent",origin:"project",project:"mymo-express",interest:"brand",placement:"contact-console"}]);
    await lead.goto(base+"/contact?from=technology-project&project=aiwa-creators#enquiries");
    await lead.locator(".contact-project-context").waitFor();
    assert.match((await readMail()).searchParams.get("body"),/Creators by Aiwa/);
    await lead.goto(base+"/contact?from=work&interest=production#enquiries");
    await lead.locator(".contact-project-context").waitFor();
    assert.match((await readMail()).searchParams.get("body"),/Creative production/);
    requireIt(await lead.locator('.cs-chip:has-text("Creative production") input').isChecked(),"interest preselects the matching service");
    await lead.screenshot({path:dir+"/w5-context-mobile.png"});
    await lead.locator(".contact-project-context a[href='/contact#enquiries']").click();
    await lead.waitForURL(url=>!url.search);
    await lead.locator(".contact-project-context").waitFor({state:"detached"});
    await lead.goto(base+"/contact?from=project&project=unknown%0d%0aBcc%3Aevil%40example.com#enquiries");
    await lead.waitForFunction(()=>document.querySelector("[data-contact-page]")?.dataset.contactMotion==="reduced");
    assert.equal(await lead.locator(".contact-project-context").count(),0);
    assert.equal((await readMail()).searchParams.has("body"),false);
  }finally{await conversion.close();}
  console.log("CONTACT_PAGE_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exit(1)});
