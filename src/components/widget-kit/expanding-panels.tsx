import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import "./widget-kit.css";

export type PanelItem = Readonly<{ id: string; label: string; kicker: string; body: ReactNode }>;

/** Accordion variant: native `<details>`, exclusive via the shared `name`; works with no JavaScript. */
export function ExpandingPanels({ items, variant, name }: {
  items: readonly PanelItem[]; variant: "accordion"; name?: string;
}) {
  return (
    <div className="kit-panels" data-variant={variant}>
      {items.map((item, index) => (
        <details key={item.id} id={"panel-" + item.id} name={name} open={index === 0}>
          <summary>
            <span className="kit-panels__kicker">{item.kicker}</span>
            <span className="kit-panels__label" data-layer-label>{item.label}</span>
            <Plus className="kit-panels__icon" size={22} aria-hidden="true" />
          </summary>
          <div className="kit-panels__body">{item.body}</div>
        </details>
      ))}
    </div>
  );
}
