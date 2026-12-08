import type { IdeaNodeId } from "@/lib/branding";

/** One small original glyph per part of an identity system; decorative, the list text carries the meaning. */
const glyphs: Record<IdeaNodeId, React.ReactNode> = {
  mark: <><path d="M60 24a28 28 0 1 0 20 8" className="ip-ink" /><path d="M42 78 78 42" className="ip-ink" /></>,
  grid: <g className="ip-ink">{[0, 1, 2].flatMap(r => [0, 1, 2].map(c => <rect key={r * 3 + c} x={22 + c * 26} y={22 + r * 26} width="20" height="20" rx="3" />))}</g>,
  colour: <><circle cx="42" cy="48" r="20" className="ip-fill" /><circle cx="68" cy="48" r="20" className="ip-ink" /><circle cx="55" cy="70" r="14" className="ip-soft" /></>,
  type: <><path d="M26 82 52 20 78 82M36 62h32" className="ip-ink" /></>,
  applications: <><rect x="20" y="30" width="60" height="40" rx="5" className="ip-ink" /><path d="M20 44h60M32 58h20" className="ip-ink" /></>,
};

/** The identity system as an ordered list of parts, each with its glyph. */
export function IdentityDiagram({ nodes }: { nodes: readonly { id: IdeaNodeId; label: string; line: string }[] }) {
  return (
    <ol className="br-system" data-system>
      {nodes.map((node, i) => (
        <li key={node.id} className="br-system__node" data-node={node.id} data-reveal="" data-reveal-delay={i * 0.1} style={{ "--node-i": i } as React.CSSProperties}>
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="ip">{glyphs[node.id]}</svg>
          <strong>{node.label}</strong>
          <span>{node.line}</span>
        </li>
      ))}
    </ol>
  );
}
