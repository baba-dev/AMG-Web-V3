"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ExpandingPanels } from "@/components/widget-kit/expanding-panels";
import { ExplodedLayers } from "@/components/widget-kit/exploded-layers";
import { ParallaxStack } from "@/components/widget-kit/parallax-stack";
import { PinnedStage } from "@/components/widget-kit/pinned-stage";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { campaignAnatomy as data } from "@/lib/marketing-anatomy";
import { LayerArt } from "./layer-art";
import "./campaign-anatomy.css";

const panels = data.layers.map(layer => ({ id: layer.id, label: layer.label, kicker: layer.kicker, body: <p>{layer.copy}</p> }));

function Heading() {
  return (
    <header className="campaign-anatomy__head">
      <span className="spec-kicker">CAMPAIGN ANATOMY / {data.name.toUpperCase()}</span>
      <h2 id="campaign-anatomy-heading">{data.headline[0]}<br /><em>{data.headline[1]}</em></h2>
    </header>
  );
}

function Figures() {
  return (
    <>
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
    </>
  );
}

const rings = (
  <svg viewBox="0 0 800 600" width="100%" height="100%" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="640" cy="260" r="120" /><circle cx="640" cy="260" r="210" /><circle cx="640" cy="260" r="300" /></g>
  </svg>
);
const rules = (
  <svg viewBox="0 0 800 1200" width="100%" height="200%" preserveAspectRatio="xMinYMin slice" aria-hidden="true" focusable="false">
    <g stroke="currentColor" strokeWidth="2">{[60, 140, 220, 300].map(x => <path key={x} d={"M" + x + " 0v1200"} />)}</g>
  </svg>
);

/** Marketing's signature widget: one real campaign dissected into its documented disciplines. */
export function CampaignAnatomy() {
  const { mode } = useScrollRuntime();
  const layers = data.layers.map(layer => ({ id: layer.id, label: layer.label, art: <LayerArt id={layer.id} /> }));
  return (
    <section id="campaign-anatomy" className="campaign-anatomy spec-pad" data-scroll-anchor="" data-widget-mode={mode} aria-labelledby="campaign-anatomy-heading">
      {mode === "fly" ? (
        <div className="kit-stage-wrap">
          <PinnedStage id="campaign-anatomy-stage" label="Campaign anatomy: one campaign, five layers" scrollLength="500%" window={data.window} layerCount={data.layers.length}>
            <ParallaxStack items={[{ key: "rings", speed: 0.5, children: rings }, { key: "rules", speed: 1.3, children: rules }]} />
            <div className="campaign-anatomy__stage-head"><Heading /></div>
            <div className="campaign-anatomy__stage-scene">
              <ExplodedLayers
                label={data.art.alt}
                layers={layers}
                front={<Image src={data.art.src} alt="" width={900} height={900} unoptimized priority />}
              />
            </div>
            <div className="campaign-anatomy__stage-panels"><ExpandingPanels items={panels} variant="stage" /></div>
          </PinnedStage>
        </div>
      ) : (
        <>
          <Heading />
          <div className="campaign-anatomy__body">
            <figure className="campaign-anatomy__art">
              <Image src={data.art.src} alt={data.art.alt} width={900} height={900} unoptimized sizes="(max-width:899px) 100vw, 40vw" />
              <figcaption>{data.name.toUpperCase()} / PUBLISHED ARCHIVE ARTWORK</figcaption>
            </figure>
            <ExpandingPanels items={panels} variant="accordion" name="campaign-layer" />
          </div>
        </>
      )}
      <Figures />
    </section>
  );
}
