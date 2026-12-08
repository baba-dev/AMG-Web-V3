"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseBlock as Block } from "@/lib/branding";

/** Where each deliverable's marker sits on the image (percent from the left and top). Decorative: the list carries the information. */
const markerAt = [[18, 22], [74, 28], [28, 76], [78, 74]] as const;

/** MYMO: brand guidelines at the centre with a spoke to each channel the guidelines serve. Decorative; the list names them. */
function ChannelDiagram({ active }: { active: number }) {
  const spokes = [[60, 28], [300, 28], [180, 112]] as const;
  return (
    <svg className="br-channels ip" viewBox="0 0 360 140" aria-hidden="true" focusable="false">
      {spokes.map(([x, y], i) => (
        <g key={i} data-spoke={i + 1} data-active={active === i + 1 ? "" : undefined}>
          <path d={"M180 58 " + x + " " + y} pathLength="1" className="ip-ink br-channels__spoke" />
          <circle cx={x} cy={y} r="12" className="ip-ink" />
        </g>
      ))}
      <circle cx="180" cy="58" r="26" className="ip-fill" data-active={active === 0 ? "" : undefined} />
    </svg>
  );
}

/** A story block: archive artwork with annotated markers beside a short story and the documented deliverables. Choosing a deliverable (pointer or keyboard) highlights its marker. */
export function CaseBlock({ block, side }: { block: Block; side: "left" | "right" }) {
  const headingId = block.id + "-heading";
  const [active, setActive] = useState(-1);
  return (
    <section id={block.id} className="br-case spec-pad" data-side={side} aria-labelledby={headingId}>
      <figure className="br-case__figure" data-reveal="">
        <div className="br-case__frame">
          <Image src={block.image.src} width={block.image.width} height={block.image.height} unoptimized loading="lazy" sizes="(max-width:900px) 100vw, 50vw" alt={block.image.alt} />
          {block.deliverables.map((d, i) => <span key={d.id} className="br-case__marker" data-marker={d.id} data-active={active === i ? "" : undefined} aria-hidden="true" style={{ left: markerAt[i % 4][0] + "%", top: markerAt[i % 4][1] + "%" }}>{i + 1}</span>)}
        </div>
        {block.id === "mymo" && <ChannelDiagram active={active} />}
        <figcaption>{block.image.caption}</figcaption>
      </figure>
      <div className="br-case__text" data-reveal="" data-reveal-delay="0.1">
        <span className="spec-kicker">{block.kicker}</span>
        <h2 id={headingId}>{block.title}</h2>
        <p>{block.body}</p>
        <ul className="br-case__list">
          {block.deliverables.map((d, i) => (
            <li key={d.id} data-deliverable={d.id} data-active={active === i ? "" : undefined}>
              <button type="button" className="br-case__item" aria-pressed={active === i}
                onClick={() => setActive(a => (a === i ? -1 : i))} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(-1)}>
                <span className="br-case__num" aria-hidden="true">{i + 1}</span>
                <span><strong>{d.name}</strong> {d.line}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link className="br-case__link" href={block.href}>READ THE CASE STUDY <ArrowUpRight size={20} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
