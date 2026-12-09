/** Browser approximation only: actual mail clients require separate acceptance. */
import assert from "node:assert/strict";
import {register} from "node:module";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
register("./ts-extless-loader.mjs",import.meta.url);
const {transactionalTemplateIds}=await import("../functions/_lib/email/registry.ts");
const dir=new URL("../test-artifacts/email/",import.meta.url);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const id of transactionalTemplateIds)for(const width of [360,720])for(const theme of ["light","dark"]){
  const page=await browser.newPage({viewport:{width,height:800},colorScheme:theme,deviceScaleFactor:1});
  await page.route("**/*",route=>route.request().url().endsWith("/branding/email/aiwa-logo.png")?route.fulfill({path:new URL("../out/branding/email/aiwa-logo.png",import.meta.url).pathname,contentType:"image/png"}):route.request().url().startsWith("file:")?route.continue():route.abort());
  await page.goto(new URL(id+".html",dir).href);
  const x=await page.evaluate(()=>{
   const heading=document.querySelector("h1"),panel=heading?.closest("td"),logo=document.querySelector("img");
   return {scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,headline:heading?.textContent,
    foreground:heading?getComputedStyle(heading).color:null,background:panel?getComputedStyle(panel).backgroundColor:null,
    logoAlt:logo?.getAttribute("alt"),logoWidth:logo?.getAttribute("width"),footer:document.body.textContent?.includes("Aseel Business Center")};
  });
  assert.ok(x.scroll<=x.client+2,id+" "+width+" "+theme+" horizontal overflow "+JSON.stringify(x));
  assert.ok(x.headline&&x.foreground&&x.background,id+" missing readable content");
  assert.equal(x.logoAlt,"Aiwa Media Group");assert.equal(x.logoWidth,"240");
  assert.ok(x.footer,id+" footer missing");
  await page.screenshot({path:new URL(id+"-"+width+"-"+theme+".png",dir).pathname,fullPage:true});
  await page.close();
 }
 console.log("Email browser approximation passed:",transactionalTemplateIds.length,"templates");
}finally{await browser.close();}
