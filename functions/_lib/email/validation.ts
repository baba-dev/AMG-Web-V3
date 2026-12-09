/** Email-specific untrusted data formatters. Do not turn customer-supplied URLs into links. */
export function escapeHtml(value: string): string {
  return value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
export function cleanText(value: string, max=5000): string {
  return Array.from(value.replace(/\r\n?/g,"\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"")).slice(0,max).join("");
}
export function safeSiteUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol!=="https:" || parsed.username || parsed.password || parsed.port) return null;
    if (parsed.hostname!=="aiwamediagroup.com" && parsed.hostname!=="www.aiwamediagroup.com") return null;
    if (url.length>2048 || /[\u0000-\u001f\u007f]/.test(url)) return null;
    return parsed.href;
  } catch { return null; }
}
export function safeLink(url:string):string|null {
  if (safeSiteUrl(url)) return safeSiteUrl(url);
  try {
    const parsed=new URL(url);
    if (parsed.protocol!=="https:" || parsed.username || parsed.password || parsed.port || url.length>2048) return null;
    return ["www.instagram.com","www.facebook.com","www.youtube.com","wa.link"].includes(parsed.hostname) ? parsed.href : null;
  } catch { return null; }
}
export function paragraph(value:string):string {
  return escapeHtml(cleanText(value)).replace(/\n/g,"<br>");
}
export function yearOf(issuedAt: string): number {
  const time = Date.parse(issuedAt);
  if (!Number.isFinite(time)) throw new Error("email_timestamp");
  return new Date(time).getUTCFullYear();
}
