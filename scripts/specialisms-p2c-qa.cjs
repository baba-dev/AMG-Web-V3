/* P2-C — nine public service stories plus directory, source evidence and routing. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const output="test-artifacts/specialisms-p2c";
const viewports=[[1440,900],[1280,800],[950,800],[768,850],[430,932],[390,844],[360,800],[320,700]];
const records=[["creatives","CREATIVES",1],["marketing","MARKETING",2],["tech","DEVELOPMENT",2],["it-support","IT SUPPORT",0],["branding","BRANDING",0],["events","EVENTS",0],["digital-advertising","DIGITAL ADVERTISING",2],["audio","AUDIO",0],["film-motion","FILM & MOTION",0]];
const stageHero=slug=>slug==="marketing"||slug==="creatives"; // these open on their own pinned stage (covered by marketing-widget-qa / creatives-hero-qa)
const publicSlug=slug=>({creatives:"creative-production",tech:"development"})[slug]||slug;
const canonicalOrigin=(process.env.AIWA_SITE_ORIGIN||"https://next.aiwamediagroup.com").replace(/\/+$/,"");
const apexOrigin="https://aiwamediagroup.com";
const archiveOrigin=process.env.AIWA_LEGACY_ARCHIVE_ORIGIN;
const legacySourceHost=canonicalOrigin===apexOrigin
  ? new URL(archiveOrigin||"https://not-configured.invalid").hostname
  : new URL(apexOrigin).hostname;
if(canonicalOrigin===apexOrigin&&archiveOrigin!=="https://legacy.aiwamediagroup.com")
 throw new Error("Apex specialisms QA needs the verified, configured legacy evidence archive");
fs.mkdirSync(output,{recursive:true});
const check=(v,message)=>assert.ok(v,message);
const pause=async page=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);};
const developmentSurfaces=async page=>page.locator(".spec-detail--tech main").evaluate(main=>{
 const root=main.closest(".spec-detail--tech"),probe=document.createElement("span");root.append(probe);
 const color=key=>{probe.style.color="var(--aiwa-"+key+")";return getComputedStyle(probe).color;};
 const paper=color("paper"),raised=color("paper-raised"),ink=color("paper-ink");probe.remove();
 const errors=[];
 for(const section of main.querySelectorAll(":scope > section,:scope > aside,:scope > nav")){
  const cs=getComputedStyle(section);
  const graded=cs.backgroundImage!=="none"&&cs.backgroundColor==="rgba(0, 0, 0, 0)";
  if((!graded&&![paper,raised].includes(cs.backgroundColor))||cs.color!==ink)errors.push(section.className+" "+cs.backgroundColor+" "+cs.color);
 }
 return errors;
});
const sample=async page=>page.evaluate(()=>{
 const rect=s=>{const x=document.querySelector(s);if(!x)return null;const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,width:r.width,height:r.height};};
 return {
  overflow:document.documentElement.scrollWidth-innerWidth,
  bg:getComputedStyle(document.querySelector(".spec-site")).backgroundColor,
  font:getComputedStyle(document.querySelector(".spec-site")).fontFamily,
  hero:rect(".spec-directory__hero,.spec-detail__hero,#marketing-hero,#creatives-hero"),
  headline:rect("#services-hero .ps-hero__headline,.spec-detail__hero-headline,#marketing-hero .ps-hero__headline,#creatives-hero .ps-hero__headline"),
  header:rect(".aiwa-inner-header"),
 };
});
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 const measurements=[];
 try{
  for(const [width,height] of viewports){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",deviceScaleFactor:1,colorScheme:"dark"});
   const page=await context.newPage();
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   try{
    const dir=await page.goto(origin+"/services",{waitUntil:"domcontentloaded",timeout:45000});
    assert.equal(dir?.status(),200,width+": directory failed to load");
    await pause(page);
    assert.equal(await page.locator("[data-specialisms-directory]").count(),1);
    assert.equal(await page.locator("[data-specialism-card]").count(),12,width+": cards");
    assert.deepEqual(await page.locator(".spec-directory__card-content h3").allTextContents(),["Creatives","Film & Motion","Audio","Marketing","Digital Advertising","Branding","Events","Development","Web Development","App Development","Management Systems","IT Support & Cloud Operations"]);
    assert.deepEqual(await page.locator(".spec-directory__card").evaluateAll(x=>x.map(v=>v.getAttribute("href"))),
      ["/services/creative-production", "/services/film-motion", "/services/audio", "/services/marketing", "/services/digital-advertising", "/services/branding", "/services/events", "/services/development", "/services/web-development", "/services/app-development", "/services/management-systems", "/services/it-support"],width+": wrong project href order");
    const state=await sample(page);
    check(state.overflow<=2,width+": directory overflow "+state.overflow);
    check(/space[_ ]?grotesk|aiwa roc grotesk/i.test(state.font),width+": directory body font "+state.font);
    const cards=await page.locator(".spec-directory__card").count();
    assert.equal(cards,12);
    const typography=await page.evaluate(()=>{const style=s=>getComputedStyle(document.querySelector(s));return {display:["#services-hero .ps-hero__headline",".spec-directory__gallery-heading h2",".spec-directory__card-content h3",".spec-directory__promise h2",".spec-directory__contact h2"].map(s=>style(s).fontFamily),body:[".ps-pillar-row__line",".spec-directory__card-content>p",".spec-directory__contact>a"].map(s=>style(s).fontFamily),italic:style("#services-hero .ps-hero__headline em").fontFamily,mono:style(".spec-directory__card-line").fontFamily};});
    check(typography.display.every(f=>/anton/i.test(f)),JSON.stringify(typography));
    check(typography.body.every(f=>/space[_ ]?grotesk/i.test(f)),JSON.stringify(typography));
    check(/barlow/i.test(typography.italic)&&/geist.*mono/i.test(typography.mono),JSON.stringify(typography));
    if(width===1440 || width===390 || width===320){
      await page.screenshot({path:output+"/"+width+"x"+height+"-directory-hero.png"});
      await page.evaluate(()=>document.getElementById("all-services").scrollIntoView({behavior:"instant",block:"start"}));
      await page.screenshot({path:output+"/"+width+"x"+height+"-directory-cards.png"});
    }
    for(const [slug,name,relatedCount] of records){
      const response=await page.goto(origin+"/services/"+publicSlug(slug),{waitUntil:"domcontentloaded",timeout:45000});
      assert.equal(response?.status(),200,width+"/"+slug+": missing static detail page");
      await pause(page);
      assert.equal(await page.locator("[data-specialism]").getAttribute("data-specialism"),slug);
      assert.equal((await page.locator("#specialism-heading").textContent()).trim().toUpperCase(),name);
      if(slug==="tech"){
        const menuLinks=await page.locator("#aiwa-mega-panel-development a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href")));
        assert.deepEqual(menuLinks,["/services/development","/services/web-development","/services/app-development","/services/management-systems","/services/it-support","/products/saas"],"Desktop Development menu");
        assert.deepEqual(await page.locator("#aiwa-mobile-group-development a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),menuLinks,"Mobile Development menu");
        assert.deepEqual(await developmentSurfaces(page),[],width+": canonical dark section surfaces");
        assert.equal(await page.locator("#dev-services .tech-scene").count(),6);
        assert.equal(await page.locator(".tech-wall__tile").count(),18);
        assert.equal(await page.locator("#dev-connected .dev-iot-card").count(),4);
        assert.equal(await page.locator(".dev-vendors article").count(),4);
        assert.equal(await page.locator(".dev-certifications__marks > div").count(),3);
        assert.equal(await page.locator(".dev-faq details").count(),6);
        check(/centralised, ai-enabled video monitoring/i.test(await page.locator("#dev-connected").innerText()),"Central surveillance command centre positioning missing");
        check(/dedicated email hosting/i.test(await page.locator("#dev-email").innerText()),"Dedicated hosting service missing");
        await page.locator(".dev-faq details").first().locator("summary").click();
        assert.equal(await page.locator(".dev-faq details").first().evaluate(el=>el.open),true);
        // The shared Organization schema may precede this route's Service.
        const schemas=(await page.locator('script[type="application/ld+json"]').allTextContents())
          .map(text=>JSON.parse(text));
        const schema=schemas.find(item=>item["@type"]==="Service");
        assert.ok(schema,"tech: Service schema missing");
        check(schema.name.toLowerCase().includes("development"),"tech: schema incorrect");
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),canonicalOrigin+"/services/development");
        assert.equal(await page.locator(".spec-detail__pager a").count(),2);
        const hero=await page.locator(".tech-hero").evaluate(n=>{const r=n.getBoundingClientRect(),h=document.querySelector(".tech-hero__headline").getBoundingClientRect();return {height:r.height,left:h.left,right:h.right};});
        check(hero.height>=200,width+"/tech: hero collapsed");
        check(hero.left>=-12&&hero.right<=width+12,width+"/tech: headline outside viewport "+JSON.stringify(hero));
        const small=await page.evaluate(()=>[...document.querySelectorAll(".tech-hero__bottom a,.spec-detail__pager a,.tech-finale a")].map(x=>({label:(x.textContent||"").trim().slice(0,25),height:x.getBoundingClientRect().height})));
        check(small.every(x=>x.height>=43.5),width+"/tech: undersized CTA "+JSON.stringify(small));
        assert.equal(await page.locator(".tech-hero__line>span").first().evaluate(x=>getComputedStyle(x).animationName),"none","tech: reduced-motion should disable hero animation");
        check((await sample(page)).overflow<=2,width+"/tech: horizontal overflow");
        continue;
      }
      if(slug==="it-support"||slug==="events"||slug==="branding"||slug==="digital-advertising"||slug==="audio"||slug==="film-motion"){
        if(slug==="film-motion"){
          for(const shot of ["Medium","Close","Wide"]){
            await page.getByRole("radio",{name:shot,exact:true}).check();
            assert.equal(await page.locator(".fm-notes p:visible").count(),1);
          }
        }
        const bespoke={"it-support":"it support",events:"events",branding:"branding","digital-advertising":"digital advertising",audio:"audio","film-motion":"film & motion"}[slug];
        assert.equal(await page.locator("#"+slug).count(),1,width+"/"+slug+": experience present");
        const schemas=(await page.locator('script[type="application/ld+json"]').allTextContents()).map(text=>JSON.parse(text));
        const schema=schemas.find(item=>item["@type"]==="Service");
        assert.ok(schema,slug+": Service schema present");
        check(schema.name.toLowerCase().includes(bespoke),slug+": schema incorrect");
        assert.match(await page.locator('link[rel="canonical"]').getAttribute("href"),new RegExp("/services/"+publicSlug(slug)+"$"),slug+" canonical");
        assert.equal(await page.locator(".spec-detail__pager a").count(),2);
        check((await sample(page)).overflow<=2,width+"/"+slug+": horizontal overflow");
        continue;
      }
      assert.equal(await page.locator(".spec-detail__approach li").count(),3,width+"/"+slug+": three approach phases");
      check(await page.locator(".spec-detail__capabilities li").count()>=3,width+"/"+slug+": capability evidence absent");
      assert.equal(await page.locator("[data-related-work]").count(),relatedCount,width+"/"+slug+": wrongly associated work");
      assert.equal(await page.locator("[data-no-verified-case-study]").count(),0);
      if(slug==="creatives") {
        const type=await page.evaluate(()=>{const s=q=>getComputedStyle(document.querySelector(q));return {display:[".ps-hero__headline",".spec-detail__thinking h2",".spec-detail__capabilities li h3",".creative-lab h2",".creative-lab__scene strong"].map(q=>s(q).fontFamily),body:[".spec-detail__thinking-text",".creative-lab__controls button",".creative-lab__caption p"].map(q=>s(q).fontFamily),emphasis:[".ps-hero__headline em",".creative-lab h2 em"].map(q=>({family:s(q).fontFamily,weight:s(q).fontWeight,style:s(q).fontStyle})),mono:s(".creative-lab__controls small").fontFamily};});
        check(type.display.every(f=>/anton/i.test(f)),JSON.stringify(type));
        check(type.body.every(f=>/space[_ ]?grotesk/i.test(f)),JSON.stringify(type));
        check(type.emphasis.every(f=>/barlow/i.test(f.family)&&f.weight==="900"&&f.style==="italic"),JSON.stringify(type));
        check(/geist.*mono/i.test(type.mono),JSON.stringify(type));
        assert.equal(await page.locator(".creative-lab__controls button").count(),6);
        await page.getByRole("button",{name:/Photography/}).click();
        assert.equal(await page.getByRole("button",{name:/Photography/}).getAttribute("aria-pressed"),"true");
        assert.equal(await page.locator(".creative-lab__scene strong").textContent(),"FOCUS.");
        const scenes=new Set();
        for(const control of await page.locator(".creative-lab__controls button").all()) {
          await control.click();
          assert.equal(await control.getAttribute("aria-pressed"),"true");
          assert.equal(await page.locator(".creative-lab__controls button[aria-pressed=true]").count(),1);
          scenes.add(await page.locator(".creative-lab__scene svg").innerHTML());
        }
        assert.equal(scenes.size,6,"Each discipline must have unique artwork");
        assert.equal(await page.locator(".creative-lab__scene strong").evaluate(el=>getComputedStyle(el).animationName),"none");
      }
      const hrefs=await page.locator("[data-related-work]").evaluateAll(list=>list.map(x=>new URL(x.href).pathname));
      check(hrefs.every(x=>x.startsWith("/work/")),slug+": related work must stay on Aiwa V3");
      const references=await page.locator(".spec-detail__sources a").evaluateAll(list=>list.map(x=>({
       href:x.href,protocol:new URL(x.href).protocol,domain:new URL(x.href).hostname,
       target:x.target,rel:x.rel
      })));
      check(references.length>=1 && references.every(x=>x.protocol==="https:"&&x.domain===legacySourceHost&&x.target==="_blank"&&x.rel.includes("noopener")),
        slug+": unsupported source URL");
      if(slug==="marketing"){
        assert.equal(await page.locator(".ps-concept, .work-manifesto .work-ink").count(),0);
        assert.equal(await page.locator(".marketing-signal").count(),1);
      } else if(!stageHero(slug))check(/conceptual/i.test(await page.locator("#specialism-art-caption").innerText()),
        slug+": original conceptual media not disclosed");
      assert.equal(await page.locator(".spec-detail__pager a").count(),2);
      // RootLayout publishes an Organization identity as well; select this
      // page's own schema by type rather than relying on script order.
      const structuredData=(await page.locator('script[type="application/ld+json"]').allTextContents())
        .map(JSON.parse);
      const schema=structuredData.find(item=>item["@type"]==="Service");
      assert.ok(schema,"Missing Service schema");
      assert.equal(schema["@type"],"Service");
      check(schema.name.toLowerCase().includes(slug==="tech"?"development":slug),slug+": schema incorrect");
      check((await page.title()).toLowerCase().includes(slug),slug+": page title missing");
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href")!==null,true);
      const state=await sample(page);
      check(state.overflow<=2,width+"/"+slug+": horizontal overflow "+state.overflow);
      check(state.hero.height>=200,width+"/"+slug+": hero collapsed");
      if(width>=1280&&!stageHero(slug)){ // marketing opens on its own stage + static tree (covered by marketing-widget-qa)
        check(state.hero.height<=height-83+20,
          width+"/"+slug+": first hero extends below the viewport "+state.hero.height);
      }
      if(!stageHero(slug)){
       const heroImage=page.locator(".spec-detail__art img");
       const imageDecoded=await heroImage.evaluate(async img=>{
        try{await img.decode();return img.naturalWidth>0 && img.naturalHeight>0;}
        catch{return false;}
       });
       check(imageDecoded,width+"/"+slug+": original service SVG did not decode");
      }
      check(state.headline.left>=-12 && state.headline.right<=width+12,
        width+"/"+slug+": headline content outside viewport "+JSON.stringify(state.headline));
      const minHeights=await page.evaluate(()=>[...document.querySelectorAll(
        ".spec-detail__hero-nav a,.spec-detail__hero-bottom a,.spec-detail__sources a,.spec-detail__pager a,.spec-detail__contact a"
       )].map(x=>({label:(x.textContent||"").trim().slice(0,25),height:x.getBoundingClientRect().height})));
      check(minHeights.every(x=>x.height>=43.5),width+"/"+slug+": undersized CTA "+JSON.stringify(minHeights));
      if(!stageHero(slug)){
       const motion=await page.locator(".spec-detail__hero-headline>span").first().evaluate(x=>getComputedStyle(x).animationName);
       assert.equal(motion,"none",slug+": reduced-motion should disable animations");
      }
      await page.evaluate(()=>document.getElementById("service-thinking").scrollIntoView({behavior:"instant",block:"start"}));
      const anchors=await page.evaluate(()=>{
       const header=document.querySelector(".aiwa-inner-header").getBoundingClientRect();
       const heading=document.querySelector("#service-thinking").getBoundingClientRect();
       return {headerBottom:header.bottom,sectionTop:heading.top};
      });
      check(anchors.sectionTop>=anchors.headerBottom-2,
        width+"/"+slug+": sticky header obscures service section "+JSON.stringify(anchors));
      check((await sample(page)).overflow<=2,width+"/"+slug+": scroll overflow");
      if(width===390 || width===1440){
        await page.evaluate(()=>scrollTo(0,0));
        await page.screenshot({path:output+"/"+width+"x"+height+"-"+slug+"-hero.png"});
        if(!stageHero(slug)){
         await page.evaluate(()=>document.querySelector(".spec-detail__art").scrollIntoView({behavior:"instant",block:"start"}));
         await page.screenshot({path:output+"/"+width+"x"+height+"-"+slug+"-art.png"});
        }
        await page.evaluate(()=>document.getElementById("service-thinking").scrollIntoView({behavior:"instant",block:"start"}));
        await page.screenshot({path:output+"/"+width+"x"+height+"-"+slug+"-thinking.png"});
        await page.evaluate(()=>document.querySelector(".spec-detail__related").scrollIntoView({behavior:"instant",block:"start"}));
        await page.screenshot({path:output+"/"+width+"x"+height+"-"+slug+"-related.png"});
      }
      measurements.push({width,height,slug,...state});
    }
    assert.deepEqual(errors,[],width+": browser page errors");
    // The new IA exposes service routes through the Creatives mega-menu group.
    const nav=page.locator('#aiwa-mega-panel-creatives a[href="/services/creative-production"]').first();
    assert.equal(await nav.getAttribute("href"),"/services/creative-production");
    if(width<=1120){
      const menu=page.locator(".aiwa-inner-header__menu");
      await menu.click();
      assert.equal(await menu.getAttribute("aria-expanded"),"true");
      await page.keyboard.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"),"false");
    }
   }finally{await context.close();}
  }
  // The six approved homepage disciplines are placeholders until their pages are completed.
  const home=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const homePage=await home.newPage();
  await homePage.goto(origin+"/",{waitUntil:"domcontentloaded"});
  assert.deepEqual(await homePage.locator(".aiwa-specialisms__row").evaluateAll(nodes=>nodes.map(x=>x.getAttribute("href"))),
    ["/services/creative-production", "/services/marketing", "/services/development", "/services/it-support", "/services/branding", "/services/events"],"Homepage must link completed Creatives and Development pages");
  assert.equal(await homePage.locator(".aiwa-specialisms__all").getAttribute("href"),"/services");
  assert.equal(await homePage.locator('#aiwa-mega-panel-creatives a[href="/services/creative-production"]').first().getAttribute("href"),"/services/creative-production");
  await home.close();
  // Both themes change actual surfaces; no opaque overlay or token regression.
  const themeCtx=await browser.newContext({viewport:{width:390,height:844},colorScheme:"dark"});
  const theme=await themeCtx.newPage();
  await theme.goto(origin+"/services/development",{waitUntil:"domcontentloaded"});
  await pause(theme);
  assert.equal(await theme.locator(".tech-hero").evaluate(x=>getComputedStyle(x).backgroundColor),"rgb(15, 15, 15)");
  assert.deepEqual(await developmentSurfaces(theme),[],"Development dark theme surfaces");
  await theme.locator(".aiwa-theme-toggle").click();
  await theme.waitForFunction(()=>document.documentElement.classList.contains("light"));
  assert.deepEqual(await developmentSurfaces(theme),[],"Development light theme surfaces");
  assert.equal(await theme.locator(".tech-hero").evaluate(x=>getComputedStyle(x).backgroundColor),"rgb(245, 245, 243)");
  assert.equal(await theme.locator(".aiwa-inner-header").evaluate(x=>getComputedStyle(x).backgroundColor),"rgb(245, 245, 243)");
  await theme.screenshot({path:output+"/390x844-tech-light.png"});
  await theme.goto(origin+"/services/development#dev-email",{waitUntil:"domcontentloaded"});
  await theme.waitForFunction(()=>document.querySelector("#dev-email")!==null);
  check((await sample(theme)).overflow<=2,"Development deep-link layout overflow");
  await theme.locator("#dev-connected").scrollIntoViewIfNeeded();
  await theme.screenshot({path:output+"/390x844-development-iot-light.png"});
  await theme.locator(".dev-faq").scrollIntoViewIfNeeded();
  await theme.screenshot({path:output+"/390x844-development-faq-light.png"});
  // Light mode at narrow and intermediate widths.
  for(const width of [320,360,390,430,600,601,767,768,950,1024,1440]){
   await theme.setViewportSize({width,height:844});
   check((await sample(theme)).overflow<=2,width+": light Development overflow");
   assert.deepEqual(await developmentSurfaces(theme),[],width+": light canonical surfaces");
  }
  await theme.setViewportSize({width:844,height:390});
  check((await sample(theme)).overflow<=2,"Landscape Development overflow");
  await theme.setViewportSize({width:390,height:844});
  await theme.goto(origin+"/services",{waitUntil:"domcontentloaded"});
  await pause(theme);
  assert.equal(await theme.locator(".spec-directory__hero").evaluate(x=>getComputedStyle(x).backgroundColor),"rgb(245, 245, 243)");
  await themeCtx.close();
  const motionContext=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  const motionPage=await motionContext.newPage();
  await motionPage.goto(origin+"/services/development",{waitUntil:"domcontentloaded"});
  assert.equal(await motionPage.locator(".tech-hero__line>span").first().evaluate(el=>getComputedStyle(el).animationName),"tech-rise","Hero entrance runs when motion is allowed");
  await motionContext.close();
  // No JavaScript still yields every service card and full narrative content.
  const noJs=await browser.newContext({viewport:{width:360,height:800},javascriptEnabled:false});
  const noJsPage=await noJs.newPage();
  await noJsPage.goto(origin+"/services",{waitUntil:"domcontentloaded"});
  assert.equal(await noJsPage.locator(".spec-directory__card").count(),12);
  await noJsPage.goto(origin+"/services/development",{waitUntil:"domcontentloaded"});
  assert.equal(await noJsPage.locator("#dev-services .tech-scene").count(),6);
  assert.equal(await noJsPage.locator(".tech-wall__tile").count(),18);
  assert.equal(await noJsPage.locator(".dev-iot-card").count(),4);
  assert.equal(await noJsPage.locator(".dev-faq details").count(),6);
  await noJsPage.goto(origin+"/services/creative-production",{waitUntil:"domcontentloaded"});
  assert.ok(await noJsPage.locator(".spec-detail__capabilities li").count()>=3);
  assert.equal(await noJsPage.locator("[data-specialism]").getAttribute("data-specialism"),"creatives");
  await noJs.close();
  fs.writeFileSync(output+"/measurements.json",JSON.stringify(measurements,null,2));
  console.log("AIWA_SPECIALISMS_P2C_PASS",JSON.stringify({routes:8,viewports:viewports.length,serviceChecks:measurements.length}));
 }finally{await browser.close();}
})().catch(err=>{console.error("AIWA_SPECIALISMS_P2C_FAIL",err);process.exitCode=1;});
