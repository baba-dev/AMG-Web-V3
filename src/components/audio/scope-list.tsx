import type { AudioContent } from "@/lib/audio";
import { Title } from "./title";

/** The documented scope as large native disclosures: keyboard operable, readable with no JavaScript. The first one starts open. */
export function ScopeList({ scope }: { scope: AudioContent["scope"] }) {
  return (
    <section id="scope" className="au-scope spec-pad" aria-labelledby="scope-heading">
      <span className="au-kicker">{scope.kicker}</span>
      <Title id="scope-heading" parts={scope.title} />
      <div className="au-scope__list" data-reveal="">
        {scope.items.map((item, i) => (
          <details key={item.id} className="au-scope__item" data-scope={item.id} open={i === 0}>
            <summary><span className="au-scope__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(scope.items.length).padStart(2, "0")}</span><span className="au-scope__name">{item.name}</span><span className="au-scope__plus" aria-hidden="true" /></summary>
            <p>{item.copy}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
