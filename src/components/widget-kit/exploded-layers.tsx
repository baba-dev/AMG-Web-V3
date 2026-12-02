import type { CSSProperties, ReactNode } from "react";
import "./widget-kit.css";

export type ExplodedLayer = Readonly<{ id: string; label: string; art: ReactNode }>;

/**
 * Planes stacked at rest that separate in CSS 3D as the stage's `--stage-p` advances.
 * `front` is an optional top plane (e.g. real artwork) that lifts away and fades while the layers are apart.
 * The container is one image for assistive technology; the real content lives in the panels.
 */
export function ExplodedLayers({ layers, front, label }: { layers: readonly ExplodedLayer[]; front?: ReactNode; label: string }) {
  const vars = { "--mid": (layers.length - 1) / 2, "--count": layers.length } as CSSProperties;
  const plane = (key: string, index: number, extraClass: string, content: ReactNode, name?: string) => (
    <div key={key} className={"kit-layer " + extraClass} data-layer-index={name ? index : undefined} style={{ "--i": index } as CSSProperties}>
      <div className="kit-layer__inner">{content}{name && <span className="kit-layer__label" aria-hidden="true">{name}</span>}</div>
    </div>
  );
  return (
    <div className="kit-layers" role="img" aria-label={label} style={vars}>
      <div className="kit-layers__world">
        {layers.map((layer, index) => plane(layer.id, index, "", layer.art, layer.label))}
        {front && plane("front", layers.length, "kit-layer--front", front)}
      </div>
    </div>
  );
}
