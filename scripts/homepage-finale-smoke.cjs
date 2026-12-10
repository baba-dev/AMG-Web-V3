/* Aiwa Global Ending — one footer without the office gallery on every route.
 * Static Next.js export, browser/client links, themes, fallback and accessibility.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");
const BASE = (process.env.AIWA_TEST_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
const OUT = "test-artifacts/finale";
fs.mkdirSync(OUT, {recursive:true});
const near = (a,b,t=4) => Math.abs(a-b) <= t;
const routes = [
  "/", "/about", "/work", "/work/mymo-express", "/services",
  "/services/development", "/contact", "/legal/privacy", "/legal/terms", "/_not-found.html"
];
async function navigate(page, path) {
  const response = await page.goto(BASE + path, {waitUntil:"domcontentloaded",timeout:45000});
  assert.ok(response && response.ok(), path + ": route must render");
  await page.evaluate(() => document.fonts.ready);
}
async function assertGlobalStructure(page, pathname) {
  const data = await page.evaluate(() => {
    const ending = document.querySelector("[data-aiwa-global-ending]");
    const footer = document.querySelector("#site-footer");
    const opening = document.querySelector(".aiwa-site:not(.aiwa-global-ending)");
    const rect = element => {
      const r = element.getBoundingClientRect();
      return {top:r.top + scrollY,bottom:r.bottom + scrollY};
    };
    const bottom = ending?.previousElementSibling;
    return {
      count:document.querySelectorAll("[data-aiwa-global-ending]").length,
      officeCount:document.querySelectorAll("#office").length,
      footerCount:document.querySelectorAll("#site-footer").length,
      contactCount:document.querySelectorAll(".aiwa-contact").length,


      footerOwned:footer?.parentElement===ending,
      wrapperAfterRoute:bottom===opening,
      seam:bottom&&footer?rect(footer).top-rect(bottom).bottom:null,


      overflow:document.documentElement.scrollWidth-innerWidth,


      phone:document.querySelector('.aiwa-footer__contact a[href="tel:+96896138461"]')!==null,
      footerLinks:document.querySelectorAll(".aiwa-footer__links a").length,
      footerGroups:[...document.querySelectorAll(".aiwa-footer__group")].map(group=>({title:group.getAttribute("aria-label"),links:[...group.querySelectorAll(".aiwa-footer__links a")].map(a=>[a.textContent.trim(),a.getAttribute("href")])})),
      legalPlaceholder:[...document.querySelectorAll('.aiwa-footer__links a[href="#"]')].map(a=>({label:a.textContent.trim(),disabled:a.getAttribute("aria-disabled"),tabIndex:a.tabIndex})),
      footerSocials:[...document.querySelectorAll(".aiwa-footer__social-icons a")].map(a=>({
        name:a.querySelector("title")?.textContent || a.getAttribute("aria-label"),
        href:a.getAttribute("href"),
        target:a.getAttribute("target"),
        rel:(a.getAttribute("rel")||"").split(/\s+/),
        label:a.getAttribute("aria-label"),
      })),
      salesEmailHref:document.querySelector(".aiwa-footer__contact a[href^='mailto:']")?.getAttribute("href"),
      organizationIdentity:[...document.querySelectorAll('script[type="application/ld+json"]')]
        .map(el=>{try{return JSON.parse(el.textContent)}catch{return null}})
        .find(x=>x?.["@type"]==="Organization"),

      contrast:{

        footer:getComputedStyle(footer).backgroundColor,
      },
    };
  });
  assert.equal(data.count,1,pathname+": global ending must render once");
  assert.equal(data.officeCount,0,pathname+": removed office returned");
  assert.equal(data.footerCount,1,pathname+": duplicate footer");
  assert.equal(data.contactCount,0,pathname+": removed giant homepage contact panel returned");
  assert.equal(data.footerOwned,true,pathname+": footer must live inside global ending");
  assert.equal(data.wrapperAfterRoute,true,pathname+": ending must follow the route content");
  assert.ok(near(data.seam,0,5),pathname+": space before global ending "+data.seam);
  assert.equal(data.footerLinks,17,pathname+": global footer navigation unavailable");
  const typeMatches=await page.evaluate(()=>{
    const reference=document.querySelector(".aiwa-footer__bottom a");
    const properties=["fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","textTransform","fontStyle"];
    const style=getComputedStyle(reference);
    return [...document.querySelectorAll(".aiwa-footer__links a,.aiwa-footer__start,.aiwa-footer__contact > a,.aiwa-footer__contact address,.aiwa-footer__contact address span,.aiwa-footer__bottom a,.aiwa-footer__bottom button")].every(el=>{
      const computed=getComputedStyle(el);
      return properties.every(property=>computed[property]===style[property]);
    });
  });
  assert.equal(typeMatches,true,pathname+": footer links and contact details must match Privacy Notes typography");

  assert.deepEqual(data.footerGroups,[
    {title:"Get Started",links:[["About Us","/about"],["Resources","/resources"],["Aiwa Shop","/shop"],["Contact Us","/contact"],["Legal","#"]]},
    {title:"Promote your business",links:[["Digital Marketing","/services/marketing"],["I.T Development","/services/development"],["I.T Support","/services/it-support"],["Video Production","/services/creative-production"],["Digital Branding","/services/branding"],["Events Orchestration","/services/events"]]},
    {title:"Learn about Aiwa",links:[["Portfolio","/portfolio"],["Our Office","/contact/office"],["Our Clients","/about/clients"],["Case Studies","/work/case-studies"],["Products & SaaS","/products"],["Customer Testimonials","/about/testimonials"]]},
  ],pathname+": footer groups, order and destinations must match the owner-approved contract");
  assert.deepEqual(data.legalPlaceholder,[{label:"Legal",disabled:"true",tabIndex:-1}],pathname+": only the approved Legal placeholder is unavailable");
  const profiles = [
    ["Facebook","https://www.facebook.com/aiwamediagroup.om/"],
    ["X","https://x.com/aiwamediagroup/"],
    ["YouTube","https://www.youtube.com/channel/UCw2v7Jnvb8qrrgaTNkTuVbQ"],
    ["Instagram","https://www.instagram.com/aiwamediagroup.om/"],
    ["WhatsApp","https://wa.link/emp9fe"],
  ];
  assert.equal(data.footerSocials.length,profiles.length,pathname+": missing social channels");
  for(const [index,[name,href]] of profiles.entries()){
    const link=data.footerSocials[index];
    assert.equal(link.href,href,pathname+": wrong "+name+" URL");
    assert.equal(link.target,"_blank",pathname+": "+name+" should open separately");
    assert(link.rel.includes("noopener") && link.rel.includes("noreferrer"),
      pathname+": external "+name+" link must be safe");
    assert(link.label?.includes(name),pathname+": "+name+" needs a descriptive accessible label");
  }
  assert.equal(data.salesEmailHref,"mailto:sales@aiwamediagroup.com",
    pathname+": missing sales contact in shared footer");
  assert.equal(data.organizationIdentity?.email,"sales@aiwamediagroup.com",
    pathname+": sales address missing from Organization JSON-LD");
  assert.deepEqual(data.organizationIdentity?.sameAs,profiles.slice(0,4).map(([,href])=>href),
    pathname+": structured social identities do not match official URLs");
  const rhythm=await page.evaluate(()=>{
    const first=[...document.querySelectorAll(".aiwa-footer__links li:first-child a")];
    const phone=document.querySelector(".aiwa-footer__contact > a");
    const rows=[...document.querySelectorAll(".aiwa-footer__links")].map(list=>[...list.querySelectorAll("a")].map(a=>a.getBoundingClientRect().top));
    const social=[...document.querySelectorAll(".aiwa-footer__social-icons a")];
    const top=el=>el.getBoundingClientRect().top;
    return {desktop:innerWidth>=1024,aligned:[...first,phone].every(el=>Math.abs(top(el)-top(first[0]))<2),steps:rows.flatMap(list=>list.slice(1).map((y,i)=>y-list[i])),social:social.map(el=>({radius:getComputedStyle(el).borderRadius,height:el.getBoundingClientRect().height,label:el.getAttribute("aria-label")})),row:parseFloat(getComputedStyle(document.querySelector(".aiwa-footer")).getPropertyValue("--footer-row"))};
  });
  if(rhythm.desktop) assert.ok(rhythm.aligned,pathname+": first footer rows not aligned");
  assert.ok(rhythm.steps.every(step=>near(step,rhythm.row,2)),pathname+": inconsistent link rhythm "+JSON.stringify(rhythm));
  assert.ok(rhythm.social.every(item=>item.radius==="0px"&&item.height>=44&&item.label),pathname+": social index styling or accessibility drift");
  assert.ok(data.phone,pathname+": footer phone must remain linked");
  assert.ok(data.overflow<=2,pathname+": horizontal overflow "+data.overflow);
  return data;
}
async function checkViewport(browser,w,h) {
  const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:"reduce",deviceScaleFactor:1});
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await navigate(page,"/");
  const data=await assertGlobalStructure(page,"/");
  const gaps=await page.evaluate(()=>{
    const work=document.querySelector("#work").getBoundingClientRect();
    const voices=document.querySelector(".aiwa-voices").getBoundingClientRect();
    const saas=document.querySelector("#saas").getBoundingClientRect();
    const footer=document.querySelector("#site-footer").getBoundingClientRect();
    return {workToVoices:voices.top-work.bottom,voicesToSaas:saas.top-voices.bottom,saasToFooter:footer.top-saas.bottom};
  });
  assert.ok(near(gaps.workToVoices,0,5),"Homepage Work must flow directly into Client Voices: "+gaps.workToVoices);
  assert.ok(near(gaps.voicesToSaas,0,5),"Homepage Client Voices must flow directly into SaaS: "+gaps.voicesToSaas);
  assert.ok(near(gaps.saasToFooter,0,5),"Homepage SaaS must flow directly into footer: "+gaps.saasToFooter);
  await page.locator("#site-footer").scrollIntoViewIfNeeded();
  await page.screenshot({path:OUT+"/"+w+"x"+h+"-footer.png"});
  if(w<768) {
    const toggle=page.getByRole("button",{name:"Get Started",exact:true});
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"),"false");
    assert.equal(await page.locator("#footer-group-0").isVisible(),false);
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"),"true");
    assert.equal(await page.locator("#footer-group-0").isVisible(),true);
  }
  assert.equal(await page.getByRole("button",{name:"Back to top"}).count(),0,"The compact footer has no back-to-top button");

  // The shared footer is rendered exactly once on secondary static pages.
  for(const pathname of routes.slice(1)) {
    await navigate(page,pathname);
    await assertGlobalStructure(page,pathname);
    if(pathname==="/contact") {
      // The Contact Console replaced the old office section; the office lives at /contact/office.
      assert.equal(await page.locator("#contact-office").count(),0,"The old Contact office section is retired in favour of the console");
      assert.equal(await page.locator("#cs-4").count(),1,"The console's send step needs its own anchor");
      assert.equal(await page.locator('.contact-signal__foot a[href="#cs-4"]').count(),1,
        "Contact's Muscat Signal hero link must keep jumping to the send step");
    }
  }
  await navigate(page,"/work");
  await page.locator("#site-footer").scrollIntoViewIfNeeded();
  assert.deepEqual(errors,[],"Browser errors: "+errors.join("; "));
  await context.close();
  return {viewport:w+"x"+h,pages:routes.length,office:data.officeCount,footer:data.footerCount};
}
async function choreography(browser) {
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  const page=await context.newPage();
  await navigate(page,"/work");
  const beats=page.locator("#site-footer [data-footer-beat]");
  assert.equal(await beats.count(),7);
  for(const beat of await beats.all()) {
    await beat.scrollIntoViewIfNeeded();
    await beat.evaluate(el=>new Promise((resolve,reject)=>{
      if(el.dataset.revealed==="true") return resolve();
      const observer=new MutationObserver(()=>{
        if(el.dataset.revealed==="true"){observer.disconnect();resolve();}
      });
      observer.observe(el,{attributes:true,attributeFilter:["data-revealed"]});
      setTimeout(()=>{observer.disconnect();reject(new Error("Footer beat did not reveal"));},5000);
    }));
  }
  await page.locator(".aiwa-footer__intro").scrollIntoViewIfNeeded();
  assert.equal(await page.locator("#site-footer [data-footer-beat][data-revealed=true]").count(),7);
  await context.close();
}
async function fallback(browser) {

  const plain=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  const noJs=await plain.newPage();
  for(const pathname of ["/","/contact","/legal/privacy","/legal/terms","/work"]) {
    await navigate(noJs,pathname);
    assert.equal(await noJs.locator("#office").count(),0,pathname+": no-JS office returned");
    assert.equal(await noJs.locator("#site-footer").count(),1,pathname+": no-JS footer missing");
    assert.equal(await noJs.locator(".aiwa-office").count(),0);
    assert.equal(await noJs.locator(".aiwa-footer__links a").count(),17,pathname+": no-JS footer must preserve Resources discoverability");
  }
  await plain.close();
}
(async()=>{
  const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
  try {
    const results=[];
    for(const [w,h] of [[1440,900],[1280,800],[390,844],[360,800]])
      results.push(await checkViewport(browser,w,h));
    await fallback(browser);
    await choreography(browser);
    fs.writeFileSync(OUT+"/global-ending-report.json",JSON.stringify(results,null,2));
    console.log("AIWA_GLOBAL_ENDING_QA_PASS",JSON.stringify(results));
  } finally { await browser.close(); }
})().catch(e=>{console.error("AIWA_GLOBAL_ENDING_QA_FAIL",e);process.exitCode=1;});
