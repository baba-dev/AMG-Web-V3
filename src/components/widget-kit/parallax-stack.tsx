import type { CSSProperties, ReactNode } from "react";
import "./widget-kit.css";

/** Decorative layers that drift at different speeds as the stage's `--stage-p` advances. */
export function ParallaxStack({ items }: { items: readonly { key: string; speed: number; children: ReactNode }[] }) {
  return (
    <div className="kit-parallax" aria-hidden="true">
      {items.map(item => (
        <div key={item.key} className="kit-parallax__item" style={{ "--speed": item.speed } as CSSProperties}>{item.children}</div>
      ))}
    </div>
  );
}
