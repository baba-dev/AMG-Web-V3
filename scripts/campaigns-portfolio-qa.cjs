/* Campaigns portfolio QA. Run one section with CAMPAIGNS_QA_ONLY=<n>.
 * Sections: 1 static tree, 2 hero scene, 3 reel, 4 panel art and themes, 5 layout and resilience. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const only=process.env.CAMPAIGNS_QA_ONLY;
const skip=n=>only&&only!==String(n);
const ids=["marketing","digital-advertising","brand-identity","events"];

(async()=>{
 // --- Section 1: static tree (no browser needed)
 if(!skip(1)){
  const html=fs.readFileSync(path.join(__dirname,"..","out","portfolio","campaigns.html"),"utf8");
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,"exactly one h1");
  const found=[...html.matchAll(/data-program="([a-z-]+)"/g)].map(m=>m[1]);
  assert.deepEqual(found,ids,"four programs in order");
  assert.equal((html.match(/data-lead="true"/g)||[]).length,1,"only Marketing leads");
  for(const id of ids)assert.ok(html.includes(`/media/campaigns-portfolio/placeholder-${id}.svg`),id+" placeholder image");
  const main=html.slice(html.indexOf("<main"),html.indexOf("</main>"));
  assert.equal((main.match(/href="\/contact\/book"/g)||[]).length,3,"booking CTA in hero, Marketing panel and finale only");
  const marketing=main.slice(main.indexOf('data-program="marketing"'),main.indexOf('data-program="digital-advertising"'));
  assert.ok(marketing.includes('href="/contact/book"'),"Marketing panel carries a booking CTA");
  for(const href of ["/services/marketing","/services/branding","/services/events","/work","/work/case-studies"])assert.ok(main.includes(`href="${href}"`),href+" link");
  assert.ok(/"@type":"CollectionPage"/.test(html),"CollectionPage JSON-LD");
  const directory=fs.readFileSync(path.join(__dirname,"..","out","portfolio.html"),"utf8");
  assert.ok(directory.includes('href="/portfolio/campaigns"'),"/portfolio lists the campaigns portfolio");
  console.log("campaigns-portfolio-qa: section 1 ok");
 }
 if(only==="1"||!only&&process.env.CAMPAIGNS_QA_STATIC_ONLY)return;
})().catch(e=>{console.error(e);process.exit(1)});
