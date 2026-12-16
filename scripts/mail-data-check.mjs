import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const {mime,mailbox,recipientList,deliverSmtp}=await import("../functions/_lib/smtp.ts");
const {validateEnquiry,handleEnquiry,processEnquiry}=await import("../functions/_lib/enquiry-mail.ts");
const message={to:"user@example.com",subject:"مرحبا — Aiwa enquiry",text:"hello",html:"<p>hello</p>",replyTo:"visitor@example.com"};
const wire=mime("website@aiwamediagroup.com",message);
assert.match(wire,/Reply-To: <visitor@example.com>/);
assert.match(wire,/multipart\/alternative/);assert.match(wire,/Auto-Submitted: auto-generated/);
assert.match(wire,/aGVsbG8=/);
for(const to of ["a@example.com,b@example.com","a@example.com\r\nBcc: x@y.z","<x@y.z>"]) {assert.equal(mailbox(to),false);assert.throws(()=>mime("website@aiwamediagroup.com",{...message,to}));}
assert.throws(()=>mime("website@aiwamediagroup.com",{...message,subject:"a\r\nBcc: x@y.z"}));
const commands=[];let controller;
const encoder=new TextEncoder();
const emit=s=>controller.enqueue(encoder.encode(s));
const socket={readable:new ReadableStream({start(c){controller=c;emit("220 hello\r\n");}}),writable:new WritableStream({write(bytes){const s=new TextDecoder().decode(bytes);commands.push(s);if(s.startsWith("EHLO")){emit("250-example\r\n250 AUTH PLAIN\r\n");}else if(s.startsWith("AUTH"))emit("235 ok\r\n");else if(s==="DATA\r\n")emit("354 go\r\n");else emit("250 ok\r\n");}}),closed:Promise.resolve(),close:async()=>{}};
await deliverSmtp(()=>socket,{user:"website@aiwamediagroup.com",password:"fixture",from:"website@aiwamediagroup.com",message});
assert.equal(commands.length,6);assert.match(commands[3],/^RCPT TO:<user@example.com>/);assert.ok(commands[5].endsWith("\r\n.\r\n"));
assert.match(mime("website@aiwamediagroup.com",{...message,cc:["sameer@aiwamediagroup.com"]}),/Cc: <sameer@aiwamediagroup.com>/);
assert.throws(()=>mime("website@aiwamediagroup.com",{...message,cc:["second@example.com\r\nBcc: bad@example.com"]}));
assert.ok(validateEnquiry({kind:"project",name:"Visitor",email:"a@example.com",message:"A valid enquiry"}));
assert.equal(validateEnquiry({kind:"unknown",name:"Visitor",email:"a@example.com",message:"A valid enquiry"}),null);
assert.equal(validateEnquiry({kind:"project",name:"Visitor",email:"a@example.com",message:"A valid enquiry",website:"bot"}),null);
assert.equal((await handleEnquiry(new Request("https://example.com/api/enquiry",{method:"POST"}),{})).status,503);

