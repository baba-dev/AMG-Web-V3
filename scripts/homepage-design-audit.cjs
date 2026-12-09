/* Source-backed Aiwa design system smoke test.
 * Quantifies fonts, paper/ink, section gutters, and mobile tap targets.
 * Intentionally does not claim pixel-perfect equivalence with licensed
 * The Romans typography or media. Generates inspectable screenshots/JSON.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");
const URL = process.env.AIWA_TEST_URL || "http://127.0.0.1:4173/";
const output = "test-artifacts/design-audit";
fs.mkdirSync(output, { recursive: true });
const breakpoints = [
  [1920, 1080], [1440, 900], [1280, 800], [950, 800],
  [768, 850], [430, 932], [390, 844], [360, 800], [320, 700]
];
const testSelectors = [
  [".aiwa-brand--header", "brand"],
  [".aiwa-hero__headline", "hero"],
  [".aiwa-specialisms__row", "specialisms"],
  [".aiwa-about__heading", "about"],
  [".aiwa-about__description", "about-body"],
  [".aiwa-work__headline", "work"],
  [".aiwa-saas h2", "saas"],
  [".aiwa-voices__heading", "voices"],
  [".aiwa-footer__intro p", "footer"],
];
(async () => {
  const browser = await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
  const results = [];
  try {
    for (const [width, height] of breakpoints) {
      const context = await browser.newContext({
        viewport: {width,height}, deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      try {
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        await page.goto(URL, {waitUntil:"domcontentloaded",timeout:30000});
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(180);
        const initial = await page.evaluate(selectors => {
          const rect = el => {
            const r = el.getBoundingClientRect();
            return {x:r.x,y:r.y,right:r.right,width:r.width,height:r.height};
          };
          const describe = ([sel,key]) => {
            const el = document.querySelector(sel);
            if (!el) return {key,missing:true};
            const css = getComputedStyle(el);
            return {key,...rect(el),font:css.fontFamily,size:css.fontSize,
              weight:css.fontWeight,lineHeight:css.lineHeight,
              tracking:css.letterSpacing,color:css.color};
          };
          return {
            bodyFont:getComputedStyle(document.querySelector(".aiwa-site")).fontFamily,
            gutter:getComputedStyle(document.querySelector(".aiwa-site")).getPropertyValue("--aiwa-gutter").trim(),
            headerHeight:rect(document.querySelector(".aiwa-header")).height,
            heroHeight:rect(document.querySelector(".aiwa-hero")).height,
            fonts:selectors.map(describe),
            paper:[".aiwa-specialisms",".aiwa-about",".aiwa-footer"].map(s =>
              ({name:s,color:getComputedStyle(document.querySelector(s)).backgroundColor})),
            overflow:document.documentElement.scrollWidth-innerWidth,
            heroWords:[...document.querySelectorAll(".aiwa-hero__mask")].map(rect),
          };
        }, testSelectors);
        assert(initial.overflow <= 2, width+"px: horizontal overflow "+initial.overflow);
        assert(initial.fonts.every(x=>!x.missing),width+"px: missing editorial section");
        assert(initial.paper.every(x=>x.color==="rgb(15, 15, 15)"),
          width+"px: dark editorial surfaces diverge: "+JSON.stringify(initial.paper));
        assert(initial.heroWords.every(r=>r.x>=-12 && r.right<=width+12),
          width+"px: clipped hero words: "+JSON.stringify(initial.heroWords));
        const bodyExpected = /space[_ ]?grotesk/i;
        assert(bodyExpected.test(initial.bodyFont),
          width+"px: unexpected body family: "+initial.bodyFont);

        const poster = initial.fonts.filter(x=>["hero","specialisms","about","work","saas","footer"].includes(x.key));
        assert(poster.every(x=>x.font.toLowerCase().includes("anton")),
          width+"px: poster headings should share an Anton stack: "+JSON.stringify(poster));
        // After the cinematic hero, chapter titles follow a single responsive scale.
        const chapters = initial.fonts.filter(x=>
          ["about","work","saas","voices","footer"].includes(x.key));
        assert.equal(chapters.length,5,width+"px: missing homepage chapter headings");
        const chapterSizes = chapters.map(x=>Number.parseFloat(x.size));
        assert(Math.max(...chapterSizes)-Math.min(...chapterSizes)<=1,
          width+"px: homepage heading scale drift: "+JSON.stringify(chapters.map(x=>({key:x.key,size:x.size}))));
        assert(Number.parseFloat(initial.fonts.find(x=>x.key==="hero").size)>=
          Math.max(...chapterSizes)*1.1,
          width+"px: hero must stay visually above the chapter scale");
        const editorialCopy=await page.evaluate(()=>({
          about:document.querySelector(".aiwa-about__eyebrow")?.textContent.trim(),
          cards:[...document.querySelectorAll(".aiwa-about-card__tag")].map(x=>x.textContent.trim()),
          saas:document.querySelector(".aiwa-saas__top")?.textContent.trim(),
          disclosure:!!document.querySelector(".aiwa-work__art-disclosure"),
          copyright:document.querySelector(".aiwa-footer__bottom")?.textContent.trim()||"",
        }));
        assert.equal(editorialCopy.about,"ABOUT US");
        assert(editorialCopy.cards.length===8 &&
          editorialCopy.cards.every(x=>!x.includes(" / ")),
          "About cards should have descriptive, unnumbered category tags");
        assert.equal(editorialCopy.saas,"SOFTWARE & SERVICES");
        assert(!editorialCopy.disclosure,"Removed work archive disclosure must stay absent");
        assert(editorialCopy.copyright.includes("Made in Muscat, for ideas that refuse to whisper.") &&
          editorialCopy.copyright.includes("Ahmed Al Ajmi Trading"),
          "Human copyright and business attribution must both be present");
        const roles = await page.evaluate(() => {
          const font = el => getComputedStyle(el).fontFamily;
          const rows = [...document.querySelectorAll(".aiwa-specialisms__row")];
          return {names:rows.map(el=>el.querySelector(".aiwa-specialisms__name").textContent),sizes:rows.map(el=>getComputedStyle(el).fontSize),ui:[...document.querySelectorAll(".aiwa-mega__trigger,.aiwa-specialisms__why,.aiwa-work__cta")].map(font),footer:[...document.querySelectorAll('.aiwa-footer__links a,.aiwa-footer__contact address,.aiwa-footer__contact > a,.aiwa-footer__bottom a')].map(font),italic:[...document.querySelectorAll("em.aiwa-hero__word,.aiwa-about__line-text em")].map(el=>({font:font(el),style:getComputedStyle(el).fontStyle})),fontLoaded:[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family)};
        });
        assert.deepEqual(roles.names,["Creatives","Marketing","Development","IT Support","Branding","Events"]);
        assert.equal(new Set(roles.sizes).size,1,"Service cap height must match");
        assert(roles.ui.every(x=>/space[_ ]?grotesk/i.test(x)),"Unexpected UI font");
        assert(roles.footer.length>0&&roles.footer.every(x=>/geist.*mono/i.test(x)),"Footer must retain approved mono typography");
        assert(roles.italic.every(x=>/barlow/i.test(x.font)&&x.style==="italic"),"Editorial emphasis drift");
        assert(roles.fontLoaded.some(x=>/anton/i.test(x)),"Anton not loaded");
        assert(roles.fontLoaded.some(x=>/space[_ ]?grotesk/i.test(x)),"Space Grotesk not loaded");
        const tap = await page.evaluate(() => {
          const selectors = [
            ".aiwa-brand--header",".aiwa-hero__film-tile",
            ".aiwa-footer__links a",".aiwa-footer__social-icons a",
            ".aiwa-footer__contact > a"
          ];
          return selectors.flatMap(s=>[...document.querySelectorAll(s)].filter(el=>el.getClientRects().length).map(el=>{
            const r=el.getBoundingClientRect();
            return {selector:s,text:(el.textContent||el.getAttribute("aria-label")||"").trim().slice(0,25),
              height:r.height,width:r.width};
          }));
        });
        assert(tap.every(x=>x.height>=(width>=768&&[".aiwa-footer__links a",".aiwa-footer__contact > a"].includes(x.selector)?31.5:43.5)&&x.width>=24),
          width+"px: undersized essential touch target: "+JSON.stringify(tap.filter(x=>x.height<(width>=768&&[".aiwa-footer__links a",".aiwa-footer__contact > a"].includes(x.selector)?31.5:43.5)||x.width<24)));
        // Screenshot regression: mobile must expose the compact menu trigger.
        // Footer phone and Directions must never collide on the same line.
        const mobileDetails = await page.evaluate(() => ({
          menuToggle: getComputedStyle(document.querySelector(".aiwa-header__menu-toggle")).display,
          footerContacts: [...document.querySelectorAll(".aiwa-footer__contact > a")].map(el => {
            const r = el.getBoundingClientRect();
            return {text:el.textContent.trim(),top:r.top,bottom:r.bottom};
          }),
        }));
        if (width <= 1120) {
          assert.ok(["flex","inline-flex"].includes(mobileDetails.menuToggle),
            width+"px: mobile mega-menu trigger is missing");
        }
        assert(mobileDetails.footerContacts.every((item,i,list) =>
          i===0 || item.top >= list[i-1].bottom - 1),
          width+"px: footer phone/directions overlap: "+JSON.stringify(mobileDetails.footerContacts));
        assert(mobileDetails.footerContacts.every((item,i,list) =>
          i===0 || item.top - list[i-1].bottom <= 28),
          width+"px: footer contact spacing too loose: "+JSON.stringify(mobileDetails.footerContacts));

        // Walk the page; some overflows only appear while sticky sections animate.
        const sections=["#specialisms","#about","#work","#site-footer"];
        const sectionResults=[];
        for(const section of sections){
          await page.evaluate(s=>document.querySelector(s).scrollIntoView({behavior:"instant"}),section);
          await page.waitForTimeout(70);
          const sample=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth}));
          assert(sample.overflow<=2,width+"px "+section+": overflow "+sample.overflow);
          sectionResults.push({section,...sample});
        }
        await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
        await page.waitForTimeout(75);
        await page.screenshot({path:output+"/"+width+"x"+height+"-hero.png"});
        await page.evaluate(()=>document.querySelector("#about").scrollIntoView({behavior:"instant"}));
        await page.waitForTimeout(75);
        await page.screenshot({path:output+"/"+width+"x"+height+"-about.png"});
        await page.evaluate(()=>document.querySelector("#site-footer").scrollIntoView({behavior:"instant"}));
        await page.waitForTimeout(75);
        await page.screenshot({path:output+"/"+width+"x"+height+"-footer.png"});
        assert.equal(errors.length,0,width+"px: browser errors "+errors.join("; "));
        const result={viewport:width+"x"+height,...initial,tap,sectionResults};
        console.log("AIWA_DESIGN_AUDIT_VIEWPORT",JSON.stringify({
          viewport:result.viewport,gutter:result.gutter,headerHeight:result.headerHeight,
          paper:result.paper,fontSummary:result.fonts.map(x=>({key:x.key,
            font:x.font,size:x.size,weight:x.weight})),
          overflow:result.overflow,
        }));
        results.push(result);
      } finally { await context.close(); }
    }
    fs.writeFileSync(output+"/measurements.json",JSON.stringify(results,null,2));
    console.log("AIWA_DESIGN_AUDIT_PASS");
  } finally { await browser.close(); }
})().catch(e=>{console.error("AIWA_DESIGN_AUDIT_FAIL",e);process.exitCode=1;});
