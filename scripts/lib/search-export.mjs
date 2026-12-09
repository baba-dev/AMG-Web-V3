import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";

export const xmlEscape = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[c]);
export function decode(value="") {
  return value.replace(/&(?:amp|lt|gt|quot|apos|#39|#x[0-9a-f]+|#\d+);/gi, entity => {
    const code=entity.slice(1,-1);
    if(code.startsWith("#")){
      const n=code[1].toLowerCase()==="x"?parseInt(code.slice(2),16):Number(code.slice(1));
      return Number.isInteger(n)&&n>0&&n<=0x10ffff?String.fromCodePoint(n):entity;
    }
    return {amp:"&",lt:"<",gt:">",quot:'"',apos:"'"}[code]??entity;
  });
}
export const attributes=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3])]));
export function localAsset(root,path) {
  if(typeof path!=="string"||!path.startsWith("/")||path.includes("\\")||path.includes("\0"))return false;
  const base=resolve(root),file=resolve(base,"."+path);
  return file.startsWith(base+sep)&&existsSync(file)&&statSync(file).isFile();
}
export function loadPage(root,path) {
  const candidates=path==="/"?[root+"/index.html"]:[root+path+".html",root+path+"/index.html"];
  const file=candidates.find(existsSync);
  if(!file)throw new Error("Missing exported route: "+path);
  const html=readFileSync(file,"utf8");
  const clean=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"");
  const tags=[...clean.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>attributes(m[0]));
  const main=clean.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??"";
  const meta=name=>tags.find(t=>t.name===name||t.property===name)?.content??"";
  const links=[...clean.matchAll(/<a\b[^>]*>/gi)].map(m=>attributes(m[0]).href).filter(Boolean);
  const images=[...main.matchAll(/<img\b[^>]*>/gi)].map(m=>attributes(m[0]));
  const schemas=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>attributes(m[1]).type==="application/ld+json").flatMap(m=>{
    const j=JSON.parse(m[2]);return j["@graph"]??[j];
  });
  return {path,title:decode(clean.match(/<title>([^<]+)<\/title>/i)?.[1]??""),description:meta("description"),canonical:tags.filter(t=>t.rel==="canonical").map(t=>t.href),og:meta("og:url"),ogTitle:meta("og:title"),ogDescription:meta("og:description"),ogImages:tags.filter(t=>t.property==="og:image").map(t=>t.content),robots:meta("robots"),links,images,schemas};
}
export const xmlHeader='<?xml version="1.0" encoding="UTF-8"?>\n';
export function urlset(entries) {
  const hasImages=entries.some(e=>e.images?.length);
  return xmlHeader+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'+(hasImages?' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"':'')+'>\n'+entries.map(e=>'  <url><loc>'+xmlEscape(e.url)+'</loc>'+ (e.images??[]).map(i=>'<image:image><image:loc>'+xmlEscape(i)+'</image:loc></image:image>').join("")+'</url>').join("\n")+'\n</urlset>\n';
}
export function sitemapIndex(origin,files) {
  return xmlHeader+'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+files.map(f=>'  <sitemap><loc>'+xmlEscape(origin+"/"+f)+'</loc></sitemap>').join("\n")+'\n</sitemapindex>\n';
}
export function imageLocations(page,root,origin) {
  const urls=new Set();
  for(const img of page.images){
    if(!img.alt?.trim()||!img.src)continue;
    let u;try{u=new URL(img.src,origin)}catch{continue;}
    if(u.origin!==origin||u.search||u.hash)continue;
    // Only local, descriptive editorial/project media and published brochure covers.
    if(!/^\/media\/(?:work|technology|downloads\/covers|case-studies|specialisms)\//.test(u.pathname)||! /\.(?:webp|png|jpe?g|avif)$/i.test(u.pathname)||!localAsset(root,u.pathname))continue;
    urls.add(u.href);
  }
  return [...urls].sort().slice(0,1000);
}
export function section(path) {
  if(path==="/services"||path.startsWith("/services/"))return "services";
  if(/^\/(?:portfolio|work)(?:\/|$)/.test(path))return "portfolio";
  if(/^\/products(?:\/|$)/.test(path))return "products";
  if(/^\/shop(?:\/|$)/.test(path))return "shop";
  if(/^\/resources(?:\/|$)/.test(path))return "resources";
  return "pages";
}
