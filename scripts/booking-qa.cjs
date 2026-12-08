/* Book a Meeting QA. Run one section with BOOKING_QA_ONLY=<n>. Sections: 1 steps one to three and pass, 2 details and review,
   3 motion and resilience, 4 integrations. The browser clock is fixed (Sunday 6 Dec 2026, 09:50 Muscat) so slots are deterministic. */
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
 const response=await page.goto(origin+"/book/",{waitUntil:"domcontentloaded",timeout:45000});
 assert.equal(response?.status(),200,"/book/ failed to load");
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
  console.log("BOOKING_QA_PASS");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
