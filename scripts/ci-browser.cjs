/* One preview, one execution per unique suite. Full QA on manual runs or CI changes.
 * Modes: (default) run every selected suite locally; --plan[=N] print a balanced shard matrix (CI plan job);
 * --run "a.cjs b.cjs" run exactly those suites (one CI shard). */
const fs = require("node:fs");
const { execFileSync, spawnSync } = require("node:child_process");
const base=process.env.CI_BASE_SHA, head=process.env.CI_HEAD_SHA;
let changed=[];
let full=process.env.CI_EVENT!=="pull_request"||!base||!head;
if(!full){
  try{changed=execFileSync("git",["diff","--name-only",base+"..."+head],{encoding:"utf8"}).trim().split("\n").filter(Boolean);}
  catch(error){console.warn("Cannot determine diff; running full QA",error.message);full=true;}
}
const matches=patterns=>changed.some(path=>patterns.some(p=>p.test(path)));
full ||= matches([/^\.github\/workflows\//,/^scripts\/ci-browser\.cjs$/,/^scripts\/(?:migration-data-check|seo-policy-data-check)\.mjs$/,/^scripts\/work-static-preview\.cjs$/,/^(package(-lock)?\.json|next\.config\..*|\.node-version|tsconfig\.json)$/]);
const shared=[/^src\/app\/(layout\.tsx|globals\.css)$/, /^src\/styles\//, /^src\/components\/aiwa-(polish|mega-menu|inner-header|footer|global-ending|theme|route-transition)/, /^src\/lib\/(site-navigation|footer-navigation|aiwa-route-motion|routes|public-routes|seo|search-policy|search-catalog|organization-schema|legacy-site-migration|legacy-evidence)\.ts$/];
const home=[/^src\/app\/page\.tsx$/, /^src\/components\/aiwa-(hero|about|specialisms|work|film-player)/, /^public\/media\/(hero|specialisms|work|about)\//];
const work=[/^src\/app\/work\//, /^src\/components\/work-/, /^src\/lib\/work\//, /^public\/media\/work\//];
const specialisms=[/^src\/app\/services\//, /^src\/lib\/specialisms/, /^src\/components\/aiwa-(specialisms|creatives-motion)/, /^src\/components\/development\//, /^src\/lib\/development\.ts$/, /^public\/media\/specialisms\//];
const contact=[/^src\/app\/contact\//, /^src\/components\/(contact|aiwa-contact|aiwa-office)/, /^public\/media\/contact\//];
const finale=[/^src\/components\/aiwa-(contact|office|footer|global-ending)/, /^src\/app\/legal/, /^public\/media\/finale\//];
const suites=[
 ["ia-route-qa.cjs",true,[]],
 ["seo-qa.cjs",true,[]],
 ["privacy-accessibility-qa.cjs",true,[]],
 ["booking-qa.cjs",false,[...contact,...shared,/^src\/components\/booking\//,/^src\/lib\/booking/]],
 ["hero-visual-smoke.cjs",true,[]],
 ["all-pages-theme-qa.cjs",true,[]],
 ["homepage-fidelity-player.cjs",false,[...home,...shared]],
 ["homepage-design-audit.cjs",false,[...home,...shared]],
 ["homepage-finale-smoke.cjs",false,[...finale,...shared]],
 ["work-section-smoke.cjs",false,[...work,...home]],
 ["work-directory-qa.cjs",false,[...work,...shared]],
 ["downloads-qa.cjs",false,[/^src\/app\/resources\/downloads\//,/^src\/components\/downloads\//,/^src\/lib\/(downloads|saas-products)\.ts$/,/^public\/(downloads|media\/downloads)\//,/^scripts\/downloads/,/^src\/lib\/(site-navigation|footer-navigation)\.ts$/]],
 ["work-release-qa.cjs",false,[...work,...contact,...shared,/^src\/components\/(case-studies|client-directory|technology)\//]],
 ["technology-portfolio-qa.cjs",false,[/^src\/app\/portfolio\//,/^src\/components\/technology\//,/^src\/lib\/work\/technology\.ts$/,/^public\/media\/technology\//,/^docs\/technology-portfolio\//,...shared]],
 ["client-directory-qa.cjs",false,[/^src\/app\/about\/clients\//,/^src\/components\/client-directory\//,/^src\/lib\/client-directory\.ts$/,/^public\/media\/client-logos\//,/^docs\/client-logos\//,/^scripts\/client-directory-assets\.mjs$/,...shared]],
 ["work-case-study-qa.cjs",false,[...work,...shared]],
 ["case-study-showcase-qa.cjs",false,[/^src\/app\/work\/case-studies\//,/^src\/components\/case-studies\//,/^src\/lib\/work\/case-study-showcase\.ts$/,/^public\/media\/case-studies\//,/^public\/media\/archive\//,...shared]],
 ["specialisms-p2c-qa.cjs",false,[...specialisms,...shared]],
 ["marketing-widget-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|marketing)\//,/^src\/lib\/(widget-kit|pillar-stage|marketing-hero|marketing-anatomy)\.ts$/,/^src\/app\/services\//,/^scripts\/marketing-widget/]],
 ["creatives-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|creatives-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|creatives-hero)\.ts$/,/^src\/app\/services\//,/^scripts\/(creatives-hero|lib)/]],
 ["app-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|app-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|app-hero)\.ts$/,/^src\/app\/services\//,/^scripts\/(app-hero|lib)/]],
 ["film-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|film-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|film-hero)\.ts$/,/^src\/app\/services\//,/^scripts\/(film-hero|lib)/]],
 ["web-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|web-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|web-hero)\.ts$/,/^src\/app\/services\//,/^scripts\/(web-hero|lib)/]],
 ["office-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|office-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|office-hero)\.ts$/,/^src\/components\/contact\/office-location\.tsx$/,/^src\/app\/contact\/(office\/|contact-page\.css)/,/^scripts\/(office-hero|lib)/]],
 ["services-hero-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|services-hero)\//,/^src\/lib\/(widget-kit|pillar-stage|services-hero|specialisms-directory)\.ts$/,/^src\/app\/services\/(page\.tsx|specialisms-directory\.css)$/,/^scripts\/(services-hero|lib)/]],
 ["it-support-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|it-support)\//,/^src\/lib\/(widget-kit|pillar-stage|it-support)\.ts$/,/^src\/app\/services\//,/^scripts\/(it-support|lib)/]],
 ["events-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|events)\//,/^src\/lib\/(widget-kit|pillar-stage|events)\.ts$/,/^src\/app\/services\//,/^scripts\/(events|lib)/]],
 ["it-support-sections-qa.cjs",false,[/^src\/components\/(it-support|pillar-stage)\//,/^src\/lib\/it-support(-sections)?\.ts$/,/^src\/app\/services\//,/^scripts\/it-support/]],
 ["events-sections-qa.cjs",false,[/^src\/components\/(events|pillar-stage)\//,/^src\/lib\/events(-sections)?\.ts$/,/^src\/app\/services\//,/^scripts\/events/]],
 ["creatives-portfolio-qa.cjs",false,[/^src\/app\/portfolio\/creatives\//,/^src\/components\/creatives-portfolio\//,/^src\/lib\/creatives-portfolio\.ts$/,/^public\/media\/creatives-portfolio\//,/^scripts\/creatives-portfolio/,...shared]],
 ["campaigns-portfolio-qa.cjs",false,[/^src\/app\/portfolio\/campaigns\//,/^src\/components\/campaigns-portfolio\//,/^src\/lib\/campaigns-portfolio\.ts$/,/^public\/media\/campaigns-portfolio\//,/^scripts\/campaigns-portfolio/,...shared]],
 ["branding-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|branding)\//,/^src\/lib\/(widget-kit|pillar-stage|branding)\.ts$/,/^src\/app\/services\//,/^public\/media\/archive\//,/^scripts\/(branding|lib)/]],
 ["digital-advertising-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|digital-advertising|branding)\//,/^src\/lib\/(widget-kit|pillar-stage|digital-advertising|specialisms|routes|site-navigation|context-navigation)\.ts$/,/^src\/app\/services\//,/^public\/media\/(archive|specialisms)\//,/^scripts\/(digital-advertising|lib)/]],
 ["audio-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|audio|branding)\//,/^src\/lib\/(widget-kit|pillar-stage|audio|specialisms|routes|site-navigation|context-navigation)\.ts$/,/^src\/app\/services\//,/^public\/media\/(archive|specialisms)\//,/^scripts\/(audio|lib)/]],
 ["testimonials-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|testimonials)\//,/^src\/lib\/(widget-kit|pillar-stage|testimonials)\.ts$/,/^src\/app\/about\/testimonials\//,/^scripts\/(testimonials|lib)/,/^src\/components\/(aiwa-testimonials|aiwa-home-typography|client-directory\/client-dossier)/,/^src\/app\/(work|services)\//,/^src\/lib\/(site-navigation|footer-navigation)\.ts$/]],
 ["tech-flight-qa.cjs",false,[/^src\/components\/development\//,/^src\/lib\/development/,/^src\/lib\/calligraphy-data\.ts$/,/^public\/media\/calligraphy\//,/^src\/app\/services\//,/^scripts\/tech-flight/]],
 ["about-page-qa.cjs",false,[/^src\/app\/about\//,/^src\/components\/about\//,...shared]],
 ["contact-page-qa.cjs",false,[...contact,...shared]],
 ["email-ops-qa.cjs",false,[/^src\/app\/ops\/email\//,/^functions\/api\/email-acceptance\.ts$/,/^scripts\/email-ops-qa\.cjs$/]],
 ["shop-qa.cjs",false,[/^public\/media\/shop\//,/^src\/(app|components|lib)\/shop\//,/^functions\//,/^migrations\//,/^scripts\/shop/,/^src\/lib\/(site-navigation|footer-navigation)\.ts$/,...shared]],
 ["aiwa-route-transition-qa.cjs",false,[...shared,...work,...contact,...specialisms]]
];
// Rough relative cost of a suite (default 3). Used only to balance shards; tune from the per-suite timings in the job summary.
const weights={"all-pages-theme-qa.cjs":7,"work-release-qa.cjs":6,"homepage-design-audit.cjs":5,"homepage-fidelity-player.cjs":5,"it-support-qa.cjs":5,"events-qa.cjs":5,"tech-flight-qa.cjs":5,"branding-qa.cjs":5,"digital-advertising-qa.cjs":5,"audio-qa.cjs":5,"creatives-portfolio-qa.cjs":4,"technology-portfolio-qa.cjs":5,"specialisms-p2c-qa.cjs":4,"aiwa-route-transition-qa.cjs":4,"ia-route-qa.cjs":2,"seo-qa.cjs":2,"hero-visual-smoke.cjs":2};
const selected=suites.filter(([file,always,patterns])=>full||always||matches(patterns)||changed.includes("scripts/"+file)).map(([file])=>file);
const selectedSet=new Set(selected);
for(const [file] of suites)if(!selectedSet.has(file))console.error("SKIP (unchanged): "+file);
const arg=name=>process.argv.find(a=>a===name||a.startsWith(name+"="));
const planArg=arg("--plan");
if(planArg){
  // Greedy longest-processing-time balancing into at most MAX shards, ~TARGET weight each.
  const MAX=Number(process.env.CI_MAX_SHARDS||8),TARGET=Number(process.env.CI_SHARD_TARGET||12);
  const cost=f=>weights[f]||3;
  const total=selected.reduce((n,f)=>n+cost(f),0);
  const count=selected.length?Math.max(1,Math.min(MAX,selected.length,Math.ceil(total/TARGET))):0;
  const bins=Array.from({length:count},()=>({weight:0,suites:[]}));
  for(const f of [...selected].sort((a,b)=>cost(b)-cost(a)||a.localeCompare(b))){
    const bin=bins.reduce((m,b)=>b.weight<m.weight?b:m);bin.weight+=cost(f);bin.suites.push(f);
  }
  const matrix={include:bins.map((b,i)=>({shard:i+1,total:count,suites:b.suites.join(" ")}))};
  const lines=["matrix="+JSON.stringify(matrix),"count="+count,"full="+full];
  console.log(lines.join("\n"));
  if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,lines.join("\n")+"\n");
  process.exit(0);
}
const runArg=arg("--run");
let toRun=selected;
if(runArg){
  const value=runArg.includes("=")?runArg.slice(runArg.indexOf("=")+1):process.argv[process.argv.indexOf("--run")+1];
  toRun=String(value||"").split(/\s+/).filter(Boolean);
  const known=new Set(suites.map(([f])=>f));
  for(const f of toRun)if(!known.has(f)){console.error("Unknown suite: "+f);process.exit(2);}
}
const failures=[],timings=[];
for(const file of toRun){
  console.log("::group::"+file);
  const started=Date.now();
  const result=spawnSync(process.execPath,["scripts/"+file],{stdio:"inherit",timeout:300000});
  const seconds=Math.round((Date.now()-started)/1000);
  console.log("::endgroup::");
  timings.push([file,seconds,result.status===0]);
  if(result.status!==0){failures.push(file);if(result.error)console.error(result.error);}
}
if(process.env.GITHUB_STEP_SUMMARY&&timings.length){
  const rows=timings.map(([f,s,ok])=>"| "+f+" | "+s+"s | "+(ok?"pass":"FAIL")+" |").join("\n");
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,"### Browser suites\n| Suite | Time | Result |\n|---|---|---|\n"+rows+"\n");
}
if(failures.length){console.error("Failed suites: "+failures.join(", "));process.exitCode=1;}
