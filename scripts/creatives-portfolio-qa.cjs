/* Creatives portfolio QA. Run one section with CREATIVES_QA_ONLY=<n>.
 * Sections: 1 static tree, 2 art and pause control, 3 scroll motion, 4 reduced motion and resilience, 5 theme and layout. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");

const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
const only=process.env.CREATIVES_QA_ONLY;
const skip=n=>only&&only!==String(n);
const route="/portfolio/creatives";
const ids=["design","photography","film","motion","social","events"];

(async()=>{
 // --- Section 1: static tree (no browser needed)
 if(!skip(1)){
  const html=fs.readFileSync(path.join(__dirname,"..","out","portfolio","creatives.html"),"utf8");
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,"exactly one h1");
  const found=[...html.matchAll(/data-chapter="([a-z]+)"/g)].map(m=>m[1]);
  assert.deepEqual(found,ids,"six chapters in craft order");
  assert.equal((html.match(/<h2[\s>]/g)||[]).length>=7,true,"six chapter h2s plus the finale line");
  for(const id of ids)assert.ok(html.includes(`/media/creatives-portfolio/placeholder-${id}.svg`),id+" placeholder image");
  assert.ok(html.includes("Placeholder image"),"placeholder caption");
  assert.ok(html.includes("Roll credits."),"finale line");
  for(const href of ["/work","/work/case-studies"])assert.ok(html.includes(`href="${href}"`),href+" link");
  const main=html.slice(html.indexOf('<main'),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact#enquiries"/g)||[]).length,1,"exactly one contact CTA inside the page body");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
  console.log("creatives-portfolio-qa: section 1 ok");
 }
 if(only==="1")return;
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  // sections 2-5 are added by later tasks
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
