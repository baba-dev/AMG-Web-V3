import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PanelArt } from "./panel-art";
import { campaignsPortfolio as content, type CampaignProgram } from "@/lib/campaigns-portfolio";

/** One reel panel. Static markup: the same in the pinned reel, the swipe row and with JavaScript off. */
export function ProgramPanel({ program, index }: { program: CampaignProgram; index: number }) {
  return (
    <li id={`program-${program.id}`} className="cr-panel" data-program={program.id} data-lead={index === 0 ? "true" : undefined} style={{ ["--lane" as string]: program.lane }}>
      <p className="cr-meta cr-panel__label"><span>{program.number}</span> {program.label}</p>
      <figure className="cr-panel__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={program.media.src} alt={program.media.alt} width={program.media.width} height={program.media.height} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
        <PanelArt id={program.id} />
      </figure>
      <h2 className="cr-panel__title">{program.headline}</h2>
      <div className="cr-panel__body">{program.body.map(sentence => <p key={sentence}>{sentence}</p>)}</div>
      <div className="cr-panel__links">
        <Link href={program.href} className="cr-link">{program.linkLabel} <ArrowUpRight size={20} aria-hidden="true" /></Link>
        {program.hasBookingCta && <a className="cr-cta" href={content.bookHref}>{content.bookLabel} <ArrowUpRight size={24} aria-hidden="true" /></a>}
      </div>
    </li>
  );
}
