import type { MailMessage } from "./mail";
export type SmtpSocket = { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; close(): Promise<void>; closed: Promise<void> };
const encoder = new TextEncoder();
export function mailbox(s: string): boolean {
  return !/[\x00-\x20\x7f]/.test(s) && s.length <= 254 && /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(s) && s.split("@")[0].length <= 64;
}
export function recipientList(value: string | undefined): string[] | null {
  if (!value || /[\x00-\x1f\x7f]/.test(value)) return null;
  const entries=value.split(",").map(s=>s.trim());
  if(entries.length>10 || !entries.every(mailbox)) return null;
  return [...new Map(entries.map(s=>[s.toLowerCase(),s])).values()];
}
function recipients(m:MailMessage):string[] {
  const entries=[m.to,...(m.cc??[])];
  if(entries.length>10 || !entries.every(mailbox)) throw new Error("email_address");
  return [...new Map(entries.map(s=>[s.toLowerCase(),s])).values()];
}
function b64(s: string): string {
  const bytes = encoder.encode(s);
  let raw = "";
  for (const byte of bytes) raw += String.fromCharCode(byte);
  return btoa(raw);
}
const fold = (s: string) => b64(s).match(/.{1,76}/g)?.join("\r\n") ?? "";
export function mime(from: string, m: MailMessage): string {
  const addresses=recipients(m);
  if (![from,...(m.replyTo ? [m.replyTo] : [])].every(mailbox)) throw new Error("email_address");
  if (!m.subject || /[\x00-\x1f\x7f]/.test(m.subject) || encoder.encode(m.subject).length > 200) throw new Error("email_subject");
  if (encoder.encode(m.text).length + encoder.encode(m.html).length > 250000) throw new Error("email_size");
  const id = m.id ?? crypto.randomUUID();
  if (m.sentAt !== undefined && (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(m.sentAt) || !Number.isFinite(Date.parse(m.sentAt)))) throw new Error("email_timestamp");
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id)) throw new Error("email_id");
  const words: string[] = []; let part = ""; for (const c of Array.from(m.subject)) { if (encoder.encode(part+c).length>42) { words.push("=?UTF-8?B?"+b64(part)+"?="); part=""; } part+=c; } if(part) words.push("=?UTF-8?B?"+b64(part)+"?=");
  const boundary = "aiwa-" + crypto.randomUUID();
  return [`From: Aiwa Media Group <${from}>`, `To: <${addresses[0]}>`, ...(addresses.length>1 ? [`Cc: ${addresses.slice(1).map(a=>`<${a}>`).join(",\r\n ")}`] : []), ...(m.replyTo ? [`Reply-To: <${m.replyTo}>`] : []),
    `Subject: ${words.join("\r\n ")}`, `Date: ${m.sentAt ? new Date(m.sentAt).toUTCString() : new Date().toUTCString()}`, `Message-ID: <${id}@${from.split("@")[1]}>`,
    "MIME-Version: 1.0", "Auto-Submitted: auto-generated", `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    "--"+boundary, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", fold(m.text),
    "--"+boundary, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", fold(m.html),
    "--"+boundary+"--", ""].join("\r\n").replace(/^\./gm,"..");
}
export async function deliverSmtp(open: () => SmtpSocket, config: {user:string; password:string; from:string; message:MailMessage}, timeoutMs=15000): Promise<void> {
  const data = mime(config.from,config.message);
  if (!mailbox(config.user) || !config.password || config.password.includes("\0")) throw new Error("email_configuration");
  const socket = open();
  void socket.closed.catch(() => {});
  const reader = socket.readable.getReader(), writer = socket.writable.getWriter();
  const decoder = new TextDecoder();
  let buffer = "", timer: ReturnType<typeof setTimeout> | undefined;
  async function reply(expected: number[]) {
    let code = "", lines = 0, response = "";
    while (true) {
      while (!buffer.includes("\r\n")) {
        const chunk = await reader.read();
        if (chunk.done) throw new Error("smtp_disconnected");
        buffer += decoder.decode(chunk.value,{stream:true});
        if (buffer.length > 16384) throw new Error("smtp_response_size");
      }
      const end=buffer.indexOf("\r\n"), line=buffer.slice(0,end); buffer=buffer.slice(end+2);
      const match=/^(\d{3})([ -])(.*)$/.exec(line);
      if (!match || ++lines>100 || (code && code!==match[1])) throw new Error("smtp_protocol");
      code=match[1]; response += match[3]+"\n";
      if (match[2]===" ") {
        if (!expected.includes(Number(code))) throw new Error("smtp_status_"+code);
        return response;
      }
    }
  }
  async function command(line:string, expected:number[]) { await writer.write(encoder.encode(line+"\r\n")); return reply(expected); }
  const session=async()=>{
    await reply([220]);
    const caps=await command("EHLO aiwamediagroup.com",[250]);
    if (!/^AUTH(?:=|\s).*\bPLAIN\b/im.test(caps)) throw new Error("smtp_auth_unavailable");
    await command("AUTH PLAIN "+b64("\0"+config.user+"\0"+config.password),[235]);
    await command("MAIL FROM:<"+config.from+">",[250]);
    // Require all envelope recipients to be accepted before DATA. No partial send on RCPT rejection.
    for (const address of recipients(config.message)) await command("RCPT TO:<"+address+">",[250,251]);
    await command("DATA",[354]);
    await command(data+".",[250]);
    // Acceptance is authoritative; QUIT failure must not trigger another delivery.
  };
  try { await Promise.race([session(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error("smtp_timeout")),timeoutMs);})]); }
  finally { clearTimeout(timer); void reader.cancel().catch(()=>{}); void writer.abort().catch(()=>{}); void socket.close().catch(()=>{}); }
}
