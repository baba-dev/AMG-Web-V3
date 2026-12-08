import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { downloads, downloadsContent as content } from "@/lib/downloads";

const pad = (n: number) => String(n).padStart(2, "0");

export function DownloadsExperience() {
  return (
    <>
      <section className="dl-hero" aria-labelledby="dl-title">
        <div className="dl-hero__copy">
          <p className="dl-kicker">{content.kicker}</p>
          <h1 id="dl-title"><span>{content.heroHeadline[0]}</span><span>{content.heroHeadline[1]}</span></h1>
          <p className="dl-lead">{content.lead}</p>
          <a className="dl-hero__jump" href="#dl-shelf">THE SHELF <ArrowDown size={20} aria-hidden="true" /></a>
        </div>
        <div className="dl-fan" aria-hidden="true">
          {downloads.map((d, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={d.id} className={"dl-fan__sheet dl-fan__sheet--" + i} src={d.cover.src} width={d.cover.width} height={d.cover.height} alt="" decoding="async" fetchPriority={i === downloads.length - 1 ? "high" : "auto"} />
          ))}
        </div>
      </section>

      <section id="dl-shelf" className="dl-shelf" aria-labelledby="dl-shelf-title">
        <header className="dl-shelf__head">
          <h2 id="dl-shelf-title">{pad(downloads.length)} DOCUMENTS.</h2>
          <p>{content.note}</p>
        </header>
        <ol className="dl-list">
          {downloads.map((d, i) => (
            <li key={d.id} className="dl-item" style={{ "--dl-accent": d.product.accent } as React.CSSProperties}>
              <a className="dl-item__cover" href={d.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.cover.src} width={d.cover.width} height={d.cover.height} alt="" loading={i < 2 ? "eager" : "lazy"} decoding="async" />
              </a>
              <div className="dl-item__body">
                <p className="dl-item__meta"><span className="dl-index">{pad(i + 1)}</span><span className="dl-tag"><i aria-hidden="true" />{d.product.name}</span><span>{d.kind.toUpperCase()}</span></p>
                <h3>{d.title}</h3>
                <p className="dl-item__summary">{d.summary}</p>
                <ul className="dl-facts" aria-label={d.title + " details"}>
                  <li>PDF</li><li>{d.pages} pages</li><li>{d.size}</li><li lang={d.languages.length > 1 ? undefined : "en"}>{d.languages.join(" / ")}</li>
                </ul>
                <div className="dl-actions">
                  <a className="dl-btn dl-btn--solid" href={d.href} download><Download size={18} aria-hidden="true" /> DOWNLOAD PDF<span className="dl-sr"> — {d.title}</span></a>
                  <a className="dl-btn" href={d.href} target="_blank" rel="noopener">READ ONLINE<span className="dl-sr"> — {d.title} (opens in a new tab)</span> <ArrowUpRight size={18} aria-hidden="true" /></a>
                  {d.product.link.kind === "external" && <a className="dl-link" href={d.product.link.href} target="_blank" rel="noopener">{d.product.link.label}<span className="dl-sr"> (opens in a new tab)</span></a>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="dl-closing" aria-labelledby="dl-closing-title">
        <h2 id="dl-closing-title">{content.closing}</h2>
        <a href="/contact#enquiries">ASK THE TEAM <ArrowUpRight size={24} aria-hidden="true" /></a>
      </section>
    </>
  );
}
