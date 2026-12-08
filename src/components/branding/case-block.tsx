import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseBlock as Block } from "@/lib/branding";

/** Where each deliverable's marker sits on the image (percent from the left and top). Decorative: the list carries the information. */
const markerAt = [[18, 22], [74, 28], [28, 76], [78, 74]] as const;

/** A story block: archive artwork with annotated markers beside a short story and the documented deliverables as a plain list. */
export function CaseBlock({ block, side }: { block: Block; side: "left" | "right" }) {
  const headingId = block.id + "-heading";
  return (
    <section id={block.id} className="br-case spec-pad" data-side={side} aria-labelledby={headingId}>
      <figure className="br-case__figure">
        <div className="br-case__frame">
          <Image src={block.image.src} width={block.image.width} height={block.image.height} unoptimized loading="lazy" sizes="(max-width:900px) 100vw, 50vw" alt={block.image.alt} />
          {block.deliverables.map((d, i) => <span key={d.id} className="br-case__marker" data-marker={d.id} aria-hidden="true" style={{ left: markerAt[i % 4][0] + "%", top: markerAt[i % 4][1] + "%" }}>{i + 1}</span>)}
        </div>
        <figcaption>{block.image.caption}</figcaption>
      </figure>
      <div className="br-case__text">
        <span className="spec-kicker">{block.kicker}</span>
        <h2 id={headingId}>{block.title}</h2>
        <p>{block.body}</p>
        <ul className="br-case__list">
          {block.deliverables.map((d, i) => (
            <li key={d.id} data-deliverable={d.id}><span className="br-case__num" aria-hidden="true">{i + 1}</span><span><strong>{d.name}</strong> {d.line}</span></li>
          ))}
        </ul>
        <Link className="br-case__link" href={block.href}>READ THE CASE STUDY <ArrowUpRight size={20} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
