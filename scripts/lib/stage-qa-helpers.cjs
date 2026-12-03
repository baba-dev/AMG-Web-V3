/* Shared Playwright helpers for the pillar-stage pages (IT Support, Events). */
const assert=require("node:assert/strict");
const {PNG}=require("pngjs");

module.exports=function createStageQaHelpers({origin,rootId,defaultPath}){
async function setTheme(page,scheme){
 await page.waitForFunction(()=>document.querySelector(".aiwa-theme-toggle"));
 const isLight=()=>page.evaluate(()=>document.documentElement.classList.contains("light"));
 if((await isLight())!==(scheme==="light")){
  await page.locator(".aiwa-theme-toggle").click();
  await page.waitForFunction(light=>document.documentElement.classList.contains("light")===light,scheme==="light");
 }
}
async function open(browser,{width,height,scheme="dark",reduced=false,path=defaultPath}){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:reduced?"reduce":"no-preference",colorScheme:scheme});
 const page=await context.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const response=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:45000});
 assert.equal(response?.status(),200,path+": failed to load");
 await page.evaluate(()=>document.fonts.ready);
 await setTheme(page,scheme);
 return {context,page,errors};
}
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const waitMode=(page,mode)=>page.waitForFunction(a=>document.querySelector("#"+a.id)?.dataset.widgetMode===a.m,{id:rootId,m:mode},{timeout:15000});
const debug=(page,expr)=>page.evaluate(`window.__widgetDebug && window.__widgetDebug.${expr}`);
/** Wait until smooth scrolling has come to rest. */
async function settle(page){
 let last=-1;
 for(let i=0;i<40;i++){const y=await page.evaluate(()=>scrollY);if(y===last)return;last=y;await page.waitForTimeout(150);}
}
/** Pixel statistics of the WebGL canvas only (DOM overlays hidden by the caller). */
async function canvasShot(page){
 const box=await page.locator("[data-control-room] canvas").boundingBox();
 const png=PNG.sync.read(await page.screenshot({clip:{x:box.x,y:box.y,width:box.width,height:box.height}}));
 const lum=[];for(let i=0;i<png.data.length;i+=4)lum.push(.2126*png.data[i]+.7152*png.data[i+1]+.0722*png.data[i+2]);
 const sorted=[...lum].sort((a,b)=>a-b),median=sorted[sorted.length>>1];
 return {lum,median,deviant:lum.filter(v=>Math.abs(v-median)>40).length,width:png.width,height:png.height};
}
const diffPixels=(a,b)=>{let n=0;for(let i=0;i<a.lum.length;i++)if(Math.abs(a.lum[i]-b.lum[i])>30)n++;return n;};
const frames=page=>page.evaluate(()=>window.__stageDebug.frames());
/** Worst-case contrast of text colour against the canvas pixels behind a DOM element (its own text hidden while sampling). */
async function backdropContrast(page,selector){
 const handle=page.locator(selector);
 const rect=await handle.boundingBox();
 const textRgb=await handle.evaluate(el=>getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number));
 await page.addStyleTag({content:".ps-overlay,.ps-hero--stage,.ps-rail,.ps-closing{visibility:hidden!important}"});
 const png=PNG.sync.read(await page.screenshot({clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}}));
 await page.evaluate(()=>{for(const st of document.querySelectorAll("style"))if(st.textContent.startsWith(".ps-overlay,.ps-hero--stage"))st.remove();});
 const lum=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
 const L=(r,g,b)=>.2126*lum(r)+.7152*lum(g)+.0722*lum(b);
 const textL=L(...textRgb),pix=[];
 for(let k=0;k<png.data.length;k+=4)pix.push(L(png.data[k],png.data[k+1],png.data[k+2]));
 pix.sort((a,b)=>a-b);
 const worst=textL>.5?pix[Math.floor(pix.length*.97)]:pix[Math.floor(pix.length*.03)];
 return (Math.max(textL,worst)+.05)/(Math.min(textL,worst)+.05);
}
const meanLum=shot=>shot.lum.reduce((a,b)=>a+b,0)/shot.lum.length;
const expectedLayer=p=>p>=.1&&p<.9?Math.floor((p-.1)/.8*5):-1;
/** Scroll so the pinned stage reports progress p (0..1) using the trigger range the page exposes under ?widgetdebug. */
async function goProgress(page,p){
 const {start,end}=await page.evaluate(()=>window.__widgetDebug.stage());
 await page.evaluate(y=>window.scrollTo(0,y),start+(end-start)*p);
 await page.waitForTimeout(250);
}

return {setTheme,open,overflow,waitMode,debug,settle,canvasShot,diffPixels,frames,backdropContrast,meanLum,expectedLayer,goProgress};
};
