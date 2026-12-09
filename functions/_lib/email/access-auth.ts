/** Verify Cloudflare Access identity before granting the operator console access.
 * The issuer and audience are pinned to the dedicated Aiwa Access application.
 * Never trust unverified identity headers, token-provided JWKS URLs, or a public Pages preview.
 */
const ISSUER="https://crimson-star-46b0.cloudflareaccess.com";
const AUDIENCE="1282aa072153ac5531ec0a49a60fe23b6a09a9d7bca6aac18a7d03755601ef79";
// Temporary recovery login: remove the Gmail entry after the Aiwa mailbox receives Access PINs again.
const OPERATORS=new Set(["sameer@aiwamediagroup.com","imaad@aiwamediagroup.com","coolsamandakon@gmail.com"]);
type Key=JsonWebKey&{kid?:string};
let cached:{keys:Key[];expires:number}={keys:[],expires:0};
function bytes(part:string):Uint8Array<ArrayBuffer>{
 const base64=part.replace(/-/g,"+").replace(/_/g,"/");
 const decoded=atob(base64+"=".repeat((4-base64.length%4)%4));
 return Uint8Array.from(decoded,c=>c.charCodeAt(0));
}
function decodedJson(part:string):Record<string,unknown>{
 const obj=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes(part)));
 if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Invalid JWT JSON");
 return obj;
}
async function keys(fetchImpl:typeof fetch,refresh=false):Promise<Key[]>{
 if(!refresh&&cached.expires>Date.now()&&cached.keys.length)return cached.keys;
 const response=await fetchImpl(ISSUER+"/cdn-cgi/access/certs",{redirect:"error",signal:AbortSignal.timeout(6000)});
 if(!response.ok)throw Error("Access certificate unavailable");
 const result=await response.json() as {keys?:Key[]};
 if(!Array.isArray(result.keys)||result.keys.length<1||result.keys.length>20)throw Error("Invalid Access certificate set");
 const fresh=result.keys.filter(k=>k.kty==="RSA"&&typeof k.kid==="string"&&typeof k.n==="string"&&typeof k.e==="string");
 if(!fresh.length)throw Error("No valid Access signing keys");
 cached={keys:fresh,expires:Date.now()+300000};
 return fresh;
}
export async function verifyAccessJwt(token:string,fetchImpl:typeof fetch=fetch):Promise<boolean>{
 try{
  if(typeof token!=="string"||token.length>8192||!/^[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+$/.test(token))return false;
  const [h,p,s]=token.split("."),header=decodedJson(h),payload=decodedJson(p);
  if(header.alg!=="RS256"||typeof header.kid!=="string"||header.kid.length>256)return false;
  const now=Math.floor(Date.now()/1000);
  if(payload.iss!==ISSUER||!(payload.aud===AUDIENCE||(Array.isArray(payload.aud)&&payload.aud.includes(AUDIENCE))))return false;
  if(typeof payload.exp!=="number"||payload.exp<=now||payload.exp>now+86400||typeof payload.iat!=="number"||payload.iat>now+60)return false;
  if(typeof payload.nbf==="number"&&payload.nbf>now+60)return false;
  if(typeof payload.email!=="string"||!OPERATORS.has(payload.email.toLowerCase()))return false;
  let set=await keys(fetchImpl);
  let jwk=set.find(k=>k.kid===header.kid);
  if(!jwk){set=await keys(fetchImpl,true);jwk=set.find(k=>k.kid===header.kid)}
  if(!jwk)return false;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,bytes(s),new TextEncoder().encode(h+"."+p));
 }catch{return false}
}
export const accessAuthConfig={issuer:ISSUER,audience:AUDIENCE} as const;
