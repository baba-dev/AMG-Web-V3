/* One preview, one execution per unique suite. Full QA on manual runs or CI changes. */
const { execFileSync, spawnSync } = require("node:child_process");
const base=process.env.CI_BASE_SHA, head=process.env.CI_HEAD_SHA;
let changed=[];
let full=process.env.CI_EVENT!=="pull_request"||!base||!head;
if(!full){
  try{changed=execFileSync("git",["diff","--name-only",base+"..."+head],{encoding:"utf8"}).trim().split("\n").filter(Boolean);}
  catch(error){console.warn("Cannot determine diff; running full QA",error.message);full=true;}
}
const matches=patterns=>changed.some(path=>patterns.some(p=>p.test(path)));
full ||= matches([/^\.github\/workflows\//,/^scripts\/ci-browser\.cjs$/,/^scripts\/work-static-preview\.cjs$/,/^(package(-lock)?\.json|next\.config\..*|\.node-version|tsconfig\.json)$/]);
const shared=[/^src\/app\/(layout\.tsx|globals\.css)$/, /^src\/styles\//, /^src\/components\/aiwa-(polish|mega-menu|inner-header|footer|global-ending|theme|route-transition)/, /^src\/lib\/(site-navigation|aiwa-route-motion)\.ts$/];
const home=[/^src\/app\/page\.tsx$/, /^src\/components\/aiwa-(hero|about|specialisms|work|film-player)/, /^public\/media\/(hero|specialisms|work|about)\//];
const work=[/^src\/app\/work\//, /^src\/components\/work-/, /^src\/lib\/work\//, /^public\/media\/work\//];
const specialisms=[/^src\/app\/specialisms\//, /^src\/lib\/specialisms/, /^src\/components\/aiwa-(specialisms|creatives-motion)/, /^src\/components\/development\//, /^src\/lib\/development\.ts$/, /^public\/media\/specialisms\//];
const contact=[/^src\/app\/contact\//, /^src\/components\/(contact|aiwa-contact|aiwa-office)/, /^public\/media\/contact\//];
const finale=[/^src\/components\/aiwa-(contact|office|footer|global-ending)/, /^src\/app\/(privacy|terms|legal\.css)/, /^public\/media\/finale\//];
const suites=[
 ["hero-visual-smoke.cjs",true,[]],
 ["all-pages-theme-qa.cjs",true,[]],
 ["homepage-fidelity-player.cjs",false,[...home,...shared]],
 ["homepage-design-audit.cjs",false,[...home,...shared]],
 ["homepage-finale-smoke.cjs",false,[...finale,...shared]],
 ["work-section-smoke.cjs",false,[...work,...home]],
 ["work-directory-qa.cjs",false,[...work,...shared]],
 ["downloads-qa.cjs",false,[/^src\/app\/downloads\//,/^src\/components\/downloads\//,/^src\/lib\/(downloads|saas-products)\.ts$/,/^public\/(downloads|media\/downloads)\//,/^scripts\/downloads/,/^src\/lib\/(site-navigation|footer-navigation)\.ts$/]],
 ["work-release-qa.cjs",false,[...work,...contact,...shared,/^src\/components\/(case-studies|client-directory|technology)\//]],
 ["technology-portfolio-qa.cjs",false,[/^src\/app\/work\/technology\//,/^src\/components\/technology\//,/^src\/lib\/work\/technology\.ts$/,/^public\/media\/technology\//,/^docs\/technology-portfolio\//,...shared]],
 ["client-directory-qa.cjs",false,[/^src\/app\/work\/clients\//,/^src\/components\/client-directory\//,/^src\/lib\/client-directory\.ts$/,/^public\/media\/client-logos\//,/^docs\/client-logos\//,/^scripts\/client-directory-assets\.mjs$/,...shared]],
 ["work-case-study-qa.cjs",false,[...work,...shared]],
 ["case-study-showcase-qa.cjs",false,[/^src\/app\/work\/case-studies\//,/^src\/components\/case-studies\//,/^src\/lib\/work\/case-study-showcase\.ts$/,/^public\/media\/case-studies\//,/^public\/media\/archive\//,...shared]],
 ["specialisms-p2c-qa.cjs",false,[...specialisms,...shared]],
 ["marketing-widget-qa.cjs",false,[/^src\/components\/(widget-kit|marketing)\//,/^src\/lib\/(widget-kit|marketing-anatomy)\.ts$/,/^src\/app\/specialisms\//,/^scripts\/marketing-widget/]],
 ["it-support-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|it-support)\//,/^src\/lib\/(widget-kit|pillar-stage|it-support)\.ts$/,/^src\/app\/specialisms\//,/^scripts\/(it-support|lib)/]],
 ["events-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|events)\//,/^src\/lib\/(widget-kit|pillar-stage|events)\.ts$/,/^src\/app\/specialisms\//,/^scripts\/(events|lib)/]],
 ["branding-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|branding)\//,/^src\/lib\/(widget-kit|pillar-stage|branding)\.ts$/,/^src\/app\/specialisms\//,/^public\/media\/archive\//,/^scripts\/(branding|lib)/]],
 ["testimonials-qa.cjs",false,[/^src\/components\/(widget-kit|pillar-stage|testimonials)\//,/^src\/lib\/(widget-kit|pillar-stage|testimonials)\.ts$/,/^src\/app\/testimonials\//,/^scripts\/(testimonials|lib)/,/^src\/components\/(aiwa-testimonials|aiwa-home-typography|client-directory\/client-dossier)/,/^src\/app\/(work|specialisms)\//,/^src\/lib\/(site-navigation|footer-navigation)\.ts$/]],
 ["booking-qa.cjs",false,[/^src\/app\/(book|contact|privacy)\//,/^src\/components\/booking\//,/^src\/lib\/(booking|booking-send|site-navigation|footer-navigation)\.ts$/,/^scripts\/booking/]],
 ["tech-flight-qa.cjs",false,[/^src\/components\/development\//,/^src\/lib\/development/,/^src\/lib\/calligraphy-data\.ts$/,/^public\/media\/calligraphy\//,/^src\/app\/specialisms\//,/^scripts\/tech-flight/]],
 ["about-page-qa.cjs",false,[/^src\/app\/about\//,/^src\/components\/about\//,...shared]],
 ["contact-page-qa.cjs",false,[...contact,...shared]],
 ["aiwa-route-transition-qa.cjs",false,[...shared,...work,...contact,...specialisms]]
];
const failures=[];
for(const [file,always,patterns] of suites){
  if(!full&&!always&&!matches(patterns)&&!changed.includes("scripts/"+file)){console.log("SKIP (unchanged): "+file);continue;}
  console.log("::group::"+file);
  const result=spawnSync(process.execPath,["scripts/"+file],{stdio:"inherit",timeout:300000});
  console.log("::endgroup::");
  if(result.status!==0){failures.push(file);if(result.error)console.error(result.error);}
}
if(failures.length){console.error("Failed suites: "+failures.join(", "));process.exitCode=1;}