// Exercise the actual D1 migration and SQL against SQLite, including replay and partial failures.
const { DatabaseSync } = await import("node:sqlite");
const {readFileSync}=await import("node:fs");
const {nextWorkingDays,slotsFor}=await import("../src/lib/booking.ts");
const {mailReady,teamAddress,routeMail}=await import("../functions/_lib/mail.ts");
const sql=new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../migrations/0002_enquiry_mail.sql",import.meta.url),"utf8"));
const wrap=(stmt,args=[])=>({bind:(...a)=>wrap(stmt,a),run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}}),first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)})});
const db={prepare:q=>wrap(sql.prepare(q))};
const env={EMAIL_DB:db,EMAIL_ENABLED:"true",EMAIL_ENQUIRY_ENABLED:"true",EMAIL_BOOKING_ENABLED:"true",SITE_ORIGIN:"https://aiwamediagroup.com",SMTP_HOST:"aiwamail.com",SMTP_PORT:"465",SMTP_SECURE:"true",SMTP_USER:"website@aiwamediagroup.com",EMAIL_FROM:"website@aiwamediagroup.com",EMAIL_REPLY_TO:"imaad@aiwamediagroup.com",SMTP_PASSWORD:"fixture",TURNSTILE_SECRET_KEY:"fixture",EMAIL_INTERNAL_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com",EMAIL_CONTACT_TO:"legacy@example.com",EMAIL_CAREERS_TO:"hr@example.com"};
assert.deepEqual(recipientList("imaad@example.com, sameer@example.com, IMAAD@example.com"),["IMAAD@example.com","sameer@example.com"]);
assert.equal(recipientList("a@example.com\r\nBcc: b@example.com"),null);
assert.equal(teamAddress({...env,EMAIL_INTERNAL_TO:"website@aiwamediagroup.com"}),null);
assert.deepEqual(teamAddress({...env,EMAIL_INTERNAL_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com"}),{to:"imaad@aiwamediagroup.com",cc:["sameer@aiwamediagroup.com"]});
const redirectTest={...env,EMAIL_TEST_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com"};
const realReceipt={...message,id:"AIWA-DEMORECEIPT-receipt",deliveryClass:"commerce"};
assert.equal(routeMail(redirectTest,realReceipt).to,"user@example.com","live verified commerce receipts must reach paying customer");
assert.equal(routeMail(redirectTest,realReceipt).replyTo,"visitor@example.com","live customer Reply-To must survive");
assert.deepEqual(routeMail(redirectTest,message).cc,["sameer@aiwamediagroup.com"],"enquiry test redirect still covers both internal mailboxes");
assert.equal(routeMail(redirectTest,message).to,"imaad@aiwamediagroup.com");
assert.equal(routeMail({...redirectTest,SITE_ORIGIN:"https://preview.example.com"},realReceipt).to,"imaad@aiwamediagroup.com","preview commerce stays in controlled override");
assert.throws(()=>routeMail({...redirectTest,EMAIL_TEST_TO:"bad\r\nBcc:evil@example.com"},message),/email_configuration/);
assert.ok(mailReady(env));assert.equal(mailReady({...env,EMAIL_REPLY_TO:"nobody\r\nBcc: test@example.com"}),false);assert.equal(mailReady({...env,SITE_ORIGIN:"https://preview.example.com"}),false);
const good=async()=>Response.json({success:true,hostname:"aiwamediagroup.com",action:"enquiry"});
const id=crypto.randomUUID();
const payload={id,token:"fixture",kind:"project",name:"Visitor",email:"a@example.com",message:"A valid enquiry"};
const post=(p=payload,origin=env.SITE_ORIGIN)=>new Request(env.SITE_ORIGIN+"/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json",origin,"CF-Connecting-IP":"192.0.2.1"},body:JSON.stringify(p)});
const accept=(p=payload)=>handleEnquiry(post(p),env,{fetchImpl:good});
assert.equal((await handleEnquiry(post(),{...env,EMAIL_TEST_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com"},{fetchImpl:good})).status,503,"production cannot accept public submissions with test redirect");
assert.equal((await handleEnquiry(post(payload,"https://evil.example"),env,{fetchImpl:good})).status,403);
assert.equal((await handleEnquiry(post(),env,{fetchImpl:async()=>Response.json({success:false})})).status,403);
assert.equal((await handleEnquiry(post(),{...env,EMAIL_ENQUIRY_ENABLED:"false"},{fetchImpl:good})).status,503);
assert.equal((await accept()).status,202);
assert.equal((await accept()).status,202);
assert.equal((await accept({...payload,message:"Changed message"})).status,409);
const sent=[];
const mail=async(_env,m)=>{sent.push(m);if(m.to==="a@example.com" && sent.length===2)throw new Error("fixture failure");};
const originalError=console.error;console.error=()=>{};
try{assert.equal(await processEnquiry(env,id,mail),false);}finally{console.error=originalError;}
assert.equal(sql.prepare("SELECT team_sent FROM enquiry_mail WHERE id=?").get(id).team_sent,1);
assert.equal(await processEnquiry(env,id,mail),false);
sql.prepare("UPDATE enquiry_mail SET next_attempt=0 WHERE id=?").run(id);
assert.deepEqual((await Promise.all([processEnquiry(env,id,mail),processEnquiry(env,id,mail)])).sort(),[false,true]);
assert.equal(sent.filter(m=>m.to==="imaad@aiwamediagroup.com").length,1);
assert.deepEqual(sent.find(m=>m.to==="imaad@aiwamediagroup.com").cc,["sameer@aiwamediagroup.com"]);
assert.equal(sent.find(m=>m.to==="a@example.com").replyTo,"imaad@aiwamediagroup.com");
assert.equal(sent.find(m=>m.to==="a@example.com").cc,undefined);
assert.equal(sent.filter(m=>m.to==="a@example.com").length,2);
assert.equal(sql.prepare("SELECT payload FROM enquiry_mail WHERE id=?").get(id).payload,"");
assert.equal((await accept()).status,200);
for(let i=0;i<2;i++)assert.equal((await accept({...payload,id:crypto.randomUUID()})).status,202);
assert.equal((await accept({...payload,id:crypto.randomUUID()})).status,429);
const now=new Date(), day=nextWorkingDays(now)[0].iso,time=slotsFor(day,now)[0].time;
assert.ok(validateEnquiry({kind:"booking",agent:"mehmoud",dayIso:day,time,topic:"Project",name:"Visitor",email:"a@example.com"}));
assert.equal(validateEnquiry({kind:"booking",agent:"external",dayIso:day,time,topic:"Project",name:"Visitor",email:"a@example.com"}),null);
assert.equal(validateEnquiry({kind:"booking",agent:"mehmoud",dayIso:"2000-01-01",time,topic:"Project",name:"Visitor",email:"a@example.com"}),null);

// Booking: one message, from the website mailbox, to the chosen agent with the visitor on Cc, same text as the review draft.
{
 const {bookingDraft}=await import("../src/lib/booking.ts");
 const bid=crypto.randomUUID();
 const bp={id:bid,token:"fixture",kind:"booking",agent:"imaad",dayIso:day,time,topic:"Events",name:"Sameer Siddiqui",email:"client@example.org",company:"Acme",phone:"+96800000000",note:"Launch <b>party</b> & more",tz:"Asia/Calcutta"};
 const mk=()=>new Request(env.SITE_ORIGIN+"/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json",origin:env.SITE_ORIGIN,"CF-Connecting-IP":"192.0.2.77"},body:JSON.stringify(bp)});
 assert.equal((await handleEnquiry(mk(),env,{fetchImpl:good})).status,202);
 const out=[];
 assert.equal(await processEnquiry(env,bid,async(_e,m)=>{out.push(m);}),true);
 assert.equal(out.length,1,"one email only");
 const m=out[0], draft=bookingDraft({agent:"imaad",dayIso:day,time,topic:"Events",name:"Sameer Siddiqui",email:"client@example.org",company:"Acme",phone:"+96800000000",note:"Launch <b>party</b> & more"},"Asia/Calcutta");
 assert.equal(m.to,"imaad@aiwamediagroup.com");assert.deepEqual(m.cc,["client@example.org"]);assert.equal(m.replyTo,"client@example.org");
 assert.equal(m.subject,draft.subject);assert.equal(m.text,draft.fullBody.replace(/\r\n/g,"\n"));
 assert.ok(m.html.includes("&lt;b&gt;party&lt;/b&gt;")&&!m.html.includes("<b>party"));
 assert.ok(mime("website@aiwamediagroup.com",m).includes("Cc: <client@example.org>"));
 const row=sql.prepare("SELECT team_sent,customer_sent,payload FROM enquiry_mail WHERE id=?").get(bid);
 assert.deepEqual([row.team_sent,row.customer_sent,row.payload],[1,1,""]);
 assert.equal((await handleEnquiry(mk(),env,{fetchImpl:good})).status,200,"replay reports sent without resending");
 assert.equal(validateEnquiry({...bp,tz:"Not/AZone"}).meeting.tz,"UTC");
}
assert.equal(mailbox("a@example.com\n"),false);
sql.close();
console.log("Mail transport, real SQLite queue, validation, throttling and replay checks passed");

// A second RCPT rejection must occur before DATA; no partial acceptance is recorded.
function fakeSmtp(rejectSecond=false){
 const commands=[];let control;const emit=s=>control.enqueue(new TextEncoder().encode(s));
 let rcpts=0;
 return {commands,socket:{readable:new ReadableStream({start(c){control=c;emit("220 hello\r\n");}}),writable:new WritableStream({write(bytes){const s=new TextDecoder().decode(bytes);commands.push(s);if(s.startsWith("EHLO"))emit("250-example\r\n250 AUTH PLAIN\r\n");else if(s.startsWith("AUTH"))emit("235 ok\r\n");else if(s.startsWith("RCPT")&&++rcpts===2&&rejectSecond)emit("550 denied\r\n");else if(s==="DATA\r\n")emit("354 go\r\n");else emit("250 ok\r\n");}}),closed:Promise.resolve(),close:async()=>{}}};
}
const cfg={user:"website@aiwamediagroup.com",password:"fixture",from:"website@aiwamediagroup.com",message:{...message,cc:["second@example.com"]}};
const multi=fakeSmtp();await deliverSmtp(()=>multi.socket,cfg);
assert.deepEqual(multi.commands.filter(c=>c.startsWith("RCPT")),["RCPT TO:<user@example.com>\r\n","RCPT TO:<second@example.com>\r\n"]);
const reject=fakeSmtp(true);await assert.rejects(()=>deliverSmtp(()=>reject.socket,cfg),/smtp_status_550/);assert.ok(!reject.commands.includes("DATA\r\n"));

await import("./mail-retry-worker-check.mjs");
