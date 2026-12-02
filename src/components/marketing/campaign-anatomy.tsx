import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ExpandingPanels } from "@/components/widget-kit/expanding-panels";
import { campaignAnatomy as data } from "@/lib/marketing-anatomy";
import "./campaign-anatomy.css";

/** Marketing's signature widget: one real campaign dissected into its documented disciplines. */
export function CampaignAnatomy() {
  const panels = data.layers.map(layer => ({
    id: layer.id, label: layer.label, kicker: layer.kicker, body: <p>{layer.copy}</p>,
  }));
  return (
    <section id="campaign-anatomy" className="campaign-anatomy spec-pad" data-widget-mode="static" aria-labelledby="campaign-anatomy-heading">
      <header className="campaign-anatomy__head">
        <span className="spec-kicker">CAMPAIGN ANATOMY / {data.name.toUpperCase()}</span>
        <h2 id="campaign-anatomy-heading">{data.headline[0]}<br /><em>{data.headline[1]}</em></h2>
      </header>
      <div className="campaign-anatomy__body">
        <figure className="campaign-anatomy__art">
          <Image src={data.art.src} alt={data.art.alt} width={900} height={900} unoptimized sizes="(max-width:899px) 100vw, 40vw" />
          <figcaption>{data.name.toUpperCase()} / PUBLISHED ARCHIVE ARTWORK</figcaption>
        </figure>
        <ExpandingPanels items={panels} variant="accordion" name="campaign-layer" />
      </div>
      <dl className="campaign-anatomy__figures">
        {data.figures.map(figure => (
          <div className="campaign-anatomy__figure" key={figure.label}>
            <dd>{figure.display}</dd>
            <dt>{figure.label} / {figure.period}</dt>
            <p>{figure.provenance}</p>
          </div>
        ))}
      </dl>
      <Link className="campaign-anatomy__link" href={data.caseHref}>READ THE CASE STUDY <ArrowUpRight size={22} aria-hidden="true" /></Link>
    </section>
  );
}
