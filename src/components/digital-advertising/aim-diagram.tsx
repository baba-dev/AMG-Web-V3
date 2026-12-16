import type { AimNodeId } from "@/lib/digital-advertising";

/** One small original glyph per step of an advertising message; decorative, the list text carries the meaning. */
const glyphs: Record<AimNodeId, React.ReactNode> = {
  message: <><rect x="18" y="28" width="64" height="44" rx="6" className="ip-ink" /><path d="M30 46h40M30 58h24" className="ip-ink" /></>,
  audience: <><circle cx="50" cy="50" r="30" className="ip-ink" /><circle cx="50" cy="50" r="14" className="ip-ink" /><circle cx="50" cy="50" r="4" className="ip-fill" /></>,
  placement: <><rect x="16" y="22" width="68" height="56" rx="5" className="ip-ink" /><rect x="26" y="32" width="30" height="36" rx="3" className="ip-soft" /><path d="M64 36h12M64 48h12" className="ip-ink" /></>,
  learning: <><path d="M20 78V56M42 78V40M64 78V28" className="ip-ink" /><path d="M16 82h68" className="ip-ink" /><circle cx="64" cy="28" r="5" className="ip-fill" /></>,
};

/** The route of a message as an ordered list of parts, each with its glyph and a connector that draws between neighbours. */
export function AimDiagram({ nodes }: { nodes: readonly { id: AimNodeId; label: string; line: string }[] }) {
  return (
    <ol className="da-aim" data-aim>
      {nodes.map((node, i) => (
        <li key={node.id} className="da-aim__node" data-node={node.id} data-reveal="" data-reveal-delay={i * 0.1} style={{ "--node-i": i } as React.CSSProperties}>
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="ip">{glyphs[node.id]}</svg>
          <span className="da-aim__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <strong>{node.label}</strong>
          <span>{node.line}</span>
        </li>
      ))}
    </ol>
  );
}
