import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { useStage } from "./pinned-stage";
import "./widget-kit.css";

export type PanelItem = Readonly<{ id: string; label: string; kicker: string; body: ReactNode }>;

/**
 * "accordion": native `<details>`, exclusive via the shared `name`; works with no JavaScript.
 * "stage": a rail driven by the pinned stage; the item with `data-active` expands and the others compress.
 */
export function ExpandingPanels({ items, variant, name }: {
  items: readonly PanelItem[]; variant: "accordion" | "stage"; name?: string;
}) {
  const stage = useStage();
  if (variant === "stage") {
    return (
      <ol className="kit-panels" data-variant="stage">
        {items.map((item, index) => (
          <li key={item.id} data-layer-index={index}>
            <button type="button" className="kit-panels__head" data-layer-jump={index} onClick={() => stage.jumpToLayer(index)}>
              <span className="kit-panels__kicker">{item.kicker}</span>
              <span className="kit-panels__label" data-layer-label>{item.label}</span>
            </button>
            <div className="kit-panels__reveal"><div className="kit-panels__body">{item.body}</div></div>
          </li>
        ))}
      </ol>
    );
  }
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
