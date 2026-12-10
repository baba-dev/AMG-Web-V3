/** Chromium editorial Work directory audit. Build must be exported and served first. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const base=process.env.AIWA_TEST_URL||"http://127.0.0.1:4173";
const folder="test-artifacts/work-directory";
const viewports=[[1920,1080],[1440,900],[1280,800],[1024,800],[950,800],[768,850],[430,932],[390,844],[360,800],[320,700]];
const expected={all:6,brand:3,marketing:2,production:1,digital:2,featured:1};
const expectedMembers={
  brand:["mymo-express","casabella-oman","razmazaan"],
  marketing:["mymo-express","casabella-oman"],
  production:["aqua-petro"],
  digital:["aqua-petro","vitamin-phones"],
  featured:["best-genetco"]
};
const slugs=["mymo-express","casabella-oman","best-genetco","aqua-petro","razmazaan","vitamin-phones"];
fs.mkdirSync(folder,{recursive:true});
function check(value,message){assert.ok(value,message);}
async function settle(page){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(80);}
async function geometry(page){return page.evaluate(()=>{
 const box=sel=>{const el=document.querySelector(sel);if(!el)return null;const r=el.getBoundingClientRect();
  return {left:r.left,right:r.right,width:r.width,height:r.height};};
 return {viewport:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,hero:box(".work-hero"),
  heading:box(".work-hero h1"),nav:box(".aiwa-inner-header"),cards:document.querySelectorAll("[data-work-project]").length,
  font:getComputedStyle(document.querySelector(".work-page")).fontFamily,
  paper:(document.querySelector(".work-page__paper") ? getComputedStyle(document.querySelector(".work-page__paper")).backgroundColor : null)};
});}
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 const report=[];
 try{
  for(const [width,height] of viewports){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",deviceScaleFactor:1});
   const page=await context.newPage();
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   try{
    const response=await page.goto(base+"/work",{waitUntil:"domcontentloaded",timeout:45000});
    assert.equal(response.status(),200,"/work route should load");
    await settle(page);
    check(await page.locator("h1").innerText().then(t=>t.includes("NOISE")),
      width+": hero heading missing");
    const initial=await geometry(page);
    assert.equal(initial.cards,6,width+": six server-rendered cards required");
    const type=await page.evaluate(()=>{
      const style=s=>getComputedStyle(document.querySelector(s));
      return {
        display:[".work-hero h1",".work-page__index-header h2",".work-gallery__client",".work-process h2",".work-page__outro h2"].map(s=>style(s).fontFamily),
        body:[".work-hero__project p",".work-gallery__desc"].map(s=>style(s).fontFamily),
        ui:[".work-gallery__filters button",".work-page__contact-link"].map(s=>style(s).fontFamily),
        emphasis:style(".work-hero h1 em").fontFamily,
        italic:style(".work-hero h1 em").fontStyle,
        index:style(".work-gallery__number").fontFamily
      };
    });
    check(type.display.every(x=>/anton/i.test(x)),width+": portfolio display typography drift "+JSON.stringify(type));
    check(type.body.every(x=>/space[_ ]?grotesk|aiwa roc grotesk/i.test(x)),width+": portfolio reading typography drift");
    check(type.ui.every(x=>/space[_ ]?grotesk/i.test(x)&&!/aiwa roc grotesk/i.test(x)),width+": UI typography drift");
    check(/barlow/i.test(type.emphasis)&&type.italic==="italic",width+": italic emphasis drift");
    check(/geist.*mono/i.test(type.index),width+": project index typography drift");
    check(initial.overflow<=2,width+": initial overflow "+initial.overflow);
    check(/space[_ ]?grotesk|aiwa roc grotesk/i.test(initial.font),
      width+": Work font stack differs "+initial.font);
    assert.equal(initial.paper,"rgb(15, 15, 15)",width+": dark Work surface mismatch");
    const surfaces=await page.evaluate(()=>Object.fromEntries(
      [".work-gallery",".work-process",".aiwa-footer"].map(selector=>[
        selector,getComputedStyle(document.querySelector(selector)).backgroundColor
      ])
    ));
    assert.equal(surfaces[".work-gallery"],"rgb(15, 15, 15)",width+": dark gallery");
    assert.equal(surfaces[".work-process"],"rgb(23, 23, 22)",width+": dark process");
    assert.equal(surfaces[".aiwa-footer"],"rgb(15, 15, 15)",width+": global dark footer");
    const hrefs=await page.locator(".work-gallery__link").evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname));
    assert.deepEqual(hrefs,slugs.map(slug=>"/work/"+slug),width+": local project routes missing");
    const listSwitch=page.locator('[data-view-button="list"]');
    const gridSwitch=page.locator('[data-view-button="grid"]');
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-view"),"list",width+": default view must be list");
    assert.equal(await listSwitch.getAttribute("aria-pressed"),"true",width+": default list active");
    assert.equal(new URL(page.url()).searchParams.get("view"),null,width+": clean default URL");
    await gridSwitch.click();
    await listSwitch.click();
    assert.equal(await listSwitch.getAttribute("aria-pressed"),"true",width+": list toggle state");
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-view"),"list",width+": list view");
    assert.equal(new URL(page.url()).searchParams.get("view"),"list",width+": list deep link");
    assert.equal(await page.locator(".work-gallery__link").count(),6,width+": list retains all routes");
    const mediaIntegrity=await page.locator("[data-work-project] img[data-media-id]").evaluateAll(images=>images.map(image=>({
      complete:image.complete,naturalWidth:image.naturalWidth,alt:image.alt,srcset:image.getAttribute("srcset"),
      provenance:image.dataset.mediaProvenance,
    })));
    check(mediaIntegrity.length===6 && mediaIntegrity.every(image=>image.complete&&image.naturalWidth>0&&image.alt.length>=40&&image.srcset?.includes("320w")&&image.provenance==="conceptual-editorial-art"),
      width+": responsive gallery media integrity "+JSON.stringify(mediaIntegrity));
    if(width<=767){
      const mobileType=await page.locator("[data-work-project]").first().evaluate(card=>{
        const title=card.querySelector(".work-gallery__title").getBoundingClientRect();
        const discipline=card.querySelector(".work-gallery__discipline").getBoundingClientRect();
        const client=card.querySelector(".work-gallery__client");
        return {subtitleBottom:title.bottom,disciplineTop:discipline.top,
          clientSize:parseFloat(getComputedStyle(client).fontSize)};
      });
      check(mobileType.disciplineTop>=mobileType.subtitleBottom-1,
        width+": mobile list metadata overlaps subtitle "+JSON.stringify(mobileType));
      check(mobileType.clientSize>=19,width+": mobile list client typography too small");
      const filters=await page.locator(".work-gallery__filters button").evaluateAll(nodes=>
        nodes.map(node=>{
          const r=node.getBoundingClientRect();
          return {left:r.left,right:r.right,top:r.top,height:r.height};
        })
      );
      check(filters.length===6 && filters.every(r=>r.left>=0 && r.right<=width+1 && r.height>=44),
        width+": filter category clipped "+JSON.stringify(filters));
      check([0,2,4].every(i=>Math.abs(filters[i].top-filters[i+1].top)<=1) &&
            filters[2].top>filters[0].top && filters[4].top>filters[2].top,
        width+": expected three complete two-column filter rows");
    }
    await page.locator('[data-filter-button="brand"]').click();
    assert.equal(await page.locator("[data-work-project]").count(),3,width+": list filter works");
    assert.equal(new URL(page.url()).searchParams.get("view"),"list",width+": filter keeps view");
    await page.locator('[data-filter-button="all"]').click();
    check((await geometry(page)).overflow<=2,width+": list causes horizontal overflow");
    // Stable screenshot composition: start at controls below the sticky header.
    await page.evaluate(()=>{
      const controls=document.querySelector(".work-gallery__filterbar");
      const header=document.querySelector(".aiwa-inner-header");
      const top=window.scrollY+controls.getBoundingClientRect().top-
        (header?.getBoundingClientRect().height||0);
      window.scrollTo({top:Math.max(0,top),behavior:"instant"});
    });
    await page.screenshot({path:folder+"/"+width+"x"+height+"-list.png"});
    // List media, descriptions and metadata must be present before hover.
    const firstLink=page.locator(".work-gallery__link").first();
    const inspectRow=()=>firstLink.evaluate(link=>{
      const art=link.querySelector(".work-gallery__art");
      const desc=link.querySelector(".work-gallery__desc");
      const label=link.querySelector(".work-gallery__discipline");
      const image=art.querySelector("img");
      const a=art.getBoundingClientRect(), d=desc.getBoundingClientRect();
      const visible=el=>{const c=getComputedStyle(el);return c.display!=="none"&&c.visibility==="visible"&&Number(c.opacity)>.9&&el.getBoundingClientRect().height>0;};
      return {art:visible(art),desc:visible(desc),label:visible(label),overlap:a.right>d.left+1&&a.left<d.right-1&&a.bottom>d.top+1&&a.top<d.bottom-1,src:image.getAttribute("src")};
    });
    const resting=await inspectRow();
    check(resting.art&&resting.desc&&resting.label&&!resting.overlap,width+": list resting content "+JSON.stringify(resting));
    if(width>=950){
      await firstLink.hover();
      const hover=await inspectRow();
      check(hover.art&&hover.desc&&hover.label&&!hover.overlap,width+": hover must not obscure content "+JSON.stringify(hover));
      await firstLink.focus();
      const focus=await inspectRow();
      check(focus.art&&focus.desc&&focus.label&&!focus.overlap,width+": keyboard focus must retain content "+JSON.stringify(focus));
      await page.screenshot({path:folder+"/"+width+"x"+height+"-list-hover.png"});
    }
    await page.goto(base+"/work",{waitUntil:"domcontentloaded"});
    await settle(page);
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-view"),"list",
      width+": list preference should restore from storage");
    await gridSwitch.click();
    assert.equal(await gridSwitch.getAttribute("aria-pressed"),"true",width+": grid state");
    assert.equal(new URL(page.url()).searchParams.get("view"),"grid",width+": grid deep link");
    await page.reload({waitUntil:"domcontentloaded"});
    await settle(page);
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-view"),"grid",width+": explicit grid survives reload");
    for(const [name,count] of Object.entries(expected)){
     await page.locator('[data-filter-button="'+name+'"]').click();
     await page.waitForTimeout(80);
     assert.equal(await page.locator("[data-work-project]").count(),count,
       width+": filtered "+name+" count");
     assert.equal(await page.locator('[data-filter-button="'+name+'"]').getAttribute("aria-pressed"),"true",
       width+": filter not announced");
     if(name!=="all") assert.deepEqual(await page.locator("[data-work-project]").evaluateAll(nodes=>nodes.map(n=>n.dataset.workProject)),expectedMembers[name],width+": exact capability membership "+name);
     check(await page.locator(".work-gallery__desc").evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).display!=="none"&&n.getBoundingClientRect().height>0)),width+": grid summaries visible");
     check((await geometry(page)).overflow<=2,width+": filtered grid overflow");
     const search=new URL(page.url()).searchParams.get("category");
     assert.equal(search,name==="all"?null:name,width+": filter URL mismatch");
    }
    await page.goBack({waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("[data-work-gallery]").dataset.filter==="digital");
    assert.deepEqual(await page.locator("[data-work-project]").evaluateAll(nodes=>nodes.map(n=>n.dataset.workProject)),expectedMembers.digital,width+": Back restores capability");
    await page.goForward({waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("[data-work-gallery]").dataset.filter==="featured");
    await page.reload({waitUntil:"domcontentloaded"}); await settle(page);
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-filter"),"featured",width+": deep link reload");
    assert.equal(await page.locator("[data-work-gallery]").getAttribute("data-view"),"grid",width+": deep link grid");
    // Explicitly restore all.
    await page.locator('[data-filter-button="all"]').click();
    assert.equal(await page.locator("[data-work-project]").count(),6);
    const menu=page.locator(".aiwa-inner-header__menu");
    if(width<=1120){
      check(await menu.isVisible(),width+": mobile menu is missing");
      await menu.click();
      assert.equal(await menu.getAttribute("aria-expanded"),"true");
      check(await page.locator("#aiwa-mega-mobile-inner a").first().isVisible(),
        width+": drawer links invisible");
      await page.keyboard.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"),"false");
      const taps=await page.evaluate(()=>[...document.querySelectorAll(
        ".aiwa-inner-header__menu,.aiwa-theme-toggle,.work-gallery__filters button,.work-gallery__view-controls button"
       )].map(x=>({title:x.textContent.trim(),height:x.getBoundingClientRect().height})));
      check(taps.every(t=>t.height>=43.5),
        width+": essential touch targets too short "+JSON.stringify(taps));
    }else{
      check(await page.locator(".aiwa-mega--inner .aiwa-mega__triggers").isVisible(),width+": desktop nav missing");
    }
    const footerLinks=page.locator(".aiwa-footer__links a");
    assert.equal(await footerLinks.count(),17,width+": approved footer links missing");
    assert.equal(await footerLinks.filter({hasText:"Resources"}).first().getAttribute("href"),"/resources",width+": resources must remain discoverable");
    assert.ok(await footerLinks.evaluateAll(links=>links.every(link=>/^\/[a-z]/.test(link.getAttribute("href")||"") || (link.getAttribute("href")==="#" && link.textContent.trim()==="Legal" && link.getAttribute("aria-disabled")==="true"))),width+": footer links must be published routes or the approved disabled Legal placeholder");
    assert.equal(await footerLinks.filter({hasText:/^Legal$/}).count(),1,width+": one Legal placeholder");
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:folder+"/"+width+"x"+height+"-hero.png"});
    await page.evaluate(()=>document.getElementById("work-index").scrollIntoView({behavior:"instant",block:"start"}));
    await page.screenshot({path:folder+"/"+width+"x"+height+"-index.png"});
    const first=page.locator("[data-work-project]").first();
    await first.scrollIntoViewIfNeeded();
    await page.screenshot({path:folder+"/"+width+"x"+height+"-gallery.png"});
    check((await geometry(page)).overflow<=2,width+": scroll-induced horizontal overflow");
    assert.deepEqual(errors,[],width+": browser pageerrors");
    report.push({width,height,...initial});
    await page.goto(base+"/work/mymo-express",{waitUntil:"domcontentloaded"});
    await settle(page);
    check(await page.locator("#project-heading").innerText().then(t=>t.includes("MYMO")),
      width+": project page missing");
    assert.equal(await page.locator(".work-project__next a").count(),2);
    check((await geometry(page)).overflow<=2,width+": project overview overflow");
    await page.screenshot({path:folder+"/"+width+"x"+height+"-project.png"});
   } finally{await context.close();}
  }
  // Every static project exists, with source-backed description and internal navigation.
  const context=await browser.newContext();
  const page=await context.newPage();
  for(const slug of slugs){
   const response=await page.goto(base+"/work/"+slug,{waitUntil:"domcontentloaded"});
   assert.equal(response.status(),200,slug+": no generated static page");
   assert.equal(await page.locator(".work-project__source").count(),1);
  }
  await context.close();
  // No JavaScript still exposes the portfolio and real links to project pages.
  const plain=await browser.newContext({javascriptEnabled:false,viewport:{width:390,height:844}});
  const plainPage=await plain.newPage();
  await plainPage.goto(base+"/work",{waitUntil:"domcontentloaded"});
  assert.equal(await plainPage.locator("[data-work-project]").count(),6);
  assert.equal(await plainPage.locator("[data-work-gallery]").getAttribute("data-view"),"list","server-rendered default");
  await plain.close();
  // W0: assert shared roles against the actual homepage, not a second route palette.
  for(const [width,height] of [[320,700],[390,844],[768,850],[1024,800],[1440,900]]){
    for(const theme of ["dark","light"]){
      const context=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:"reduce"});
      try{
        await context.addInitScript(value=>localStorage.setItem("theme",value),theme);
        const page=await context.newPage();
        const tokens=()=>page.evaluate(()=>{
          const css=getComputedStyle(document.querySelector(".aiwa-site"));
          return Object.fromEntries(["--aiwa-paper","--aiwa-paper-raised","--aiwa-paper-ink","--aiwa-paper-muted","--aiwa-paper-rule","--aiwa-gutter","--type-display","--type-emphasis","--type-body","--type-mono"].map(key=>[key,css.getPropertyValue(key).trim()]));
        });
        await page.goto(base+"/",{waitUntil:"domcontentloaded"}); await settle(page);
        const home=await tokens();
        await page.screenshot({path:folder+"/w0-"+theme+"-"+width+"-home.png"});
        await page.goto(base+"/work",{waitUntil:"domcontentloaded"}); await settle(page);
        assert.deepEqual(await tokens(),home,theme+" "+width+": shared Home/Work tokens");
        const result=await page.evaluate(async()=>{
          const root=document.querySelector(".work-page");
          const style=s=>getComputedStyle(document.querySelector(s));
          const probe=document.createElement("span");
          root.append(probe);
          const resolve=token=>{probe.style.color="var("+token+")";return getComputedStyle(probe).color;};
          const size=token=>{probe.style.fontSize="var("+token+")";return getComputedStyle(probe).fontSize;};
          const paper=resolve("--aiwa-paper"),raised=resolve("--aiwa-paper-raised"),ink=resolve("--aiwa-paper-ink"),muted=resolve("--aiwa-paper-muted"),accent=resolve("--aiwa-accent-warm");
          const chapter=size("--type-portfolio-chapter");
          const rgb=color=>color.match(/[\d.]+/g).slice(0,3).map(Number);
          const luminance=color=>rgb(color).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
          const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
          probe.remove();
          const roc=document.documentElement.dataset.aiwaRoc==="true";
          const reading=style(".work-hero__project p").fontFamily;
          const rocLoaded=roc?await document.fonts.load('16px "Aiwa Roc Grotesk Web"').then(faces=>faces.some(face=>face.status==="loaded")):false;
          return {theme:document.documentElement.classList.contains("light")?"light":"dark",paper,raised,ink,chapter,reading,roc,rocLoaded,
            ui:style(".work-gallery__filters button").fontFamily,
            backgrounds:[".work-hero",".work-page__paper",".work-gallery",".work-page__outro"].map(s=>style(s).backgroundColor),
            raisedBackgrounds:[".work-process",".work-page__tech-callout"].map(s=>style(s).backgroundColor),
            headings:[".work-page__index-header h2",".work-process h2",".work-page__tech-callout h2"].map(s=>style(s).fontSize),
            contrast:[contrast(ink,paper),contrast(muted,paper),contrast(muted,raised),contrast(accent,paper),contrast(accent,raised)],
            overflow:document.documentElement.scrollWidth-innerWidth};
        });
        assert.equal(result.theme,theme);
        assert(result.backgrounds.every(color=>color===result.paper),JSON.stringify(result));
        assert(result.raisedBackgrounds.every(color=>color===result.raised),JSON.stringify(result));
        assert(result.headings.every(size=>size===result.chapter),JSON.stringify(result));
        assert(result.contrast.every(ratio=>ratio>=4.5),JSON.stringify(result));
        assert(result.overflow<=2,JSON.stringify(result));
        assert(/space[_ ]?grotesk/i.test(result.ui)&&!/aiwa roc grotesk/i.test(result.ui));
        assert(result.roc?/aiwa roc grotesk/i.test(result.reading)&&result.rocLoaded:/space[_ ]?grotesk/i.test(result.reading)&&!/aiwa roc grotesk/i.test(result.reading),JSON.stringify(result));
        await page.screenshot({path:folder+"/w0-"+theme+"-"+width+"-work-hero.png"});
        await page.locator("#work-index").scrollIntoViewIfNeeded();
        await page.screenshot({path:folder+"/w0-"+theme+"-"+width+"-work-index.png"});
        // W4: public trust/evidence and own-product media remain legible and
        // interactive in both themes, including at 320px.
        const trust=page.locator(".work-trust");
        assert.equal(await trust.locator('a[href="/about/clients"]').count(),1);
        assert.equal(await trust.locator(".work-trust__names a").count(),5);
        assert.equal(await trust.locator("img").count(),0,"directory-only marks must not leak into Work");
        assert.equal(await page.locator(".work-page .work-ticker").count(),0);
        const evidence=page.locator(".work-evidence");
        assert.equal(await evidence.locator("[data-work-evidence]").count(),2);
        assert.match(await evidence.locator('[data-work-evidence="mymo-express"]').innerText(),/3,000[\s\S]*30 days/i);
        assert.match(await evidence.locator('[data-work-evidence="casabella-oman"]').innerText(),/105K[\s\S]*seven days/i);
        assert.match(await evidence.locator(".work-evidence__source").innerText(),/historical reported/i);
        assert.equal(await evidence.locator('a[href="/work/case-studies"]').count(),1);
        assert.equal(await page.locator(".work-capabilities__list li").count(),3);
        const technology=page.locator(".work-page__tech-callout");
        assert.equal(await technology.locator('a[href="/portfolio/development"]').count(),1);
        assert.equal(await technology.locator('a[href="/work/aiwa-creators"]').count(),2);
        await technology.scrollIntoViewIfNeeded();
        const images=await technology.locator("img").evaluateAll(async nodes=>Promise.all(nodes.map(async node=>{
          node.loading="eager"; await node.decode(); return {src:node.currentSrc,width:node.naturalWidth};
        })));
        assert.equal(images.length,2);
        assert(images.every(img=>img.width>0&&img.src.includes("/media/technology/aiwa-creators/")),JSON.stringify(images));
        assert.equal(await page.locator(".work-process__output").count(),3);
        for(const section of [trust,evidence,page.locator(".work-capabilities"),technology,page.locator(".work-process")]){
          assert(await section.evaluate(el=>{
            const r=el.getBoundingClientRect();
            return r.left>=-1&&r.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+2;
          }),theme+" "+width+": W4 section overflow");
        }
        await page.screenshot({path:folder+"/w4-"+theme+"-"+width+"-technology.png"});
        await evidence.scrollIntoViewIfNeeded();
        await page.screenshot({path:folder+"/w4-"+theme+"-"+width+"-evidence.png"});

      }finally{await context.close();}
    }
  }
  // W5: real project-to-contact journey, including route transition.
  const enquiryContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  try{
    const page=await enquiryContext.newPage();
    await page.goto(base+"/work",{waitUntil:"domcontentloaded"}); await settle(page);
    assert.equal(await page.locator(".work-conversion__interests a").count(),4);
    assert.equal(await page.locator('[data-enquiry-placement="work-hero"]').count(),0);
    const link=page.locator('.work-conversion__interests a[href*="interest=brand"]');
    await link.click();
    await page.waitForURL(url=>url.pathname.replace(/\/$/,"")==="/contact"&&url.searchParams.get("interest")==="brand"&&url.hash==="#enquiries");
    await page.locator(".contact-project-context").waitFor();
    assert.match(await page.locator(".contact-project-context h3").innerText(),/Brand identity/);
    await page.goto(base+"/work/mymo-express",{waitUntil:"domcontentloaded"});
    const projectLink=page.locator('[data-enquiry-placement="case-closing"]');
    await projectLink.click();
    await page.waitForURL(url=>url.pathname.replace(/\/$/,"")==="/contact"&&url.searchParams.get("project")==="mymo-express");
    await page.locator(".contact-project-context").waitFor();
    assert.match(await page.locator(".contact-project-context h3").innerText(),/MYMO EXPRESS/);
  }finally{await enquiryContext.close();}
  // W1: source-backed covers, explicit manual controls and motion preferences.
  for(const reducedMotion of ["reduce","no-preference"]){
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion});
    try{
      const page=await context.newPage();
      await page.goto(base+"/work",{waitUntil:"domcontentloaded"}); await settle(page);
      const frame=page.getByRole("region",{name:"Featured projects"});
      const active=frame.locator('.work-hero__slide[data-active="true"]');
      const link=frame.locator(".work-hero__frame-link");
      const pause=frame.getByRole("button",{name:/Pause featured projects|Play featured projects/});
      assert.equal(await frame.locator(".work-hero__slide").count(),3);
      assert.equal(await active.getAttribute("src"),"/media/work/mymo-express/archive-1080.webp");
      assert.equal(await link.getAttribute("href"),"/work/mymo-express");
      const geometry=await page.locator(".work-hero").evaluate(el=>{
        const h=el.querySelector("h1").getBoundingClientRect(), f=el.querySelector(".work-hero__frame").getBoundingClientRect();
        return {headingRight:h.right,frameLeft:f.left,overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert(geometry.headingRight<=geometry.frameLeft+1&&geometry.overflow<=2,JSON.stringify(geometry));
      if(reducedMotion==="reduce"){
        assert(await pause.isDisabled());
        assert.equal(await frame.getAttribute("data-playing"),"false");
      }else{
        await frame.getByRole("button",{name:"Pause featured projects"}).click();
        assert.equal(await frame.getAttribute("data-playing"),"false");
      }
      await frame.getByRole("button",{name:"Next project"}).click();
      assert.equal(await active.getAttribute("src"),"/media/work/casabella-oman/archive-1080.webp");
      assert.equal(await link.getAttribute("href"),"/work/casabella-oman");
      await frame.getByRole("button",{name:"Next project"}).click();
      assert.equal(await active.getAttribute("src"),"/media/work/vitamin-phones/cover-1440.webp");
      assert.match(await frame.locator(".work-hero__source").innerText(),/CONCEPTUAL/);
      await frame.getByRole("button",{name:"Next project"}).click();
      assert.equal(await link.getAttribute("href"),"/work/mymo-express");
      await frame.getByRole("button",{name:"Previous project"}).click();
      assert.equal(await link.getAttribute("href"),"/work/vitamin-phones");
      await frame.getByRole("button",{name:"MYMO EXPRESS",exact:true}).click();
      assert.equal(await frame.getByRole("button",{name:"MYMO EXPRESS",exact:true}).getAttribute("aria-pressed"),"true");
      await page.setViewportSize({width:320,height:700});
      assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=2,"W1 mobile hero overflow");
      assert(await frame.locator(".work-hero__controls button").evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().width>=44&&node.getBoundingClientRect().height>=44)));
      await page.screenshot({path:folder+"/w1-"+reducedMotion+"-320.png",fullPage:false});
    }finally{await context.close();}
  }
  // Saved theme control works on desktop and does not break paper contrast.
  const themeContext=await browser.newContext({viewport:{width:1440,height:900}});
  const themePage=await themeContext.newPage();
  await themePage.goto(base+"/work",{waitUntil:"domcontentloaded"});
  const initialThemeBg=await themePage.locator(".work-hero").evaluate(el=>getComputedStyle(el).backgroundColor);
  await themePage.locator(".aiwa-theme-toggle").click();
  await themePage.waitForTimeout(140);
  check(await themePage.evaluate(()=>document.documentElement.classList.contains("light")),
    "animated theme toggle failed to activate light mode");
  const afterThemeBg=await themePage.locator(".work-hero").evaluate(el=>getComputedStyle(el).backgroundColor);
  check(afterThemeBg!==initialThemeBg,"light theme must change the Work hero surface");
  check(await themePage.locator(".aiwa-inner-header").evaluate(el=>getComputedStyle(el).color)==="rgb(10, 10, 10)",
    "light theme header must have readable dark text");
  assert.equal(await themePage.locator(".work-page__paper").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(245, 245, 243)");
  assert.equal(await themePage.locator(".work-gallery").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(245, 245, 243)");
  assert.equal(await themePage.locator(".work-process").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(233, 231, 223)");
  assert.equal(await themePage.locator(".aiwa-footer").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(245, 245, 243)");
  await themePage.locator('[data-view-button="list"]').click();
  const frameLightList=()=>themePage.evaluate(()=>{
    const controls=document.querySelector(".work-gallery__filterbar");
    const header=document.querySelector(".aiwa-inner-header");
    window.scrollTo({top:Math.max(0,window.scrollY+controls.getBoundingClientRect().top-
      (header?.getBoundingClientRect().height||0)),behavior:"instant"});
  });
  await frameLightList();
  await themePage.screenshot({path:folder+"/1440x900-light-list.png"});
  await themePage.setViewportSize({width:390,height:844});
  await frameLightList();
  await themePage.screenshot({path:folder+"/390x844-light-list.png"});
  const lightOverflow=await themePage.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  check(lightOverflow<=2,"light mobile list horizontal overflow "+lightOverflow);
  await themeContext.close();
  fs.writeFileSync(folder+"/measurements.json",JSON.stringify(report,null,2));
  console.log("AIWA_WORK_DIRECTORY_AUDIT_PASS",JSON.stringify({viewports:viewports.length,projects:slugs.length,filters:Object.keys(expected).length,views:["grid","list"],themes:["dark","light"]}));
 }finally{await browser.close();}
})().catch(error=>{console.error("AIWA_WORK_DIRECTORY_AUDIT_FAIL",error);process.exitCode=1;});
