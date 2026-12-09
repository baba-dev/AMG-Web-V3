import assert from "node:assert/strict";
import { register } from "node:module";
import { spawnSync } from "node:child_process";
register("./ts-extless-loader.mjs",import.meta.url);
const {oldSiteRedirectRecords,migrationHoldPaths}=await import("../src/lib/legacy-site-migration.ts");
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {legacyEvidenceHref}=await import("../src/lib/legacy-evidence.ts");
const {renderSearchHeaders}=await import("../src/lib/search-policy.ts");
const {shopLaunched}=await import("../src/lib/shop/launch.ts");
const {reservedRoutes}=await import("../src/lib/routes.ts");
const routes=new Set(publishedRoutes.map(r=>r.path)),redirects=new Map(redirectEntries);
assert.equal(oldSiteRedirectRecords.length,12);
assert.equal(migrationHoldPaths.length,23);
assert.equal(new Set(migrationHoldPaths.map(r=>r.path)).size,migrationHoldPaths.length);
for(const r of oldSiteRedirectRecords){
 assert.ok(!routes.has(r.from)&&routes.has(r.to),r.from);
 assert.equal(redirects.get(r.from),r.to);
 assert.ok(!redirects.has(r.to),"redirect chain "+r.from);
 assert.ok(r.to!=="/","no soft-404 homepage catchall");
}
/**
 * The owner retired the legacy WooCommerce /shop hold when launching the V3 shop, so /shop is now
 * a normal published route. Every other held legacy path must stay unpublished and unredirected.
 */
function assertMigrationHoldStates({holds,routeMap,aliases,launched}){
 const shop=routeMap.get("/shop");
 assert.ok(shop,"V3 /shop must remain registered for static export");
 assert.equal(shop.index,launched,"/shop indexability must match shopLaunched");
 assert.ok(!holds.some(h=>h.path==="/shop"),"/shop hold was retired at launch");
 for(const {path} of holds){
  assert.ok(!routeMap.has(path)&&!aliases.has(path),"unresolved path silently published/redirected "+path);
 }
}
const routeMap=new Map(publishedRoutes.map(r=>[r.path,r]));
assertMigrationHoldStates({holds:migrationHoldPaths,routeMap,aliases:redirects,launched:shopLaunched});
for(const path of reservedRoutes) assert.ok(!routeMap.has(path)&&!redirects.has(path),"reserved path published/redirected "+path);

// Exercise disabled, reserved, published, and legacy-conflicting transitions.
// These fixtures must not mutate the production source-of-truth registries.
const held=[{path:"/my-account/orders"}];
const disabled=new Map([["/shop",{path:"/shop",index:false}]]);
const launched=new Map([["/shop",{path:"/shop",index:true}]]);
const check=(holds,routeMap,aliases,launched)=>assertMigrationHoldStates({holds,routeMap,aliases,launched});
assert.doesNotThrow(()=>check(held,launched,new Map(),true),"launched shop with remaining holds is valid");
assert.doesNotThrow(()=>check(held,disabled,new Map(),false));
assert.throws(()=>check(held,launched,new Map(),false),/indexability must match/);
assert.throws(()=>check([{path:"/shop"},...held],launched,new Map(),true),/hold was retired/);
assert.throws(()=>check(held,new Map([...launched,["/my-account/orders",{path:"/my-account/orders",index:false}]]),new Map(),true),/unresolved path silently published/);
assert.ok(reservedRoutes.includes("/products/website"),"website product route remains reserved");

assert.ok(!redirects.has("/specialisms/corporate"));
assert.equal(legacyEvidenceHref("https://example.com/foo"),"https://example.com/foo");
const script='import {legacyArchiveOrigin,legacyEvidenceHref} from "./src/lib/legacy-evidence.ts"; console.log(legacyArchiveOrigin()); console.log(legacyEvidenceHref("https://aiwamediagroup.com/case-study/?source=1#proof"));';
const base={...process.env,AIWA_SITE_ORIGIN:"https://aiwamediagroup.com"};
delete base.AIWA_LEGACY_ARCHIVE_ORIGIN;
const args=["--input-type=module","-e",'import {register} from "node:module"; register("./scripts/ts-extless-loader.mjs",import.meta.url); '+script.replace('import {legacyArchiveOrigin,legacyEvidenceHref} from "./src/lib/legacy-evidence.ts";','const {legacyArchiveOrigin,legacyEvidenceHref}=await import("./src/lib/legacy-evidence.ts");')];
const denied=spawnSync(process.execPath,args,{env:base,encoding:"utf8"});
assert.notEqual(denied.status,0);assert.match(denied.stderr,/requires a verified legacy evidence archive/);
const allowed=spawnSync(process.execPath,args,{env:{...base,AIWA_LEGACY_ARCHIVE_ORIGIN:"https://legacy.aiwamediagroup.com"},encoding:"utf8"});
assert.equal(allowed.status,0,allowed.stderr);
assert.match(allowed.stdout,/https:\/\/legacy\.aiwamediagroup\.com\/case-study\/\?source=1#proof/);
const invalid=spawnSync(process.execPath,args,{env:{...base,AIWA_LEGACY_ARCHIVE_ORIGIN:"https://example.com"},encoding:"utf8"});
assert.notEqual(invalid.status,0);
const headers=renderSearchHeaders({enabled:true,preview:false,training:"block",origin:"https://aiwamediagroup.com"});
assert.match(headers,/https:\/\/next\.aiwamediagroup\.com\/\*\n  X-Robots-Tag: noindex/);
assert.match(headers,/https:\/\/www\.aiwamediagroup\.com\/\*\n  X-Robots-Tag: noindex/);
console.log("MIGRATION_DATA_PASS",JSON.stringify({oldMarketingAliases:oldSiteRedirectRecords.length,allAliases:redirects.size,unresolvedKnownPaths:migrationHoldPaths.length}));
