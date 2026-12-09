"use client";
import {useState} from "react";
import "./ops.css";
type Health={smtpConfigured:boolean;templates:string[];recipients:string[];publicEnquiry:boolean;publicBooking:boolean;testRouting:boolean};
type Preview={subject:string;html:string;text:string};
type Entry={id:string;created_at:number;status:string};
export default function EmailOps(){
 const [secret,setSecret]=useState(""),[health,setHealth]=useState<Health|null>(null),[template,setTemplate]=useState(""),[recipient,setRecipient]=useState(""),[run,setRun]=useState(""),[preview,setPreview]=useState<Preview|null>(null),[history,setHistory]=useState<Entry[]>([]),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[dark,setDark]=useState(false),[mobile,setMobile]=useState(false);
 async function call(body:Record<string,string>){
  const response=await fetch("/api/email-acceptance",{method:"POST",headers:{"Content-Type":"application/json",...(secret?{Authorization:"Bearer "+secret}:{})},body:JSON.stringify(body),cache:"no-store",redirect:"error"});
  const data=await response.json();if(!response.ok&&!(response.status===502&&data.status==="uncertain"))throw Error(data.error||data.status||"Request failed");return data;
 }
 async function perform(fn:()=>Promise<void>){setBusy(true);setNotice("");try{await fn()}catch(e){setNotice(e instanceof Error?e.message:"Request failed")}finally{setBusy(false)}}
 async function refresh(){const d=await call({action:"history"});setHistory(d.history)}
 const [queue,setQueue]=useState<Record<string,number>|null>(null);
 const selection={template,recipient,run};
 function download(){const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),run,history,queue,warning:"SMTP acceptance is not inbox delivery"},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="aiwa-email-acceptance.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <main className="email-ops">
 <p>AIWA / OPERATIONS</p><h1 style={{fontSize:"2rem"}}>Email diagnostics</h1><p>Restricted test delivery. No real orders or appointments are created.</p>
 <form onSubmit={e=>{e.preventDefault();void perform(async()=>{const d:Health=await call({action:"health"});setHealth(d);setTemplate(d.templates[0]);setRecipient(d.recipients[0]);setRun(crypto.randomUUID());await refresh()})}}>
 <p>Sign in through Cloudflare Access with your approved Aiwa mailbox. A second credential is optional for service clients.</p>
 <label htmlFor="ops-secret">Optional API credential</label><input id="ops-secret" type="password" autoComplete="off" value={secret} onChange={e=>{setSecret(e.target.value);setHealth(null);setPreview(null);setHistory([]);setQueue(null)}} style={{display:"block",border:"1px solid currentColor",padding:10,width:"100%",maxWidth:480}}/>
 <button disabled={busy} type="submit">Connect with Access</button></form>
 {notice&&<p role="status">{notice}</p>}
 {health&&<section style={{display:"grid",gap:20,marginTop:24}}>
 <p>SMTP configuration: {health.smtpConfigured?"Present (not a connection test)":"Missing"} · Enquiries: {health.publicEnquiry?"Enabled":"Disabled"} · Bookings: {health.publicBooking?"Enabled":"Disabled"} · Test routing: {health.testRouting?"Active":"Off"}</p>
 <label>Template <select value={template} onChange={e=>{setTemplate(e.target.value);setPreview(null)}}>{health.templates.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Recipient <select value={recipient} onChange={e=>setRecipient(e.target.value)}>{health.recipients.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Run ID <input value={run} onChange={e=>setRun(e.target.value)}/></label>
 <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
 <button disabled={busy} onClick={()=>void perform(async()=>setPreview(await call({action:"preview",...selection})))}>Preview template</button>
 <button disabled={busy} onClick={()=>{if(confirm("Send one test email?"))void perform(async()=>{const d=await call({action:"send",...selection});setNotice(d.duplicate?"Already claimed ("+d.status+"); not resent":d.status==="smtp-accepted"?"SMTP accepted; verify inbox delivery":"Delivery uncertain; inspect inbox before any retry");await refresh()})}}>Send test</button>
 <button disabled={busy} onClick={()=>{if(confirm("Send all 22 test emails to the fixed team recipients?"))void perform(async()=>{let accepted=0,existing=0,uncertain=0,failed=0;for(const t of health.templates)for(const r of health.recipients){try{const d=await call({action:"send",template:t,recipient:r,run});if(d.duplicate&&d.status==="smtp-accepted")existing++;else if(d.status==="smtp-accepted")accepted++;else uncertain++}catch{failed++}}setNotice(accepted+" newly SMTP accepted; "+existing+" previously claimed and accepted; "+uncertain+" uncertain; "+failed+" failed. Inspect both inboxes before any retry.");await refresh()})}}>Send all 22</button>
 <button disabled={busy} onClick={()=>void perform(refresh)}>Refresh history</button>
 <button disabled={busy} onClick={()=>setRun(crypto.randomUUID())}>New run</button></div>
 {preview&&<section><h2>{preview.subject}</h2><button onClick={()=>setDark(!dark)}>Toggle dark surroundings</button> · <button onClick={()=>setMobile(!mobile)}>Toggle mobile width</button><div style={{background:dark?"#151515":"#eee",padding:16}}><iframe title="Email HTML preview" sandbox="" referrerPolicy="no-referrer" srcDoc={preview.html} style={{width:"100%",maxWidth:mobile?375:800,height:650,border:0,background:dark?"#151515":"white",colorScheme:dark?"dark":"light"}}/></div><details><summary>Plain text</summary><pre style={{whiteSpace:"pre-wrap"}}>{preview.text}</pre></details></section>}
 <h2>Queue monitoring</h2><button disabled={busy} onClick={()=>void perform(async()=>setQueue((await call({action:"queue"})).queue))}>Check queue</button>{queue&&<div className="ops-metrics">{Object.entries(queue).map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>}
 <h2>Recent test deliveries</h2><button disabled={busy} onClick={download}>Download JSON report</button><div style={{overflowX:"auto"}}><table><thead><tr><th>Test ID</th><th>Time</th><th>Status</th></tr></thead><tbody>{history.map(h=><tr key={h.id}><td>{h.id}</td><td>{new Date(h.created_at).toLocaleString()}</td><td>{h.status}</td></tr>)}</tbody></table></div>
 <button disabled={busy} onClick={()=>{setSecret("");setHealth(null);setPreview(null);setHistory([]);setQueue(null);setNotice("")}}>Disconnect</button></section>}
 </main>
}
