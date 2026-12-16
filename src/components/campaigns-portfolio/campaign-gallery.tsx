import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import type { CampaignProgram } from "@/lib/campaigns-portfolio";
import { PanelArt } from "./panel-art";

export function CampaignGallery({ program, lead }: { program: CampaignProgram; lead: boolean }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const { gallery, label } = program;
  const current = gallery[index];
  const move = (step: number) => setIndex(i => (i + step + gallery.length) % gallery.length);

  function onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  const controls = (
    <div className="cr-controls">
      <span className="cr-meta" aria-live="polite" aria-atomic="true">
        {index + 1} / {gallery.length} · {current.title}
      </span>
      <button type="button" aria-label="Previous image" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
      <button type="button" aria-label="Next image" onClick={() => move(1)}><ArrowRight size={20} /></button>
    </div>
  );

  return (
    <figure className="cr-gallery" aria-label={label + " gallery"} onKeyDown={onKey}>
      <div className="cr-panel__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={current.src} src={current.preview} srcSet={`${current.preview} 720w, ${current.src} 1536w`}
          sizes={lead ? "(min-width: 1024px) 56vw, 92vw" : "(min-width: 640px) 420px, 92vw"}
          width={720} height={480} alt={current.alt} loading={lead || index ? "eager" : "lazy"} />
        <PanelArt id={program.id} />
        <button className="cr-expand" type="button" aria-label={"Enlarge " + label + " image"} onClick={() => {
          setExpanded(true);
          viewer.current?.showModal();
        }}><Maximize2 size={19} /></button>
      </div>
      {controls}
      <dialog className="cr-viewer" ref={viewer} aria-label={"After Hours / " + label}
        onClose={() => setExpanded(false)}>
        <div className="cr-viewer__head">
          <span className="cr-meta">After Hours / {label}</span>
          <button type="button" aria-label="Close gallery" onClick={() => viewer.current?.close()}><X /></button>
        </div>
        {expanded && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.src} src={current.src} width={1536} height={1024} alt={current.alt} />
        )}
        {controls}
      </dialog>
      <noscript>
        <style>{".cr-controls,.cr-expand{display:none!important}"}</style>
        {gallery.map(item => <a className="cr-link" key={item.src} href={item.src}>{item.title}</a>)}
      </noscript>
    </figure>
  );
}
