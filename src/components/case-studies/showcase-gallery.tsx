"use client";
import { useRef } from "react";
import { Maximize2, X } from "lucide-react";
import type { ShowcaseChapter } from "@/lib/work/case-study-showcase";
import { WorkMedia } from "@/components/work-media";
import { getWorkProject } from "@/lib/work/projects";
import { authenticMediaForRole } from "@/lib/work/media";
export function ShowcaseGallery({chapter}: {chapter:ShowcaseChapter}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const project=getWorkProject(chapter.slug);
  const image=project?authenticMediaForRole(project.media,"execution-showcase"):undefined;
  if (!chapter.archive || !image) return null;
  return <figure className="cs-gallery">
    <button type="button" ref={trigger} className="cs-gallery-open" onClick={()=>dialog.current?.showModal()} aria-label={"Enlarge "+chapter.name+" archive artwork"}>
      <WorkMedia asset={image} sizes="(max-width: 767px) 90vw, 40vw"/><span className="cs-expand"><Maximize2 size={20} aria-hidden="true"/></span>
    </button>
    <figcaption className="cs-label">PUBLISHED AIWA ARCHIVE / CAMPAIGN ARTWORK</figcaption>
    <dialog ref={dialog} className="cs-lightbox" aria-label={chapter.name+" archive artwork"} onClose={()=>trigger.current?.focus()} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close();}}>
      <button type="button" className="cs-close" onClick={()=>dialog.current?.close()} aria-label="Close artwork"><X size={24}/></button>
      <WorkMedia asset={image} sizes="90vw"/>
    </dialog>
  </figure>;
}
