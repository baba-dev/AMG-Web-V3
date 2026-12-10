/* Book a Meeting QA. Run one section with BOOKING_QA_ONLY=<n>. Sections: 1 steps one to three and pass, 2 details and review,
   3 motion and resilience, 4 integrations, 6 the ogl header. The browser clock is fixed (Sunday 6 Dec 2026, 09:50 Muscat) so slots are deterministic. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const only=process.env.BOOKING_QA_ONLY;
const skip=n=>only&&only!==String(n);
const SUNDAY="2026-12-06T05:50:00Z",FRIDAY="2026-12-11T06:00:00Z";

async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){
  await page.locator(".aiwa-theme-toggle").click();
  await page.waitForFunction(light=>document.documentElement.classList.contains("light")===light,scheme==="light");
 }
}
async function open(browser,{width=1440,height=900,scheme="dark",reduced=false,time=SUNDAY,timezoneId="Asia/Muscat",permissions}={}){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:reduced?"reduce":"no-preference",colorScheme:scheme,timezoneId,permissions});
 const page=await context.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.clock.install({time:new Date(time)});
 const response=await page.goto(origin+"/contact/book",{waitUntil:"domcontentloaded",timeout:45000});
 assert.equal(response?.status(),200,"/contact/book/ failed to load");
 await page.evaluate(()=>document.fonts.ready);
 await setTheme(page,scheme);
 await page.waitForSelector("#booking[data-ready='true']",{timeout:15000});
 return {context,page,errors};
}
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const step=page=>page.locator("#booking").getAttribute("data-step");
const next=async page=>{await page.locator("[data-bk-next]").click();};
const settle=page=>page.waitForFunction(()=>document.querySelector("#booking")?.dataset.motion!=="running",null,{timeout:10000});

(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // --- Section 1: steps one to three and the pass
  s1:{
   if(skip(1))break s1;
   {
    const {context,page,errors}=await open(browser);
    assert.equal(await page.locator("h1").count(),1,"a single h1");
    assert.equal((await page.locator("h1").innerText()).replace(/\s+/g," ").trim(),"LET'S TALK.","h1");
    assert.equal(await step(page),"1");
    const agents=page.locator("input[name='bk-agent']");
    assert.equal(await agents.count(),2,"two agents");
    assert.equal(await page.locator("input[name='bk-agent']:checked").getAttribute("value"),"mehmoud","Mehmoud is the default");
    const cardText=await page.locator(".bk-agent").allTextContents();
    assert.ok(cardText[0].includes("Mehmoud")&&cardText[0].includes("Sales Executive")&&cardText[0].includes("mehmoud@aiwamediagroup.com"),"Mehmoud card");
    assert.ok(cardText[1].includes("Imaad")&&cardText[1].includes("Project Manager")&&cardText[1].includes("imaad@aiwamediagroup.com"),"Imaad card");
    assert.equal(await page.locator(".bk-rail li").count(),5,"five rail nodes");
    assert.equal(await page.locator(".bk-rail [aria-current='step']").count(),1,"one current rail step");
    assert.ok((await page.locator(".bk-pass").innerText()).toUpperCase().includes("MEHMOUD"),"pass shows the default agent");

    await page.locator(".bk-agent").nth(1).click();
    assert.ok((await page.locator(".bk-pass").innerText()).toUpperCase().includes("IMAAD"),"pass follows the agent");
    await next(page);
    assert.equal(await step(page),"2");
    await page.waitForFunction(()=>document.activeElement?.hasAttribute("data-step-heading"));
    assert.match(await page.locator(".bk-live").innerText(),/Step 2 of 5/,"live region announces the step");
    const chips=page.locator("input[name='bk-day']");
    assert.equal(await chips.count(),5,"five days");
    const chipText=await page.locator(".bk-day").allTextContents();
    assert.ok(/Today/i.test(chipText[0])&&/6/.test(chipText[0])&&/Sun/i.test(chipText[0]),"first day is today, Sunday 6");
    assert.ok(/Tomorrow/i.test(chipText[1]),"second day is tomorrow");
    assert.ok(!chipText.some(t=>/Fri|Sat/i.test(t)),"no Friday or Saturday");
    assert.equal(await page.locator("[data-bk-next]").isDisabled(),true,"Next waits for a day");
    await page.locator(".bk-day").nth(0).click();
    assert.equal(await page.locator("[data-bk-next]").isDisabled(),false);
    await next(page);
    assert.equal(await step(page),"3");
    assert.equal(await page.locator("input[name='bk-time']").count(),12,"today has 12 slots from 11:00");
    assert.equal(await page.locator("input[name='bk-time']").first().getAttribute("value"),"11:00","60-minute lead time");
    assert.match(await page.locator(".bk-zone").textContent(),/Muscat/,"timezone note");
    assert.equal(await page.locator("[data-bk-next]").isDisabled(),true,"Next waits for a time");
    // Back, choose tomorrow: 16 slots.
    await page.locator("[data-bk-back]").click();
    await page.locator(".bk-day").nth(1).click();
    await next(page);
    assert.equal(await page.locator("input[name='bk-time']").count(),16,"a full day has 16 slots");
    // Keyboard in the grid.
    const first=page.locator("input[name='bk-time']").first();
    await first.focus();await page.keyboard.press("Space");
    assert.equal(await page.locator("input[name='bk-time']:checked").getAttribute("value"),"09:00");
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("input[name='bk-time']:checked").getAttribute("value"),"09:30","ArrowRight moves one slot");
    await page.keyboard.press("ArrowDown");
    const down=await page.locator("input[name='bk-time']:checked").getAttribute("value");
    assert.ok(down>"09:30","ArrowDown moves to a later slot: "+down);
    await page.keyboard.press("ArrowUp");
    assert.equal(await page.locator("input[name='bk-time']:checked").getAttribute("value"),"09:30","ArrowUp returns");
    const passText=(await page.locator(".bk-pass").innerText()).toUpperCase();
    assert.ok(passText.includes("MON 7 DEC")&&passText.includes("09:30"),"pass shows day and time: "+passText);
    assert.equal(await page.locator("[data-bk-next]").isDisabled(),false);
    // Changing the day clears an unavailable time: today's 09:30 is not offered.
    await page.locator(".bk-rail button").nth(1).click();
    assert.equal(await step(page),"2","rail jumps back to a completed step");
    await page.locator(".bk-day").nth(0).click();
    await next(page);
    assert.equal(await page.locator("input[name='bk-time']:checked").count(),0,"a time that is not offered today is cleared");
    assert.deepEqual(errors,[],"no page errors");
    await context.close();
   }
   {
    // Friday: the list starts on Sunday.
    const {context,page}=await open(browser,{time:FRIDAY});
    await next(page);
    const chipText=await page.locator(".bk-day").allTextContents();
    assert.equal(chipText.length,5);
    assert.ok(/Sun/i.test(chipText[0])&&/13/.test(chipText[0])&&!/Today|Tomorrow/i.test(chipText[0]),"Friday starts on Sunday 13: "+chipText[0]);
    await context.close();
   }
   {
    // A visitor in Los Angeles sees their own time (and the previous date for early slots).
    const {context,page}=await open(browser,{timezoneId:"America/Los_Angeles"});
    await next(page);await page.locator(".bk-day").nth(1).click();await next(page);
    const label=await page.locator(".bk-slot").first().textContent();
    assert.match(label,/09:00/);assert.match(label,/21:00/,"09:00 Muscat is 21:00 the day before in Los Angeles: "+label);
    assert.match(await page.locator(".bk-zone").innerText(),/America\/Los_Angeles/);
    await context.close();
   }
   for(const [width,height] of [[320,700],[390,844],[820,1000],[1440,900]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    assert.equal(await overflow(page),0,tag+": no overflow at step 1");
    await next(page);await page.locator(".bk-day").nth(1).click();
    assert.equal(await overflow(page),0,tag+": no overflow at step 2");
    await next(page);await page.locator(".bk-slot").nth(3).click();
    assert.equal(await overflow(page),0,tag+": no overflow at step 3");
    for(const btn of await page.locator(".bk-agent,.bk-day,.bk-slot,[data-bk-next],[data-bk-back]").all()){
     if(!await btn.isVisible())continue;
     const box=await btn.boundingBox();assert.ok(box&&box.height>=44,tag+": 44px target for "+await btn.getAttribute("class"));
    }
    assert.deepEqual(errors,[],tag+": no page errors");
    await context.close();
   }
  }

  // --- Section 2: details and review
  s2:{
   if(skip(2))break s2;
   const toDetails=async(page,agent=0)=>{await page.locator(".bk-agent").nth(agent).click();await next(page);await page.locator(".bk-day").nth(1).click();await next(page);await page.locator(".bk-slot").nth(2).click();await next(page);};
   const mails=page=>page.evaluate(()=>window.__mails);
   {
    const {context,page,errors}=await open(browser,{permissions:["clipboard-read","clipboard-write"]});
    await page.evaluate(()=>{window.__mails=[];document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href^='mailto:']");if(a){e.preventDefault();window.__mails.push(a.href);}},true);});
    await toDetails(page,1);
    assert.equal(await step(page),"4");
    await page.waitForFunction(()=>document.activeElement?.hasAttribute("data-step-heading"));
    // Empty form: stays, focuses the error summary, links each error to its field.
    await next(page);
    assert.equal(await step(page),"4","stays on Details when invalid");
    await page.waitForFunction(()=>document.activeElement?.classList.contains("bk-errors"));
    const summary=await page.locator(".bk-errors").textContent();
    assert.ok(/name/i.test(summary)&&/email/i.test(summary)&&/about/i.test(summary),"summary lists the problems: "+summary);
    for(const id of ["name","email"]){
     const input=page.locator("#bk-f-"+id);
     assert.equal(await input.getAttribute("aria-invalid"),"true",id+" invalid");
     const described=await input.getAttribute("aria-describedby");
     assert.ok(described&&(await page.locator("#"+described.split(" ").pop()).textContent()).trim().length>3,id+" error is described");
    }
    assert.equal(await page.locator("#bk-f-name").getAttribute("autocomplete"),"name");
    assert.equal(await page.locator("#bk-f-email").getAttribute("autocomplete"),"email");
    await page.locator(".bk-errors a").first().click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),"bk-f-name","summary link focuses the field");
    // Bad email is blocked; the error clears once corrected.
    await page.locator("#bk-f-name").fill("Ann Lee");
    await page.locator("#bk-f-email").fill("nope");
    await next(page);
    assert.match(await page.locator("#bk-e-email").textContent(),/valid email/i);
    await page.locator("#bk-f-email").fill("ann@example.com");
    assert.equal(await page.locator("#bk-e-email").count(),0,"error clears as the field is fixed");
    await next(page);
    assert.equal(await step(page),"4","topic is still required");
    assert.match(await page.locator("#bk-e-topic").textContent(),/about/i);
    await page.locator(".bk-topic").nth(0).click();
    // Note: capped at 500 with a counter.
    await page.locator("#bk-f-note").fill("n".repeat(520));
    assert.equal((await page.locator("#bk-f-note").inputValue()).length,500,"note stops at 500");
    assert.match(await page.locator(".bk-counter").textContent(),/500\s*\/\s*500/);
    await page.locator("#bk-f-note").fill("Need a new site.");
    await page.locator("#bk-f-company").fill("Acme");
    await page.locator("#bk-f-phone").fill("+44 7000 000000");
    assert.ok((await page.locator(".bk-pass").innerText()).toUpperCase().includes("ANN LEE"),"pass shows the guest");
    await next(page);
    assert.equal(await step(page),"5","valid details reach Review");
    // Review: the mail window.
    const mail=page.locator(".bk-mail");
    assert.match(await mail.locator("[data-mail-to]").textContent(),/imaad@aiwamediagroup\.com/);
    assert.equal((await mail.locator("[data-mail-subject]").textContent()).trim(),"Meeting request: Ann Lee, Mon 7 Dec, 10:00 Muscat time");
    const body=await mail.locator("[data-mail-body]").textContent();
    for(const bit of ["Imaad","Project Manager","Mon 7 Dec","10:00","Ann Lee","ann@example.com","+44 7000 000000","Acme","Project","Need a new site.","Please confirm this time or suggest another."]) assert.ok(body.includes(bit),"draft has "+bit);
    assert.ok(!/\b(booked|confirmed)\b/i.test(await page.locator("#booking").innerText()),"honest wording on the page");
    // Editing flows back and the draft follows.
    await page.locator("[data-edit='4']").click();
    assert.equal(await step(page),"4");
    await page.locator("#bk-f-name").fill("Anne Lee");
    await next(page);
    assert.match(await page.locator("[data-mail-subject]").textContent(),/Anne Lee/);
    // Choosing today (where 10:00 is not offered) clears the time instead of leaving a stale slot.
    await page.locator("[data-edit='2']").click();
    await page.locator(".bk-day").nth(0).click();
    await next(page);
    assert.equal(await step(page),"3");
    assert.equal(await page.locator("input[name='bk-time']:checked").count(),0,"stale time cleared");
    assert.equal(await page.locator("[data-bk-next]").isDisabled(),true);
    await page.locator(".bk-slot").nth(1).click();
    await next(page);await next(page);
    assert.equal(await step(page),"5");
    assert.match(await page.locator("[data-mail-subject]").textContent(),/Sun 6 Dec, 11:30 Muscat time/,"draft follows the new day and time");
    // Copy.
    await page.locator("[data-bk-copy]").click();
    await page.waitForFunction(()=>/Copied/.test(document.querySelector(".bk-status")?.textContent||""),null,{timeout:5000}).catch(()=>{});
    assert.match(await page.locator(".bk-status").textContent(),/Copied/);
    const copied=await page.evaluate(()=>navigator.clipboard.readText());
    assert.ok(copied.includes("To: imaad@aiwamediagroup.com")&&copied.includes("Subject: Meeting request: Anne Lee")&&copied.includes("Need a new site."),"clipboard has the full draft");
    // Open in mail app: exact mailto href equals the displayed draft.
    await page.locator("[data-bk-send]").click();
    await page.waitForFunction(()=>window.__mails.length===1);
    const href=(await mails(page))[0];
    assert.ok(href.startsWith("mailto:imaad@aiwamediagroup.com?subject="),href);
    const parsed=new URL(href);
    assert.deepEqual([...parsed.searchParams.keys()],["subject","body"]);
    const norm=t=>t.replace(/\r\n/g,"\n").trim();
    assert.equal(norm(parsed.searchParams.get("body")),norm(await page.locator("[data-mail-body]").textContent()),"mailto body equals the displayed draft");
    assert.match(await page.locator(".bk-status").textContent(),/Draft ready/);
    assert.deepEqual(errors,[],"no page errors");
    await context.close();
   }
   {
    // Injection: ampersands and line breaks in the note cannot add mail headers or recipients.
    const {context,page}=await open(browser);
    await page.evaluate(()=>{window.__mails=[];document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href^='mailto:']");if(a){e.preventDefault();window.__mails.push(a.href);}},true);});
    await toDetails(page,0);
    await page.locator("#bk-f-name").fill("Ann&cc=evil@x.y");
    await page.locator("#bk-f-email").fill("ann@example.com");
    await page.locator(".bk-topic").nth(1).click();
    await page.locator("#bk-f-note").fill("hello&bcc=a@b.c\r\nBcc: z@z.zz");
    await next(page);
    await page.locator("[data-bk-send]").click();
    await page.waitForFunction(()=>window.__mails.length===1);
    const parsed=new URL((await mails(page))[0]);
    assert.deepEqual([...parsed.searchParams.keys()],["subject","body"],"no extra mailto parameters");
    assert.ok(!/[\r\n]/.test(parsed.searchParams.get("subject")),"subject stays one line");
    await context.close();
   }
   for(const [width,height] of [[320,700],[390,844],[1440,900]]) for(const scheme of ["light","dark"]){
    const tag=width+" "+scheme;
    const {context,page,errors}=await open(browser,{width,height,scheme});
    await toDetails(page,0);
    await next(page);
    assert.equal(await overflow(page),0,tag+": no overflow with errors");
    await page.locator("#bk-f-name").fill("Ann Lee");await page.locator("#bk-f-email").fill("ann@example.com");await page.locator(".bk-topic").nth(2).click();
    assert.equal(await overflow(page),0,tag+": no overflow at Details");
    for(const el of await page.locator(".bk-topic,#bk-f-name,#bk-f-email,#bk-f-company,#bk-f-phone,[data-bk-next]").all()){const box=await el.boundingBox();assert.ok(box&&box.height>=44,tag+": 44px target");}
    await next(page);
    assert.equal(await step(page),"5");
    assert.equal(await overflow(page),0,tag+": no overflow at Review");
    for(const el of await page.locator("[data-bk-send],[data-bk-copy],[data-edit]").all()){const box=await el.boundingBox();assert.ok(box&&box.height>=44,tag+": 44px target on Review");}
    assert.deepEqual(errors,[],tag+": no page errors");
    await context.close();
   }
  }

  // --- Section 3: motion and resilience
  s3:{
   if(skip(3))break s3;
   const inlineMotion=(page,sel)=>page.evaluate(q=>[...document.querySelectorAll(q)].filter(e=>/transform|opacity|translate|scale|rotate/.test(e.getAttribute("style")||"")).length,sel);
   {
    // Reduced motion: instant, nothing left inline, no tilt.
    const {context,page,errors}=await open(browser,{reduced:true});
    await next(page);
    assert.equal(await page.locator("#booking").getAttribute("data-motion"),"idle","reduced motion never runs");
    assert.equal(await inlineMotion(page,".bk-stage,.bk-stage *,.bk-pass *"),0,"no inline motion styles under reduced motion");
    await page.locator(".bk-day").nth(1).click();
    const box=await page.locator(".bk-pass__card").boundingBox();
    await page.mouse.move(box.x+box.width*0.9,box.y+box.height*0.1);await page.waitForTimeout(300);
    assert.equal(await page.locator(".bk-pass__card").evaluate(e=>getComputedStyle(e).transform),"none","no tilt under reduced motion");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // Motion allowed: runs, settles to a clean resting state, never blocks interaction, never loops.
    const {context,page,errors}=await open(browser);
    await next(page);
    await page.locator(".bk-day").nth(1).click();      // interactive immediately, mid-transition
    assert.equal(await page.locator("input[name='bk-day']:checked").count(),1,"clickable while transitioning");
    await settle(page);
    await page.waitForTimeout(800);
    assert.equal(await inlineMotion(page,".bk-stage,.bk-stage *,.bk-pass *"),0,"resting state is clean after the transition");
    const opacities=await page.evaluate(()=>[...document.querySelectorAll(".bk-stage [data-stagger-item]")].map(e=>getComputedStyle(e).opacity));
    assert.ok(opacities.length>0&&opacities.every(o=>o==="1"),"staggered items rest fully visible");
    await next(page);await page.locator(".bk-slot").nth(2).click();await settle(page);await page.waitForTimeout(800);
    assert.equal(await page.evaluate(()=>document.getAnimations({subtree:true}).filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest("#booking")&&a.effect.getTiming().iterations===Infinity).length),0,"no endless animations");
    // Pass tilt on a fine pointer, and it returns to rest.
    const box=await page.locator(".bk-pass__card").boundingBox();
    await page.mouse.move(box.x+box.width*0.85,box.y+box.height*0.15);await page.waitForTimeout(500);
    const tilted=await page.locator(".bk-pass__card").evaluate(e=>getComputedStyle(e).transform);
    assert.notEqual(tilted,"none","pass tilts toward the pointer");
    await page.mouse.move(5,5);await page.waitForTimeout(900);
    const rest=await page.locator(".bk-pass__card").evaluate(e=>getComputedStyle(e).transform);
    assert.ok(rest==="none"||/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(rest)||/matrix3d\(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1\)/.test(rest),"tilt returns to rest: "+rest);
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // If the animation library cannot load, the whole flow still works.
    const {context,page,errors}=await open(browser);
    await context.route(/\/_next\/static\/.*\.js/,route=>route.abort());
    await next(page);
    assert.equal(await step(page),"2","steps still change without GSAP");
    await page.locator(".bk-day").nth(1).click();await next(page);
    await page.locator(".bk-slot").nth(1).click();await next(page);
    await page.locator("#bk-f-name").fill("Ann Lee");await page.locator("#bk-f-email").fill("ann@example.com");await page.locator(".bk-topic").nth(0).click();await next(page);
    assert.equal(await step(page),"5","the full flow completes without GSAP");
    assert.equal(await page.locator("#booking").getAttribute("data-motion"),"idle");
    assert.equal(await inlineMotion(page,".bk-stage,.bk-stage *,.bk-pass *"),0,"no stuck inline styles");
    assert.deepEqual(errors,[],"a failed chunk is handled, not thrown");
    await context.close();
   }
  }

  // --- Section 4: integrations
  s4:{
   if(skip(4))break s4;
   {
    const {context,page}=await open(browser);
    assert.equal(await page.locator("#aiwa-mega-panel-start a[href='/contact/book']").count(),1,"menu item points to /contact/book");
    assert.equal(await page.locator(".aiwa-footer a[href='/contact/book']").count(),0,"booking is intentionally discoverable via Start Here and Contact, not the footer");
    assert.equal(await page.locator("a[href^='mailto:'][href*='Meeting%20request']").count(),0,"no leftover meeting mailto link");
    await context.close();
   }
   {
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    const page=await context.newPage();
    await page.goto(origin+"/contact/",{waitUntil:"domcontentloaded"});
    await page.locator('input[data-channel="meeting"]').check({force:true});
    const link=page.locator(".cs-booklink");
    assert.equal(await link.count(),1,"contact page links to the booking page");
    await link.scrollIntoViewIfNeeded();
    assert.equal(await link.getAttribute("href"),"/contact/book");
    assert.ok((await link.boundingBox()).height>=44,"44px target");
    await page.goto(origin+"/legal/privacy",{waitUntil:"domcontentloaded"});
    assert.match(await page.locator(".aiwa-legal").innerText(),/BOOKING A MEETING/i);
    assert.match(await page.locator(".aiwa-legal").innerText(),/nothing is sent until you press send/i);
    await context.close();
   }
  }

  // --- Section 5: review fixes (time passing, keyboard-only, emoji, storage, topic link, mobile pass bar)
  s5:{
   if(skip(5))break s5;
   const spy=page=>page.evaluate(()=>{window.__mails=[];document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href^='mailto:']");if(a){e.preventDefault();window.__mails.push(a.href);}},true);});
   const toDetails=async(page,agent=0)=>{await page.locator(".bk-agent").nth(agent).click();await next(page);await page.locator(".bk-day").nth(1).click();await next(page);await page.locator(".bk-slot").nth(2).click();await next(page);};
   const fillValid=async page=>{await page.locator("#bk-f-name").fill("Ann Lee");await page.locator("#bk-f-email").fill("ann@example.com");await page.locator(".bk-topic").nth(0).click();};
   {
    // Time passes while the visitor is on Review: they are told, sent to Time, and picking again does not skip back to Review.
    const {context,page,errors}=await open(browser);
    await toDetails(page,0);await fillValid(page);await next(page);
    assert.equal(await step(page),"5");
    await page.clock.fastForward("23:20:00");      // Sunday 09:50 -> Monday 09:10 Muscat: the 10:00 slot is now inside the lead time
    await page.waitForFunction(()=>document.querySelector("#booking")?.dataset.step==="3",null,{timeout:15000});
    assert.match(await page.locator(".bk-notice").textContent(),/no longer available/i,"the visitor is told why");
    assert.equal(await page.locator("input[name='bk-time']:checked").count(),0,"the lapsed time is not shown as selected");
    await page.locator(".bk-slot").nth(3).click();
    assert.equal(await step(page),"3","choosing a new time stays on Time (no jump back to Review)");
    assert.equal(await page.locator(".bk-notice").count(),0,"the notice clears once a new time is chosen");
    await next(page);await next(page);
    assert.equal(await step(page),"5","details were kept");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // Send re-checks the real clock: a lapsed slot never reaches the mail app.
    const {context,page}=await open(browser);
    await spy(page);
    await toDetails(page,0);await fillValid(page);await next(page);
    await page.clock.setSystemTime(new Date("2026-12-07T05:30:00Z"));    // Monday 09:30 Muscat, before any timer tick
    await page.locator("[data-bk-send]").click();
    await page.waitForFunction(()=>document.querySelector("#booking")?.dataset.step==="3",null,{timeout:15000});
    assert.equal((await page.evaluate(()=>window.__mails)).length,0,"nothing was opened for a lapsed slot");
    assert.match(await page.locator(".bk-notice").textContent(),/no longer available/i);
    assert.equal(await page.locator("input[name='bk-time']:checked").count(),0,"no stale selection, so no loop");
    await context.close();
   }
   {
    // Emoji and Arabic notes: the page never crashes, the mailto stays valid and under 2000, and Copy keeps the full note.
    const {context,page,errors}=await open(browser,{permissions:["clipboard-read","clipboard-write"]});
    await spy(page);
    await toDetails(page,0);await fillValid(page);
    const note="😀".repeat(116)+"ع".repeat(100);
    await page.locator("#bk-f-note").fill(note);
    await next(page);
    assert.equal(await step(page),"5","an emoji note reaches Review");
    await page.locator("[data-bk-send]").click();
    await page.waitForFunction(()=>window.__mails.length===1);
    const href=(await page.evaluate(()=>window.__mails))[0];
    assert.ok(href.length<=2000,"mailto under 2000: "+href.length);
    assert.doesNotThrow(()=>decodeURIComponent(href.split("&body=")[1]));
    const arabic="ع".repeat(500);
    await page.locator("[data-edit='4']").click();await page.locator("#bk-f-note").fill(arabic);await next(page);
    assert.match(await page.locator(".bk-status").textContent()+await page.locator(".bk-shortened").textContent(),/shortened/i,"a shortened email draft says so");
    await page.locator("[data-bk-copy]").click();
    await page.waitForFunction(()=>/Copied/.test(document.querySelector(".bk-status")?.textContent||""),null,{timeout:5000}).catch(()=>{});
    assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes(arabic),"Copy draft keeps the whole note");
    assert.deepEqual(errors,[],"no crash");
    await context.close();
   }
   {
    // Topic error link focuses the topic; Enter advances from text fields; the whole flow works from the keyboard.
    const {context,page}=await open(browser);
    await toDetails(page,0);
    await next(page);
    await page.locator(".bk-errors a",{hasText:"about"}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute("name")),"bk-topic","topic summary link lands on the topic");
    await context.close();
   }
   {
    const {context,page}=await open(browser);
    await page.locator("input[name='bk-agent']:checked").focus();
    await page.keyboard.press("ArrowRight");                              // Imaad
    assert.equal(await page.locator("input[name='bk-agent']:checked").getAttribute("value"),"imaad");
    await page.keyboard.press("Enter");
    assert.equal(await step(page),"2","Enter advances from a radio");
    await page.locator("input[name='bk-day']").first().focus();await page.keyboard.press("Space");await page.keyboard.press("Enter");
    assert.equal(await step(page),"3");
    await page.locator("input[name='bk-time']").first().focus();await page.keyboard.press("Space");await page.keyboard.press("Enter");
    assert.equal(await step(page),"4");
    await page.locator("#bk-f-name").focus();await page.keyboard.type("Ann Lee");await page.keyboard.press("Tab");await page.keyboard.type("ann@example.com");
    await page.keyboard.press("Tab");await page.keyboard.press("Space");                         // first topic
    await page.keyboard.press("Enter");
    assert.equal(await step(page),"5","the whole flow completes from the keyboard");
    await context.close();
   }
   {
    // Storage: only agent, day and time are kept; a stale saved choice is ignored; a good one is restored.
    const {context,page}=await open(browser);
    await toDetails(page,1);await fillValid(page);
    const dump=await page.evaluate(()=>JSON.stringify({s:Object.entries(sessionStorage),l:Object.entries(localStorage).filter(([k])=>/book|aiwa-booking/i.test(k))}));
    assert.ok(!/Ann|ann@example|Project/.test(dump),"no personal details in browser storage: "+dump);
    assert.ok(/imaad/.test(dump),"agent is kept");
    await context.close();
    const stale=await browser.newContext({viewport:{width:1440,height:900}});
    const p2=await stale.newPage();
    await p2.addInitScript(()=>{sessionStorage.setItem("aiwa-booking-v1",JSON.stringify({agent:"imaad",dayIso:"2026-12-04",time:"09:00"}));});
    await p2.clock.install({time:new Date(SUNDAY)});
    await p2.goto(origin+"/contact/book");await p2.waitForSelector("#booking[data-ready='true']");
    assert.equal(await p2.locator("input[name='bk-agent']:checked").getAttribute("value"),"imaad","agent restored");
    await next(p2);
    assert.equal(await p2.locator("input[name='bk-day']:checked").count(),0,"a past saved day is ignored");
    await stale.close();
    const good=await browser.newContext({viewport:{width:1440,height:900}});
    const p3=await good.newPage();
    await p3.addInitScript(()=>{sessionStorage.setItem("aiwa-booking-v1",JSON.stringify({agent:"mehmoud",dayIso:"2026-12-08",time:"11:00"}));});
    await p3.clock.install({time:new Date(SUNDAY)});
    await p3.goto(origin+"/contact/book");await p3.waitForSelector("#booking[data-ready='true']");
    await next(p3);
    assert.equal(await p3.locator("input[name='bk-day']:checked").getAttribute("value"),"2026-12-08","a valid saved day is restored");
    await good.close();
   }
   {
    // Phones: step names are available to screen readers, the pass bar toggles, and focusing a field collapses it.
    const {context,page}=await open(browser,{width:390,height:844});
    await next(page);
    assert.ok(await page.getByRole("button",{name:/Agent/}).count()>=1,"completed rail step keeps its name on small screens");
    assert.equal(await page.locator(".bk-pass__card").isVisible(),false);
    await page.locator(".bk-pass__bar").click();
    assert.equal(await page.locator(".bk-pass__card").isVisible(),true,"pass bar expands the card");
    await page.locator(".bk-day").nth(1).click();
    assert.equal(await page.locator(".bk-pass__card").isVisible(),false,"interacting with the form collapses the card");
    await context.close();
   }
  }

  // --- Section 6: the ogl header (about half height, decorative, pointer and scroll driven, resilient)
  s6:{
   if(skip(6))break s6;
   const frames=page=>page.locator(".bk-intro__gl").evaluate(e=>Number(e.dataset.frames||0));
   for(const [scheme,width,height] of [["dark",1440,900],["light",1440,900],["dark",390,844],["light",320,640]]){
    const {context,page,errors}=await open(browser,{width,height,scheme});
    await page.waitForSelector(".bk-intro__field[data-field='ready']",{timeout:15000});
    const box=await page.locator(".bk-intro").boundingBox();
    assert.ok(box.height>=height*0.49&&box.height<=height*0.75,`header is about half height at ${width}x${height}: ${box.height}`);
    assert.equal(await page.locator(".bk-intro canvas").getAttribute("aria-hidden"),"true","canvas is decorative");
    assert.equal(await page.locator(".bk-intro__field").evaluate(e=>getComputedStyle(e).pointerEvents),"none","field never takes pointer events");
    const top=await page.evaluate(()=>{const h=document.querySelector("#bk-title").getBoundingClientRect(),el=document.elementFromPoint(h.left+4,h.top+h.height/2);return !!el&&(el.closest("#bk-title")!==null)});
    assert.ok(top,"headline sits above the field");
    assert.ok(await overflow(page)<=0,"no horizontal overflow");
    const f0=await frames(page);await page.waitForTimeout(500);
    assert.ok(await frames(page)>f0,"field animates");
    if(width>=1000){
     await page.mouse.move(width*0.5,box.y+box.height*0.5);await page.waitForTimeout(300);
     assert.ok(await frames(page)>f0,"pointer keeps the field live");
    }
    // scroll drives the field and the copy, and is clean at rest
    assert.ok(Number(await page.locator(".bk-intro").evaluate(e=>e.style.getPropertyValue("--bk-scroll")||"0"))<0.05,"scroll starts at rest");
    await page.evaluate(()=>window.scrollTo(0,260));await page.waitForTimeout(700);
    const sc=Number(await page.locator(".bk-intro").evaluate(e=>e.style.getPropertyValue("--bk-scroll")));
    assert.ok(sc>0,"scrolling through the header drives --bk-scroll: "+sc);
    await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(900);
    assert.ok(Number(await page.locator(".bk-intro").evaluate(e=>e.style.getPropertyValue("--bk-scroll")))<sc,"scroll motion returns when scrolling back");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // Reduced motion: one still frame, no scroll reaction.
    const {context,page,errors}=await open(browser,{reduced:true});
    await page.waitForSelector(".bk-intro__field[data-field='ready']",{timeout:15000});
    const f0=await frames(page);
    await page.mouse.move(700,400);await page.evaluate(()=>window.scrollTo(0,200));await page.waitForTimeout(600);
    assert.equal(await frames(page),f0,"still frame under reduced motion");
    assert.equal(await page.locator(".bk-intro").evaluate(e=>e.style.getPropertyValue("--bk-scroll")),"0","no scroll motion under reduced motion");
    assert.deepEqual(errors,[]);
    await context.close();
   }
   {
    // No WebGL: the CSS ruler stays and the header is complete.
    const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:"dark",timezoneId:"Asia/Muscat"});
    await context.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});
    const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+"/contact/book",{waitUntil:"domcontentloaded"});
    await page.waitForSelector("#booking[data-ready='true']",{timeout:15000});
    await page.waitForSelector(".bk-intro__field[data-field='failed']",{timeout:15000});
    assert.equal(await page.locator(".bk-intro canvas").count(),0);
    assert.ok(await page.locator("#bk-title").isVisible(),"headline stays");
    assert.ok(await page.locator(".bk-intro__field").evaluate(e=>parseFloat(getComputedStyle(e,"::before").opacity))>0,"CSS ruler is the fallback");
    assert.deepEqual(errors,[]);
    await context.close();
   }
  }
  console.log("BOOKING_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
