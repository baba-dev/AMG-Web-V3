"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseBlock as Block } from "@/lib/digital-advertising";

/** A story block: archive artwork beside a short story and the documented advertising scope. Choosing a deliverable (pointer or keyboard) highlights its row and a matching bar. */
export function CaseBlock({ block, side }: { block: Block; side: "left" | "right" }) {
  const headingId = block.id + "-heading";
  const [pinned, setPinned] = useState(-1);
  const [hover, setHover] = useState(-1);
  const active = hover >= 0 ? hover : pinned;
  return (
    <section id={block.id} className="da-case spec-pad" data-side={side} aria-labelledby={headingId}>
      <figure className="da-case__figure" data-reveal="">
        <div className="da-case__frame">
          <Image src={block.image.src} width={block.image.width} height={block.image.height} unoptimized loading="lazy" sizes="(max-width:900px) 100vw, 50vw" alt={block.image.alt} />
        </div>
        <div className="da-case__meter" aria-hidden="true">
          {block.deliverables.map((d, i) => <span key={d.id} data-active={active === i ? "" : undefined} />)}
        </div>
        <figcaption>{block.image.caption}</figcaption>
      </figure>
      <div className="da-case__text" data-reveal="" data-reveal-delay="0.1">
        <span className="da-kicker">{block.kicker}</span>
        <h2 id={headingId} className="da-case__title">{block.title}</h2>
        <p>{block.body}</p>
        <ul className="da-case__list">
          {block.deliverables.map((d, i) => (
            <li key={d.id} data-deliverable={d.id} data-active={active === i ? "" : undefined}>
              <button type="button" className="da-case__item" aria-pressed={active === i}
                onClick={() => setPinned(a => (a === i ? -1 : i))}
                onPointerEnter={e => { if (e.pointerType === "mouse") setHover(i); }} onPointerLeave={() => setHover(-1)}>
                <span className="da-case__num" aria-hidden="true">{i + 1}</span>
                <span><strong>{d.name}</strong> {d.line}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link className="da-case__link" href={block.href}>READ THE CASE STUDY <ArrowUpRight size={20} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
