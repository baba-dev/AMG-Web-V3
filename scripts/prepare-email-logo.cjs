/**
 * Lossless email-compatible derivative of the supplied, authoritative WebP.
 * Sharp is already installed by the pinned Next.js dependency tree.
 * This runs before static export so the PNG is served from the apex site;
 * never alters or replaces the original public/branding/aiwa-logo.webp.
 */
const fs=require("node:fs/promises");
const path=require("node:path");
const sharp=require("sharp");
async function main(){
 const root=path.resolve(__dirname,"..");
 const original=path.join(root,"public/branding/aiwa-logo.webp");
 const target=path.join(root,"public/branding/email/aiwa-logo.png");
 const info=await sharp(original).metadata();
 if(info.format!=="webp" || !info.width || !info.height || info.width>1200 || info.height>600)throw new Error("email_logo_source");
 await fs.mkdir(path.dirname(target),{recursive:true});
 // Preserve exact colors, alpha and intrinsic aspect ratio; do not upscale.
 const output=await sharp(original).png({compressionLevel:9,effort:10}).toBuffer();
 const image=await sharp(output).metadata();
 if(image.width!==info.width || image.height!==info.height || output.length>100000)throw new Error("email_logo_derivative");
 await fs.writeFile(target,output);
 console.log("Email PNG derivative prepared:",image.width+"x"+image.height,output.length+" bytes");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
