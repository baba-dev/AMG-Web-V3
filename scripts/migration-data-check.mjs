import assert from "node:assert/strict";
import { register } from "node:module";
import { spawnSync } from "node:child_process";
register("./ts-extless-loader.mjs",import.meta.url);
const {oldSiteRedirectRecords,migrationHoldPaths}=await import("../src/lib/legacy-site-migration.ts");
const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
const {legacyEvidenceHref}=await import("../src/lib/legacy-evidence.ts");
const {renderSearchHeaders}=await import("../src/lib/search-policy.ts");
const routes=new Set(publishedRoutes.map(r=>r.path)),redirects=new Map(redirectEntries);
assert.equal(oldSiteRedirectRecords.length,12);
assert.equal(migrationHoldPaths.length,24);
assert.equal(new Set(migrationHoldPaths.map(r=>r.path)).size,migrationHoldPaths.length);
for(const r of oldSiteRedirectRecords){
 assert.ok(!routes.has(r.from)&&routes.has(r.to),r.from);
 assert.equal(redirects.get(r.from),r.to);
 assert.ok(!redirects.has(r.to),"redirect chain "+r.from);
 assert.ok(r.to!=="/","no soft-404 homepage catchall");
}
for(const r of migrationHoldPaths){
 assert.ok(!routes.has(r.path)&&!redirects.has(r.path),"unresolved path silently published/redirected "+r.path);
}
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
