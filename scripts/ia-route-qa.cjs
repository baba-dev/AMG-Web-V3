const assert=require("node:assert/strict");
const {register}=require("node:module");
const {pathToFileURL}=require("node:url");
const {request}=require("playwright");
register("./ts-extless-loader.mjs",pathToFileURL(__filename));
(async()=>{
 const {publishedRoutes,redirectEntries}=await import("../src/lib/public-routes.ts");
 const {retiredRoutes,reservedRoutes}=await import("../src/lib/routes.ts");
 const api=await request.newContext({baseURL:process.env.AIWA_ORIGIN||"http://127.0.0.1:4173"});
 try{
  for(const {path} of publishedRoutes){const r=await api.get(path,{maxRedirects:0});assert.equal(r.status(),200,path);}
  for(const [from,to] of redirectEntries){
   for(const variant of [from,from+"/",from+".html"]){
    const r=await api.get(variant+"?ia=1",{maxRedirects:0});assert.equal(r.status(),301,variant);assert.equal(r.headers().location,to+"?ia=1",variant);
   }
  }
  for(const path of [...retiredRoutes,...reservedRoutes]){
   for(const variant of [path,path+"/",path+".html"]){const r=await api.get(variant,{maxRedirects:0});assert.equal(r.status(),404,variant);}
  }
 }finally{await api.dispose()}
 console.log("IA HTTP route contract passed");
})().catch(e=>{console.error(e);process.exitCode=1});
