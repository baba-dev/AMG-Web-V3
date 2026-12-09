/** Work W6 release checks: one export preview, no real emails or tracking. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const base=process.env.AIWA_TEST_URL||"http://127.0.0.1:4173";
const canonicalOrigin=process.env.AIWA_SITE_ORIGIN||"https://next.aiwamediagroup.com";
const dir="test-artifacts/work-directory/w6";
const slugs=["mymo-express","casabella-oman","best-genetco","aqua-petro","razmazaan","vitamin-phones"];
const technology=require("../docs/technology-portfolio/media-inventory.json").projects;
fs.mkdirSync(dir,{recursive:true});
const pathOf=url=>new URL(url).pathname.replace(/\/+$/,"")||"/";
async function load(page,path){
  const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:30000});
  assert(response?.ok(),path+": static route");
}
async function seo(page,path,collection=false){
  const meta=await page.evaluate(()=>{
    const content=key=>document.querySelector('meta[property="'+key+'"]')?.content;
    return {canonical:document.querySelector('link[rel="canonical"]')?.href,og:content("og:image"),
      title:document.title,description:document.querySelector('meta[name="description"]')?.content,
      schema:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{const parsed=JSON.parse(el.textContent);return parsed["@graph"]||[parsed];})};
  });
  assert.equal(pathOf(meta.canonical),pathOf(base+path),path+": canonical");
  assert.equal(new URL(meta.canonical).origin,canonicalOrigin,path+": canonical origin");
  assert(meta.title&&meta.description&&meta.og,path+": metadata");
  assert.equal(new URL(meta.og).origin,canonicalOrigin,path+": social origin must match approved build-time canonical origin");
  const response=await page.request.get(base+new URL(meta.og).pathname);
  assert(response.ok(),path+": social image");
  assert(meta.schema.some(x=>x["@type"]==="BreadcrumbList"),path+": breadcrumb");
  if(collection)assert.equal(meta.schema.find(x=>x["@type"]==="CollectionPage").mainEntity.itemListElement.length,6);
}
async function enquiry(page,selector,origin,project,interest){
  const link=page.locator(selector).first();
  await link.waitFor({state:"visible"});
  const target=new URL(await link.getAttribute("href"),base);
  assert.equal(pathOf(target.href),"/contact");
  assert.equal(target.searchParams.get("from"),origin);
  assert.equal(target.hash,"#enquiries");
  if(project)assert.equal(target.searchParams.get("project"),project);
  if(interest)assert.equal(target.searchParams.get("interest"),interest);
  await link.click();
  await page.waitForURL(url=>pathOf(url.href)==="/contact"&&url.searchParams.get("from")===origin&&url.hash==="#enquiries");
  await page.locator(".contact-project-context").waitFor({state:"visible"});
  const href=await page.locator(".contact-intro__primary").getAttribute("href");
  const mail=new URL(href);
  assert.equal(mail.protocol,"mailto:");
  assert.equal(mail.pathname,"imaad@aiwamediagroup.com");
  assert.equal(mail.searchParams.get("cc"),"sameer@aiwamediagroup.com");
  assert(mail.searchParams.has("body"));
  if(project)assert.match(mail.searchParams.get("body"),/Portfolio reference:/);
  assert.equal(await page.locator('[data-active-enquiry="project"] > a').getAttribute("href"),href);
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  await context.route("https://www.google.com/maps?*",route=>route.fulfill({contentType:"text/html",body:"<title>Map fixture</title>"}));
  const page=await context.newPage();
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await load(page,"/work");await seo(page,"/work",true);
  for(const interest of ["brand","marketing","production","digital"]){
    await load(page,"/work");
    await enquiry(page,'.work-conversion__interests a[href*="interest='+interest+'"]',"work",null,interest);
  }
  for(const slug of slugs){
    await load(page,"/work/"+slug);await seo(page,"/work/"+slug);
    await enquiry(page,'[data-enquiry-placement="case-closing"]',"project",slug);
  }
  for(const project of technology){
    await load(page,"/work/"+project.slug);
    await enquiry(page,'[data-enquiry-placement="technology-detail"]',"technology-project",project.slug,"digital");
  }
  for(const [path,placement,origin] of [["/portfolio/development","technology-closing","technology"],["/work/case-studies","case-showcase","case-studies"],["/about/clients","client-directory","clients"]]){
    await load(page,path);await enquiry(page,'[data-enquiry-placement="'+placement+'"]',origin);
  }
  assert.deepEqual(errors,[]);
  await context.close();

  const samples=[];
  for(const theme of ["dark","light"])for(const width of [390,768,1440]){
    const ctx=await browser.newContext({viewport:{width,height:900},colorScheme:theme,reducedMotion:"reduce"});
    await ctx.route("https://www.google.com/maps?*",route=>route.fulfill({contentType:"text/html",body:"<title>Map fixture</title>"}));
    await ctx.addInitScript(theme=>{
      localStorage.setItem("theme",theme);
      window.__workPerf={lcp:null,cls:0};
      try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__workPerf.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});}catch{}
      let start=0,last=0,session=0;
      try{new PerformanceObserver(list=>{for(const e of list.getEntries()){
        if(e.hadRecentInput)continue;
        if(!session||e.startTime-last>1000||e.startTime-start>5000){start=e.startTime;session=0;}
        last=e.startTime;session+=e.value;window.__workPerf.cls=Math.max(window.__workPerf.cls,session);
      }}).observe({type:"layout-shift",buffered:true});}catch{}
    },theme);
    const page=await ctx.newPage();await load(page,"/work");
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.work-hero__slide[data-active="true"]').evaluate(img=>img.decode());
    await page.waitForTimeout(250);
    const timing=await page.evaluate(()=>({...window.__workPerf,html:performance.getEntriesByType("navigation")[0]?.transferSize}));
    samples.push({theme,width,...timing});
    assert.equal(await page.locator("main h1").count(),1);
    assert.equal(await page.locator("[data-aiwa-global-ending]").count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=2));
    for(const sel of [".work-hero",".work-trust","#work-index",".work-evidence",".work-capabilities",".work-page__tech-callout",".work-process",".work-conversion"]){
      const section=page.locator(sel);await section.scrollIntoViewIfNeeded();
      assert(await section.evaluate(el=>el.scrollWidth<=el.clientWidth+2),theme+" "+width+" "+sel+" overflow");
      await page.screenshot({path:dir+"/"+theme+"-"+width+"-"+sel.replace(/[^a-z0-9-]/gi,"")+".png"});
    }
    const cta=page.locator('[data-enquiry-placement="work-closing"]');
    await cta.focus();
    assert(await cta.evaluate(el=>document.activeElement===el&&getComputedStyle(el).outlineStyle!=="none"));
    await page.keyboard.press("Enter");
    await page.waitForURL(url=>pathOf(url.href)==="/contact");
    await page.locator(".contact-project-context").waitFor();
    await ctx.close();
  }
  fs.writeFileSync(dir+"/lab-performance.json",JSON.stringify({note:"Local Chromium samples, not field p75 or INP. No timing pass claim.",samples},null,2));
  const plain=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const pageNoJs=await plain.newPage();await load(pageNoJs,"/work");
  assert.equal(await pageNoJs.locator("[data-work-project]").count(),6);
  assert.equal(await pageNoJs.locator(".work-conversion__interests a").count(),4);
  await load(pageNoJs,"/contact?from=project&project=mymo-express#enquiries");
  assert.match(await pageNoJs.locator(".contact-intro__primary").getAttribute("href"),/^mailto:imaad@aiwamediagroup\.com\?cc=sameer@aiwamediagroup\.com&/);
  await plain.close();
  console.log("AIWA_WORK_RELEASE_QA_PASS",JSON.stringify(samples));
 }finally{await browser.close();}
})().catch(error=>{console.error("AIWA_WORK_RELEASE_QA_FAIL",error);process.exitCode=1;});
