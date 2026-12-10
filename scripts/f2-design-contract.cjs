/* Focused F2 contract, invoked by the always-on IA browser suite. No new build,
 * browser process, external dependency or CI lane. */
const assert=require("node:assert/strict");
const fs=require("node:fs");

const cases=[
 {path:"/",surface:".aiwa-about",sample:true},
 {path:"/products",surface:".ia-directory",heading:".ia-directory h1",gutter:".ia-directory__main"},
 {path:"/portfolio",surface:".ia-directory",heading:".ia-directory h1",gutter:".ia-directory__main",sample:true},
 {path:"/products/saas",surface:".saas-page",heading:".saas-hero h1",sample:true},
 {path:"/contact",surface:".contact-console",pairs:[[".cs-eyebrow span:first-child",".contact-console"]]},
 {path:"/contact/office",surface:".contact-office",pairs:[[".contact-office__address>span",".contact-office"]],sample:true},
 {path:"/contact/book",surface:".bk-intro",heading:".bk-intro h1",sample:true},
 {path:"/services/development",surface:".tech-hero",pairs:[[".tech-wall__chrome b",".tech-wall__chrome"],[".tech-wall__cap strong",".tech-wall__cap"],[".tech-scene__index",".tech-services"]]},
 {path:"/shop/checkout",surface:".shop-form-wrap",pairs:[['.shop-steps li[data-state="done"] span', '.shop-steps li[data-state="done"] span']]},
 {path:"/shop/thanks",surface:".shop-form-wrap",pairs:[['.shop-steps li[data-state="done"] span', '.shop-steps li[data-state="done"] span']],sample:true},
 {path:"/shop/intake",surface:".shop-form-wrap",pairs:[['.shop-steps li[data-state="done"] span', '.shop-steps li[data-state="done"] span']],sample:true},
];
function luminance(rgb){return rgb.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0)}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}

module.exports=async function verifyF2(browser,base){
 const output="test-artifacts/design-f2", report=[],failures=[];
 fs.mkdirSync(output,{recursive:true});
 try {
  for(const theme of ["light","dark"]) for(const width of [320,390,768,1024,1440]){
   const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,reducedMotion:"reduce"});
   try {
    await context.addInitScript(t=>localStorage.setItem("theme",t),theme);
    // Keep third-party embeds from delaying the static preview or performing requests.
    await context.route("**/*",r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
    const page=await context.newPage();
    for(const c of cases.filter(c=>!c.sample||width===390||width===1440)){
     const label=theme+" "+width+" "+c.path;
     try {
      const response=await page.goto(base+c.path,{waitUntil:"domcontentloaded"});
      assert.equal(response.status(),200,label);
      await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme);
      await page.locator(c.surface).first().waitFor({state:"attached"});
      const data=await page.evaluate(c=>{
       const root=getComputedStyle(document.documentElement);
       const get=name=>root.getPropertyValue(name).trim();
       const canvas=document.createElement("canvas");canvas.width=canvas.height=1;
       const ctx=canvas.getContext("2d",{willReadFrequently:true});
       function rgba(color){ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data);}
       const surface=document.querySelector(c.surface),style=getComputedStyle(surface);
       const heading=c.heading?document.querySelector(c.heading):null;
       const gutter=c.gutter?document.querySelector(c.gutter):null;
       const shop=document.querySelector(".aiwa-shop-cta");
       const fields=[...document.querySelectorAll(".bk-field input:not([type=radio]):not([type=checkbox]),.bk-field textarea,.cs-field input:not([type=radio]):not([type=checkbox]),.cs-field textarea,.shop-field input:not([type=radio]):not([type=checkbox]),.shop-field textarea,.saas-domain input")].filter(e=>e.getBoundingClientRect().width>0).map(e=>({fontSize:parseFloat(getComputedStyle(e).fontSize),height:e.getBoundingClientRect().height}));
       const pairs=(c.pairs||[]).flatMap(([selector,bgSelector])=>[...document.querySelectorAll(selector)].map(el=>{
        const bg=el.matches(bgSelector)?el:el.closest(bgSelector)||document.querySelector(bgSelector);
        if(!bg)return {selector,missing:true};
        const bgStyle=getComputedStyle(bg);
        return {selector,foreground:rgba(getComputedStyle(el).color),background:rgba(bgStyle.backgroundColor)};
       }));
       return {paper:get("--aiwa-paper"),ink:get("--aiwa-paper-ink"),muted:get("--aiwa-paper-muted"),
        border:get("--aiwa-control-border"),target:get("--aiwa-target"),surfaceBackground:style.backgroundColor,surfaceColor:style.color,
        headingFamily:heading?getComputedStyle(heading).fontFamily:null,
        gutter:gutter?parseFloat(getComputedStyle(gutter).paddingLeft):null,
        overflow:document.documentElement.scrollWidth-innerWidth,
        shopHeight:shop?.getBoundingClientRect().height,fields,pairs};
      },c);
      report.push({path:c.path,theme,width,...data});
      assert.equal(data.paper,theme==="light"?"#f5f5f3":"#0f0f0f",label+" canonical paper");
      assert.equal(data.ink,theme==="light"?"#0a0a0a":"#f5f5f3",label+" canonical ink");
      assert.equal(data.target,"44px",label+" target token");
      assert.ok(data.shopHeight>=43.5,label+" Shop target");
      assert.ok(data.overflow<=2,label+" horizontal overflow "+data.overflow);
      if(c.gutter)assert.ok(Math.abs(data.gutter-(width<=767?17:Math.max(18,Math.min(width*.025,48))))<1,label+" directory gutter");
      if(c.heading)assert.ok(data.headingFamily&&/anton|aiwa-poster/i.test(data.headingFamily),label+" display family "+data.headingFamily);
      for(const field of data.fields){assert.ok(field.fontSize>=16,label+" readable field size");assert.ok(field.height>=43.5,label+" field target");}
      for(const [selector] of c.pairs||[])assert.ok(data.pairs.some(p=>p.selector===selector),label+" missing contrast target "+selector);
      for(const p of data.pairs){
       assert.ok(!p.missing,label+" missing comparison surface");
       // All listed pairs sit on an opaque surface; transparent composition is
       // reported rather than misrepresented as a black background.
       assert.equal(p.background[3],255,label+" opaque background "+p.selector);
       assert.ok(contrast(p.foreground,p.background)>=4.5,label+" contrast "+p.selector+" "+contrast(p.foreground,p.background).toFixed(2));
      }
      if(width===390||width===1440){
       await page.locator(c.surface).first().scrollIntoViewIfNeeded();
       await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
       await page.screenshot({path:output+"/"+(c.path==="/"?"home":c.path.slice(1).replaceAll("/","-"))+"-"+theme+"-"+width+".png",animations:"disabled"});
      }
     }catch(e){failures.push(label+": "+e.message);}
    }
   }finally{await context.close();}
  }
 }finally{fs.writeFileSync(output+"/report.json",JSON.stringify({states:report.length,report,failures},null,2)+"\n");}
 assert.deepEqual(failures,[],"F2 design-system regression failures");
 console.log("AIWA_F2_DESIGN_CONTRACT_PASS states="+report.length);
};
