/* WCAG 2.2 A/AA automated sample. Manual review remains mandatory. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");
const axe = require("axe-core");
const base = process.env.AIWA_ORIGIN || "http://127.0.0.1:4173";
const output = "test-artifacts/privacy-accessibility";
const routes = ["/", "/contact", "/contact/book", "/contact/office", "/shop", "/shop/checkout", "/shop/thanks", "/shop/intake", "/legal/privacy", "/legal/terms", "/services/development"];
(async () => {
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch({headless:true});
  const failures = [];
  try {
    for (const theme of ["dark","light"]) {
      for (const route of routes) {
        const context = await browser.newContext({viewport:{width:390,height:844},colorScheme:theme,reducedMotion:"reduce"});
        try {
          await context.addInitScript(t => {
            localStorage.setItem("theme",t);
            const original=HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext=function(kind,...args){
              return /webgl/i.test(kind)?null:original.call(this,kind,...args);
            };
          },theme);
          // Keep audit hermetic: no analytics, map, video or payment requests to external hosts.
          await context.route("**/*", r => new URL(r.request().url()).origin === new URL(base).origin ? r.continue() : r.abort());
          const page=await context.newPage();
          const res=await page.goto(base+route,{waitUntil:"domcontentloaded"});
          assert.equal(res.status(),200,route);
          await page.waitForFunction(t=>document.documentElement.classList.contains(t),theme);
          await page.locator("main").first().waitFor({state:"visible"});
          await page.addScriptTag({content:axe.source});
          const result=await page.evaluate(async()=>{
            // WCAG 1.4.3 exempts purely decorative background lettering. These
            // two outlined watermarks have accessible content elsewhere and are
            // noninteractive; do not exempt labels, controls, or editorial copy.
            const decorativeSelectors=[".aiwa-about__ghost",".tech-iot__ghost"].filter(s=>document.querySelector(s));
            for(const selector of decorativeSelectors){
              const nodes=[...document.querySelectorAll(selector)];
              if(!nodes.every(el=>el.getAttribute("aria-hidden")==="true" && getComputedStyle(el).pointerEvents==="none")){
                throw new Error("Decorative-only axe exclusion lost its semantics: "+selector);
              }
            }
            const audit=await window.axe.run(
              {include:[["html"]],exclude:decorativeSelectors.map(s=>[s])},
              {runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}}
            );
            const summarize=rules=>rules.map(rule=>({id:rule.id,impact:rule.impact,help:rule.help,helpUrl:rule.helpUrl,nodes:rule.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}));
            return {violations:summarize(audit.violations),incomplete:summarize(audit.incomplete)};
          });
          const key=theme+"-"+(route==="/"?"home":route.slice(1).replaceAll("/","-"));
          fs.writeFileSync(output+"/"+key+".json",JSON.stringify(result,null,2)+"\n");
          if(result.violations.length)failures.push({route,theme,rules:result.violations.map(v=>v.id)});
        } finally {await context.close();}
      }
    }
  } finally {await browser.close();}
  assert.deepEqual(failures,[],"Automated WCAG A/AA findings: "+JSON.stringify(failures));
  console.log("PRIVACY_ACCESSIBILITY_AUTOMATED_PASS (sample only; manual acceptance required)");
})().catch(error=>{console.error(error);process.exitCode=1;});
