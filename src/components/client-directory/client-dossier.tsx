"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, X } from "lucide-react";
import { clients, clientNumber, clientProject, type Client } from "@/lib/client-directory";
import { ClientLogo } from "./client-logo";
import { forClient } from "@/lib/testimonials";

export function ClientDossier({client,close,select,previous,next}:{client:Client|null;close:()=>void;select?:(c:Client)=>void;previous?:()=>void;next?:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  const open=client!==null;
  const restoreFocus=useRef<HTMLElement|null>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current;
    if(!dialog)return;
    if(open&&!dialog.open){restoreFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;dialog.showModal();}
    else if(!open&&dialog.open){dialog.close();restoreFocus.current?.focus({preventScroll:true});restoreFocus.current=null;}
    if(!open)return;
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{document.body.style.overflow=oldOverflow;};
  },[open]);
  const project=client?clientProject(client):undefined;
  const website=client?.website;
  const related=client?.industry?clients.filter(c=>c.industry===client.industry&&c.id!==client.id).slice(0,4):[];
  const voices=client?forClient(client.id):[];
  const hostname=website?new URL(website).hostname:undefined;
  return <dialog ref={ref} className="cd-dossier" aria-labelledby="cd-dossier-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    {client&&<article className="cd-dossier-inner">
      <header><span className="cd-label">AIWA / BRAND DOSSIER / {clientNumber(client)}</span><button type="button" aria-label="Close brand dossier" onClick={close}><X size={26}/></button></header>
      <div className="cd-dossier-content">
        <div className="cd-dossier-art"><span className="cd-dossier-art-label">NO. {clientNumber(client)} <span>AIWA / ARCHIVE</span></span><ClientLogo client={client} sizes="(max-width: 767px) 70vw, 340px"/><span className="cd-dossier-art-label">BRAND IDENTITY <span>✳</span></span></div>
        <div className="cd-dossier-copy" key={client.id}><p className="cd-label">FROM THE CLIENT ARCHIVE</p><h2 id="cd-dossier-title">{client.name}<span className="cd-dot">.</span></h2>
          {client.industry&&<p className="cd-dossier-industry">{client.industry}</p>}
          {website&&<a className="cd-dossier-website" href={website} target="_blank" rel="noopener" data-client-website={client.id} aria-label={"Visit "+client.name+" official website (opens in a new tab)"} onClick={()=>window.dispatchEvent(new CustomEvent("aiwa:client-website-click",{detail:{clientId:client.id,website}}))}>
            <span className="cd-dossier-website-icon"><Globe size={21} aria-hidden="true"/></span>
            <span className="cd-dossier-website-copy"><span className="cd-label">OFFICIAL WEBSITE</span><strong>{hostname}</strong></span>
            <ArrowUpRight className="cd-dossier-website-arrow" size={22} aria-hidden="true"/>
          </a>}
          {voices.map(v=><Link key={v.id} className="cd-dossier-testimonial" href={"/about/testimonials#"+v.id} onClick={close}>Read testimonial{voices.length>1?": "+v.company.replace(/^AquaPetro Chemicals, /,"")+"":""} <ArrowUpRight size={18} aria-hidden="true"/></Link>)}
          {project?<><div className="cd-dossier-project"><p className="cd-label">RELATED PORTFOLIO</p><h3>{project.title}</h3><p>{project.shortDescription}</p><Link href={"/work/"+project.slug} onClick={close}>Explore the project <ArrowUpRight size={17} aria-hidden="true"/></Link></div></>:<p className="cd-dossier-note">From Aiwa’s client archive. Explore our selected work for more of the stories behind the agency.</p>}
        </div>
        {related.length>0&&select&&<div className="cd-dossier-related"><p className="cd-label">MORE IN {client.industry?.toUpperCase()}</p><ul>{related.map(c=><li key={c.id}><button type="button" onClick={()=>select(c)}>{c.name} <ArrowUpRight size={14} aria-hidden="true"/></button></li>)}</ul></div>}
      </div>
      <footer><button type="button" onClick={previous} disabled={!previous}><ArrowLeft size={20} aria-hidden="true"/> Previous</button><span className="cd-label">THE ARCHIVE / {clientNumber(client)}</span><button type="button" onClick={next} disabled={!next}>Next <ArrowRight size={20} aria-hidden="true"/></button></footer>
    </article>}
  </dialog>;
}
