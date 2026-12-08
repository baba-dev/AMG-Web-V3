import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-extless-loader.mjs",import.meta.url);
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {retiredRoutes,reservedRoutes,serviceSlugs}=await import("../src/lib/routes.ts");
const {siteUrl,siteOrigin}=await import("../src/lib/seo.ts");
const {megaMenuGroups}=await import("../src/lib/site-navigation.ts");
const {footerGroups,footerStart,footerLegal}=await import("../src/lib/footer-navigation.ts");
const routes=new Set(publishedRoutes.map(r=>r.path));
assert.equal(routes.size,publishedRoutes.length,"unique canonical routes");
assert.equal(serviceSlugs.length,6);
assert.equal(publishedRoutes.filter(r=>r.path.startsWith("/services/")).length,6);
assert.ok(routes.has("/services/development"));
assert.ok(reservedRoutes.includes("/products/website"));
assert.ok(!routes.has("/products/de"));
assert.equal(publishedRoutes.find(r=>r.path==="/work/best-genetco")?.index,false);
const aliases=new Set(redirectEntries.map(([from])=>from));
assert.equal(aliases.size,redirectEntries.length,"unique alias paths");
const rules=new Map();
for(const [from,to] of redirectEntries){
 assert.ok(!routes.has(from)&&routes.has(to)&&!aliases.has(to),from+" must redirect directly to a published route");
 for(const variant of [from,from+"/",from+".html"])rules.set(variant,to+" 301");
}
const actual=new Map(readFileSync("public/_redirects","utf8").split(/\r?\n/).filter(s=>s.trim()&&!s.startsWith("#")).map(s=>{const [from,to,status]=s.trim().split(/\s+/);return [from,to+" "+status]}));
assert.deepEqual(actual,rules,"Cloudflare aliases must match registry");
for(const path of [...retiredRoutes,...reservedRoutes]){
 assert.ok(!routes.has(path)&&!aliases.has(path),path+" must not be published or redirected");
}
for(const path of routes){
 assert.ok(path==="/"||/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path),path);
 assert.equal(siteUrl(path),siteOrigin+path);
}
for(const link of [...megaMenuGroups.flatMap(g=>g.items),...footerGroups.flatMap(g=>g.links),footerStart,...footerLegal]){
 assert.ok(routes.has(link.href.split("#")[0]),link.label+": "+link.href);
}
console.log("IA route data verified:",routes.size,"routes;",aliases.size,"aliases");
