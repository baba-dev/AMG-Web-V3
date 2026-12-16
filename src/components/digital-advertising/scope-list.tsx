import type { DigitalAdvertisingContent } from "@/lib/digital-advertising";
import { Title } from "./title";

/** The documented scope as large native disclosures: keyboard operable, readable with no JavaScript. The first one starts open. */
export function ScopeList({ scope }: { scope: DigitalAdvertisingContent["scope"] }) {
  return (
    <section id="scope" className="da-scope spec-pad" aria-labelledby="scope-heading">
      <span className="da-kicker">{scope.kicker}</span>
      <Title id="scope-heading" parts={scope.title} />
      <div className="da-scope__list" data-reveal="">
        {scope.items.map((item, i) => (
          <details key={item.id} className="da-scope__item" data-scope={item.id} open={i === 0}>
            <summary><span className="da-scope__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(scope.items.length).padStart(2, "0")}</span><span className="da-scope__name">{item.name}</span><span className="da-scope__plus" aria-hidden="true" /></summary>
            <p>{item.copy}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
